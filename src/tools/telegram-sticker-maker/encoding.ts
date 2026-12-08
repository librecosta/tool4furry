import { decodeChecked, toBlob } from '../image/browser-codec';
import { inspectImage } from '../image/inspect-image';
import { ImageResources } from '../image/resources';
import { ImageFailure, mime } from '../image/types';
import { defaultWebpQuality, fitsStickerDimensions, stickerTargets, type StickerEncoding, type StickerFormat, type StickerTarget } from './spec';

const webpQualities = [defaultWebpQuality, 0.84, 0.72, 0.55, 0.35, 0.15, 0.03];

type Candidate = { blob: Blob; format: StickerFormat; quality?: number };
export type StickerOutput = Candidate & {
  status: 'ready' | 'over-budget' | 'missing-transparency';
  width: number;
  height: number;
  mime: 'image/png' | 'image/webp';
  bytes: number;
  byteBudget: number;
  hasTransparency: boolean;
};

export async function chooseStickerEncoding(
  settings: StickerEncoding, budget: number, encode: (format: StickerFormat, quality?: number) => Promise<Blob>,
): Promise<Candidate> {
  let smallest: Candidate | undefined;
  if (settings.format !== 'webp') {
    const blob = await encode('png');
    if (blob.type !== mime.png) throw new ImageFailure('output');
    smallest = { blob, format: 'png' };
    if (settings.format === 'png' || blob.size <= budget) return smallest;
  }

  const explicit = settings.format === 'webp' ? settings.quality : undefined;
  if (explicit !== undefined && !(explicit >= 0 && explicit <= 1)) throw new ImageFailure('encode');
  for (const quality of explicit === undefined ? webpQualities : [explicit]) {
    const blob = await encode('webp', quality);
    // A browser without WebP encoding can return PNG for a requested WebP.
    if (blob.type !== mime.webp) {
      if (settings.format === 'auto' && blob.type === mime.png) break;
      throw new ImageFailure('output');
    }
    const candidate = { blob, format: 'webp' as const, quality };
    if (blob.size <= budget) return candidate;
    if (!smallest || blob.size < smallest.blob.size) smallest = candidate;
  }
  if (!smallest) throw new ImageFailure('output');
  return smallest;
}

export async function encodeSticker(
  pixels: ImageData, target: StickerTarget, settings: StickerEncoding, resources: ImageResources,
  signal: AbortSignal, onValidate: () => void,
): Promise<StickerOutput> {
  const { width, height } = pixels;
  if (!fitsStickerDimensions(target, pixels)) throw new ImageFailure('dimensions');
  const byteBudget = stickerTargets[target].bytes;
  const canvas = resources.canvas(width, height);
  try {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new ImageFailure('encode');
    context.putImageData(pixels, 0, 0);
    const candidate = await chooseStickerEncoding(settings, byteBudget, (format, quality) => {
      signal.throwIfAborted();
      return toBlob(canvas, mime[format], quality);
    });
    signal.throwIfAborted();
    onValidate();
    // Use the same container inspection and real decode as Image Core exports.
    const info = await inspectImage(candidate.blob);
    if (info.format !== candidate.format || info.width !== width || info.height !== height || info.orientation !== 1) {
      throw new ImageFailure('output');
    }
    signal.throwIfAborted();
    const bitmap = await decodeChecked(candidate.blob, info, resources);
    try {
      signal.throwIfAborted();
      context.clearRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0);
      const decoded = context.getImageData(0, 0, width, height).data;
      let hasTransparency = false;
      let visible = false;
      for (let i = 3; i < decoded.length; i += 4) {
        if (decoded[i] !== pixels.data[i]) throw new ImageFailure('output', 'Encoded alpha differs from the composition.');
        if (decoded[i] < 255) hasTransparency = true;
        if (decoded[i] > 0) visible = true;
      }
      if (!visible) throw new ImageFailure('output', 'The encoded image has no visible foreground.');
      const bytes = candidate.blob.size;
      return {
        ...candidate, width, height, bytes, byteBudget, mime: mime[candidate.format], hasTransparency,
        status: bytes > byteBudget ? 'over-budget' : hasTransparency ? 'ready' : 'missing-transparency',
      };
    } finally {
      resources.close(bitmap);
    }
  } finally {
    resources.release(canvas);
  }
}
