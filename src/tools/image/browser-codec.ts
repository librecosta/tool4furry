import { inspectImage } from './inspect-image';
import { ImageResources } from './resources';
import {
  ImageFailure,
  checkDimensions,
  imageBudget,
  mime,
  nativeFormats,
  type ImageInfo,
  type ImageSource,
  type ImageFormat,
} from './types';
import { avifFits, type ImageLimits } from './limits';
import { cleanImageMetadata } from './metadata';
import { inspectBmff } from './inspect-avif';
import { encodeAvifPixels } from './avif-output';
import { verifyAvifSupport, AvifEncoder } from './avif-encoder';
import { sourceAuthorship, attachAuthorship, verifyAuthorshipOutput, type Authorship } from './authorship';

export function orientedSize(info: ImageInfo) {
  return info.orientation >= 5
    ? { width: info.height, height: info.width }
    : { width: info.width, height: info.height };
}
export async function decodeChecked(
  blob: Blob,
  info: ImageInfo,
  resources: ImageResources,
  limits: ImageLimits = imageBudget,
) {
  checkDimensions(info.width, info.height, limits);
  // Chromium can ignore WebP EXIF mirrors as well as rotations; dimensions alone
  // cannot detect orientations 2–4. Do not return a silently misoriented image.
  if (info.format === 'webp' && info.orientation !== 1)
    throw new ImageFailure('orientation');
  let bitmap: ImageBitmap;
  try {
    bitmap = await resources.bitmap(blob);
  } catch {
    throw new ImageFailure(info.format === 'heif' ? 'heif' : 'decode');
  }
  const size = orientedSize(info);
  if (bitmap.width !== size.width || bitmap.height !== size.height) {
    resources.close(bitmap);
    throw new ImageFailure('decode');
  }
  return bitmap;
}
export async function readImageSource(
  file: File,
  limits: ImageLimits = imageBudget,
): Promise<ImageSource> {
  return { file, ...await readStill(file, limits) };
}

export async function readStill(file: Blob, limits: ImageLimits) {
  const info = await inspectImage(file, limits.bytes, limits, undefined, true);
  const type = info.format === 'heif' && file instanceof File && file.name.toLowerCase().endsWith('.heic') ? 'image/heic' : mime[info.format];
  const blob = file.slice(0, file.size, type);
  if (!info.firstFrame) return { info, blob, ...orientedSize(info) };
  // Freeze once so <img>, workers, previews and same-format delivery agree.
  const { firstFrame } = await import('./first-frame');
  const frame = await firstFrame(blob, info, limits);
  return { info: { ...info, format: 'png' as const }, blob: frame, ...orientedSize(info) };
}
// Lossless metadata operations must inspect the original, never a flattened animation.
async function metadataSource(file: File, limits: ImageLimits): Promise<ImageSource> {
  const info = await inspectImage(file, limits.bytes, limits);
  if (!['png', 'jpeg', 'webp'].includes(info.format)) throw new ImageFailure('unsupported');
  return { file, info, blob: file.slice(0, file.size, mime[info.format]), ...orientedSize(info) };
}

export async function acceptImage(
  file: File,
  resources: ImageResources,
  limits: ImageLimits = imageBudget,
  mode: 'still' | 'metadata' = 'still',
): Promise<ImageSource> {
  const source = mode === 'metadata' ? await metadataSource(file, limits) : await readImageSource(file, limits);
  const bitmap = await decodeChecked(source.blob, source.info, resources, limits);
  resources.close(bitmap);
  return source;
}

export function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) =>
          blob?.size ? resolve(blob) : reject(new ImageFailure('encode')),
        type,
        quality,
      );
    } catch {
      reject(new ImageFailure('encode'));
    }
  });
}
/** Read back a rendered canvas after releasing its working pixels. */
export async function encodeRenderedImage(
  canvas: HTMLCanvasElement,
  { width, height, format, quality }: { width: number; height: number; format: ImageFormat; quality: number },
  resources: ImageResources,
  limits: ImageLimits,
  operation?: { signal?: AbortSignal; avif?: AvifEncoder },
) {
  let blob: Blob;
  if (format === 'avif') {
    let pixels: ImageData;
    try {
      if (!avifFits(width, height, limits)) throw new ImageFailure('avifBudget');
      if (operation?.signal?.aborted) throw new ImageFailure('cancelled');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new ImageFailure('encode');
      pixels = ctx.getImageData(0, 0, width, height);
    } finally { resources.release(canvas); }
    const avif = operation?.avif ?? new AvifEncoder();
    try {
      blob = await encodeAvifPixels(pixels, width, height, quality, limits, { avif, signal: operation?.signal });
    } finally { if (!operation?.avif) avif.dispose(); }
  } else {
    try {
      blob = await toBlob(canvas, mime[format], format === 'png' ? undefined : quality / 100);
    } finally { resources.release(canvas); }
  }
  return validateOutput(blob, format, width, height, resources, limits);
}

export async function validateOutput(
  blob: Blob,
  format: ImageFormat,
  width: number,
  height: number,
  resources: ImageResources,
  limits: ImageLimits = imageBudget,
  authorship?: Authorship,
) {
  if (!blob.size || blob.size > limits.pixels * 5 + 1024 ** 2 || blob.type !== mime[format])
    throw new ImageFailure('output');
  try {
    if (format === 'avif' && authorship) throw new ImageFailure('metadataSource');
    // Source byte guard is not an output size promise: a JPEG can become a larger PNG.
    const cleaned = format === 'avif' ? {
      blob,
      info: await inspectBmff(blob, limits, true),
    } : authorship ? await verifyAuthorshipOutput(blob, format, authorship, limits) : await cleanImageMetadata(
      blob,
      limits.pixels * 5 + 1024 * 1024,
      limits,
    );
    const info = cleaned.info;
    if (
      info.format !== format ||
      info.orientation !== 1 ||
      info.width !== width ||
      info.height !== height
    )
      throw new ImageFailure('output');
    const bitmap = await decodeChecked(cleaned.blob, info, resources, limits);
    resources.close(bitmap);
    return cleaned.blob;
  } catch (error) {
    throw new ImageFailure(
      'output',
      error instanceof ImageFailure
        ? `${error.code}: ${error.detail}`
        : String(error),
    );
  }
}

// Unlike re-encoding, lossless cleanup keeps the source's stored dimensions and
// minimum EXIF direction. Both metadata policy and actual decode are rechecked.
export async function prepareQuickOutput(
  source: ImageSource,
  resources: ImageResources,
  limits: ImageLimits = imageBudget,
) {
  const cleaned = await cleanImageMetadata(source.blob, limits.bytes, limits);
  if (['format', 'width', 'height', 'orientation'].some(
    k => cleaned.info[k as keyof ImageInfo] !== source.info[k as keyof ImageInfo],
  )) throw new ImageFailure('output');
  const bitmap = await decodeChecked(cleaned.blob, cleaned.info, resources, limits);
  resources.close(bitmap);
  return { ...cleaned, kind: cleaned.changed ? 'cleaned' as const : 'passthrough' as const };
}
export async function encodeImage(
  source: ImageSource,
  settings: {
    format: ImageFormat;
    quality: number | null;
    jpegBackground: string;
    avif444?: boolean;
    preserveAuthorship?: boolean;
  },
  resources: ImageResources,
  limits: ImageLimits = imageBudget,
  operation?: { signal?: AbortSignal; avif: AvifEncoder },
) {
  const { format, quality, jpegBackground } = settings;
  if (settings.preserveAuthorship && (source.info.format !== 'jpeg' || format === 'avif'))
    throw new ImageFailure('metadataSource');
  const authorship = settings.preserveAuthorship ? await sourceAuthorship(source.blob, limits) : undefined;
  if (format === 'avif') {
    if (!avifFits(source.width, source.height, limits, settings.avif444))
      throw new ImageFailure('avifBudget');
    if (!Number.isInteger(quality) || quality! < 1 || quality! > 100) throw new ImageFailure('encode');
    if (!operation) throw new ImageFailure('avifLoad');
    const bitmap = await decodeChecked(source.blob, source.info, resources, limits);
    let canvas: HTMLCanvasElement | undefined;
    let pixels: ImageData;
    try {
      if (operation.signal?.aborted) throw new ImageFailure('cancelled');
      canvas = resources.canvas(source.width, source.height);
      const context = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
      if (!context) throw new ImageFailure('encode');
      context.drawImage(bitmap, 0, 0);
      pixels = context.getImageData(0, 0, source.width, source.height);
    } finally { resources.close(bitmap); if (canvas) resources.release(canvas); }
    const blob = await encodeAvifPixels(pixels, source.width, source.height, quality!, limits, operation, settings.avif444);
    return validateOutput(blob, 'avif', source.width, source.height, resources, limits);
  }
  if (
    format !== 'png' &&
    (!Number.isInteger(quality) || quality! < 1 || quality! > 100)
  )
    throw new ImageFailure('encode');
  if (format === 'jpeg' && !/^#[0-9a-f]{6}$/i.test(jpegBackground))
    throw new ImageFailure('encode');
  checkDimensions(source.width, source.height, limits);
  const bitmap = await decodeChecked(
    source.blob,
    source.info,
    resources,
    limits,
  );
  let canvas: HTMLCanvasElement | undefined;
  try {
    canvas = resources.canvas(source.width, source.height);
    const context = canvas.getContext('2d');
    if (!context) throw new ImageFailure('encode');
    if (format === 'jpeg') {
      context.fillStyle = jpegBackground;
      context.fillRect(0, 0, source.width, source.height);
    }
    context.drawImage(bitmap, 0, 0);
  } catch (error) {
    if (canvas) resources.release(canvas);
    throw error;
  } finally {
    resources.close(bitmap);
  }
  try {
    const blob = await toBlob(
      canvas!,
      mime[format],
      format === 'png' ? undefined : quality! / 100,
    );
    resources.release(canvas!);
    canvas = undefined;
    const cleaned = await validateOutput(
      blob,
      format,
      source.width,
      source.height,
      resources,
      limits,
    );
    if (!authorship) return cleaned;
    const tagged = await attachAuthorship(cleaned, format, authorship, source.width, source.height);
    return await validateOutput(tagged, format, source.width, source.height, resources, limits, authorship);
  } finally {
    if (canvas) resources.release(canvas);
  }
}

export type Capabilities = Record<
  ImageFormat,
  { supported: boolean; reason?: string }
> & { bmp?: { supported: boolean } };
export async function detectCapabilities(
  resources: ImageResources,
  limits: ImageLimits = imageBudget,
): Promise<Capabilities> {
  const result = {} as Capabilities;
  for (const format of nativeFormats) {
    const canvas = resources.canvas(2, 2);
    try {
      const context = canvas.getContext('2d');
      if (!context) throw new ImageFailure('encode');
      // BMP writes raw pixels independently of Canvas serialization support.
      if (format === 'png') result.bmp = { supported: typeof createImageBitmap === 'function' && typeof context.getImageData === 'function' };
      context.fillStyle = '#A6532C';
      context.fillRect(0, 0, 1, 2);
      const blob = await toBlob(canvas, mime[format], 0.85);
      await validateOutput(blob, format, 2, 2, resources, limits);
      result[format] = { supported: true };
    } catch (error) {
      result[format] = {
        supported: false,
        reason: error instanceof ImageFailure ? error.code : 'encode',
      };
    } finally {
      resources.release(canvas);
    }
  }
  // Canvas serialization cannot express fixed S6/420/444/Alpha100 semantics, so
  // an unverified native AVIF encoder never silently substitutes for this preset.
  result.avif = { supported: await verifyAvifSupport(), reason: 'avifDevice' };
  return result;
}
