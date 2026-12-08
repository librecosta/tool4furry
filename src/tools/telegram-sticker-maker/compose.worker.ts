import { stickerMaskPixels, type MaskPixels } from './sticker-mask';
import { assertCrop, fullCrop, type CropRect } from '../image-resize-crop/geometry';
import { surface } from './alpha-effects';
import { alphaBounds } from './geometry';
import { stickerProjection, unionBounds } from './render';
import { StickerFailure, type StickerComposition, type StickerTarget } from './spec';

export type PixelOperation =
  | { kind: 'transparency' }
  | { kind: 'compose'; target: StickerTarget; settings: StickerComposition; mask?: MaskPixels | null };
type PixelRequest = (PixelOperation & { bitmap?: ImageBitmap }) | { kind: 'release' };
export type PixelResponse =
  | { kind: 'transparency'; hasTransparentBackground: boolean }
  | { kind: 'compose'; pixels: ImageData }
  | { kind: 'failed'; code: 'empty-foreground' | 'composition'; message: string };

const rowsPerRead = 128;
const preparedCropBudget = 16 * 1024 * 1024;
let bitmap: ImageBitmap | undefined;
let mask: MaskPixels | undefined;
let prepared: ReturnType<typeof prepare> | undefined;

function releasePrepared() {
  if (prepared?.canvas) prepared.canvas.width = prepared.canvas.height = 0;
  prepared = undefined;
}

function setBitmap(next?: ImageBitmap) {
  releasePrepared();
  bitmap?.close();
  bitmap = next;
  mask = undefined;
}

function hasTransparentBackground(bitmap: ImageBitmap) {
  const { width, height } = bitmap;
  const scratch = surface(width, Math.min(height, rowsPerRead));
  let empty = 0;
  let visible = false;
  const required = width * height * 0.005;
  try {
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
  } finally { scratch.canvas.width = scratch.canvas.height = 0; }
}

function prepare(bitmap: ImageBitmap, crop: CropRect, autoTrim: boolean) {
  const alpha = mask && stickerMaskPixels(bitmap, mask);
  const { width, height } = crop;
  const input = surface(width, alpha ? height : Math.min(height, rowsPerRead));
  let bounds: CropRect | undefined;
  let retainCanvas = false;
  try {
    if (alpha) input.drawImage(bitmap, crop.x, crop.y, width, height, 0, 0, width, height);
    for (let y = 0; y < height; y += rowsPerRead) {
      const rows = Math.min(rowsPerRead, height - y);
      if (!alpha) {
        input.clearRect(0, 0, width, rows);
        input.drawImage(bitmap, crop.x, crop.y + y, width, rows, 0, 0, width, rows);
      }
      const pixels = input.getImageData(0, alpha ? y : 0, width, rows);
      const band = alphaBounds(pixels, alpha, (crop.y + y) * bitmap.width + crop.x, bitmap.width);
      if (alpha) input.putImageData(pixels, 0, y);
      if (!band) continue;
      if (!autoTrim && !alpha) {
        bounds = fullCrop(crop);
        break;
      }
      bounds = unionBounds(bounds, { ...band, y: band.y + y });
    }
    if (!bounds) throw new StickerFailure('empty-foreground', 'The crop has no visible foreground.');
    retainCanvas = Boolean(alpha);
    return { crop, bounds, trimmed: retainCanvas || autoTrim, canvas: retainCanvas ? input.canvas : undefined };
  } finally {
    if (!retainCanvas) input.canvas.width = input.canvas.height = 0;
  }
}

function compose(bitmap: ImageBitmap, { settings, target }: Extract<PixelOperation, { kind: 'compose' }>) {
  const crop = settings.crop ?? fullCrop(bitmap);
  assertCrop(crop, bitmap);
  const { autoTrim } = settings;
  if (prepared) {
    const cached = prepared.crop;
    if (cached.x !== crop.x || cached.y !== crop.y || cached.width !== crop.width || cached.height !== crop.height ||
      (autoTrim && !prepared.trimmed)) releasePrepared();
  }
  const input = prepared ?? prepare(bitmap, crop, autoTrim);
  const { canvas } = input;
  // Keep one prepared crop for editing. Large sources retain only their decoded bitmap.
  if (!canvas || crop.width * crop.height * 4 <= preparedCropBudget) prepared = input;
  try {
    const window = autoTrim ? input.bounds : fullCrop(crop);
    const region = canvas ? window : { ...window, x: window.x + crop.x, y: window.y + crop.y };
    const projection = stickerProjection(region, target, settings);
    try {
      const pixels = projection.render(canvas ?? bitmap);
      if (!alphaBounds(pixels)) throw new StickerFailure('empty-foreground', 'No foreground survives at the output size.');
      return pixels;
    } finally { projection.close(); }
  } finally {
    if (canvas && prepared !== input) canvas.width = canvas.height = 0;
  }
}

self.onmessage = ({ data }: MessageEvent<PixelRequest>) => {
  const send = (response: PixelResponse, transfer: Transferable[] = []) => self.postMessage(response, { transfer });
  try {
    if (data.kind === 'release') {
      setBitmap();
      return;
    }
    if (data.bitmap) setBitmap(data.bitmap);
    if (!bitmap) throw new Error('The image worker has no source.');
    if (data.kind === 'transparency') {
      send({ kind: 'transparency', hasTransparentBackground: hasTransparentBackground(bitmap) });
    } else {
      if (data.mask !== undefined) {
        releasePrepared();
        mask = data.mask ?? undefined;
      }
      const pixels = compose(bitmap, data);
      send({ kind: 'compose', pixels }, [pixels.data.buffer as ArrayBuffer]);
    }
  } catch (error) {
    send({
      kind: 'failed', code: error instanceof StickerFailure ? error.code as 'empty-foreground' | 'composition' : 'composition',
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
