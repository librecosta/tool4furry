import { createInitialMask } from '../background-remover/mask';
import type { Model, Probability } from '../background-remover/protocol';
import { frameFor } from '../background-remover/composition';
import { assertCrop, fullCrop, type CropRect } from '../image-resize-crop/geometry';
import { applyEffects, surface } from './alpha-effects';
import { alphaBounds, stickerLayout } from './geometry';
import { StickerFailure, type StickerComposition, type StickerTarget } from './spec';

export type PixelRequest =
  | { bitmap: ImageBitmap; kind: 'transparency' }
  | { bitmap: ImageBitmap; kind: 'compose'; target: StickerTarget; settings: StickerComposition; mask?: { probability: Probability; model: Model } };
export type PixelResponse =
  | { kind: 'transparency'; hasTransparentBackground: boolean }
  | { kind: 'compose'; pixels: ImageData }
  | { kind: 'failed'; code: 'empty-foreground' | 'composition'; message: string };

const rowsPerRead = 128;

function hasTransparentBackground(bitmap: ImageBitmap) {
  const { width, height } = bitmap;
  const scratch = surface(width, Math.min(height, rowsPerRead));
  let empty = 0;
  let visible = false;
  const required = width * height * 0.005;
  for (let y = 0; y < height; y += rowsPerRead) {
    const rows = Math.min(rowsPerRead, height - y);
    scratch.clearRect(0, 0, width, rows);
    scratch.drawImage(bitmap, 0, y, width, rows, 0, 0, width, rows);
    const { data } = scratch.getImageData(0, 0, width, rows);
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) empty++;
      else visible = true;
    }
    if (visible && empty >= required) return true;
  }
  return false;
}

function compose({ bitmap, settings, target, mask: modelMask }: Extract<PixelRequest, { kind: 'compose' }>) {
  const crop = settings.crop ?? fullCrop(bitmap);
  assertCrop(crop, bitmap);
  const threshold = settings.autoTrim ? settings.alphaThreshold : 1;
  if (!Number.isInteger(threshold) || threshold < 1 || threshold > 255) {
    throw new StickerFailure('composition', 'Alpha threshold must be a byte between 1 and 255.');
  }
  const mask = modelMask && createInitialMask(bitmap, modelMask.probability, modelMask.model);
  const { width, height } = crop;
  const input = surface(width, mask ? height : Math.min(height, rowsPerRead));
  if (mask) input.drawImage(bitmap, crop.x, crop.y, width, height, 0, 0, width, height);
  let bounds: CropRect | undefined;
  for (let y = 0; y < height; y += rowsPerRead) {
    const rows = Math.min(rowsPerRead, height - y);
    if (!mask) {
      input.clearRect(0, 0, width, rows);
      input.drawImage(bitmap, crop.x, crop.y + y, width, rows, 0, 0, width, rows);
    }
    const scan = input.getImageData(0, mask ? y : 0, width, rows);
    const band = alphaBounds(scan, threshold, mask, (crop.y + y) * bitmap.width + crop.x, bitmap.width);
    if (mask) input.putImageData(scan, 0, y);
    if (!band) continue;
    if (!settings.autoTrim && !mask) {
      bounds = fullCrop(crop);
      break;
    }
    if (!bounds) {
      bounds = { ...band, y: band.y + y };
    } else {
      const left = Math.min(bounds.x, band.x);
      const right = Math.max(bounds.x + bounds.width, band.x + band.width);
      bounds = { x: left, y: bounds.y, width: right - left, height: band.y + y + band.height - bounds.y };
    }
  }
  if (!bounds) throw new StickerFailure('empty-foreground', 'The crop has no foreground at the current alpha threshold.');
  const window = settings.autoTrim ? bounds : fullCrop(crop);
  const region = mask ? window : { ...window, x: window.x + crop.x, y: window.y + crop.y };
  const frame = frameFor({ ...settings, crop: region });
  const plan = stickerLayout(frame, target, settings);
  const foreground = surface(plan.width, plan.height);
  const [a, b, c, d, x, y] = frame.matrix;
  foreground.imageSmoothingQuality = 'high';
  foreground.setTransform(a * plan.scale, b * plan.scale, c * plan.scale, d * plan.scale,
    plan.x + x * plan.scale, plan.y + y * plan.scale);
  foreground.drawImage(mask ? input.canvas : bitmap,
    region.x, region.y, region.width, region.height, region.x, region.y, region.width, region.height);
  const pixels = applyEffects(foreground, settings, plan.effects);
  if (!alphaBounds(pixels, 1)) throw new StickerFailure('empty-foreground', 'No foreground survives at the output size.');
  return pixels;
}

self.onmessage = ({ data }: MessageEvent<PixelRequest>) => {
  const send = (response: PixelResponse, transfer: Transferable[] = []) => self.postMessage(response, { transfer });
  try {
    if (data.kind === 'transparency') {
      send({ kind: 'transparency', hasTransparentBackground: hasTransparentBackground(data.bitmap) });
    } else {
      const pixels = compose(data);
      send({ kind: 'compose', pixels }, [pixels.data.buffer as ArrayBuffer]);
    }
  } catch (error) {
    send({
      kind: 'failed', code: error instanceof StickerFailure ? error.code as 'empty-foreground' | 'composition' : 'composition',
      message: error instanceof Error ? error.message : String(error),
    });
  } finally {
    data.bitmap.close();
  }
};
