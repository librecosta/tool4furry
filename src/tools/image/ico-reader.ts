import { decodeChecked, encodeRenderedImage } from './browser-codec';
import { inspectImage } from './inspect-image';
import type { ImageLimits } from './limits';
import type { ImageResources } from './resources';
import { ImageFailure, mime, type ImageSource } from './types';

export type IconEntry = Readonly<{
  index: number; width: number; height: number; payload: string; blob: Blob;
}>;
export type IconSource = ImageSource & { icons?: readonly IconEntry[] };

function requireValid(ok: boolean) {
  if (!ok) throw new ImageFailure('corrupt');
}

export function iconDirectory(view: DataView, fileSize: number) {
  requireValid(view.byteLength >= 6 && view.getUint32(0) === 256);
  const count = view.getUint16(4, true);
  const start = 6 + 16 * count;
  requireValid(count > 0 && count <= 64 && start <= view.byteLength);
  const entries = [];
  let pixels = 0;
  for (let index = 0; index < count; index++) {
    const p = 6 + 16 * index;
    const width = view.getUint8(p) || 256, height = view.getUint8(p + 1) || 256;
    const length = view.getUint32(p + 8, true), offset = view.getUint32(p + 12, true);
    const bits = view.getUint16(p + 6, true);
    if (view.getUint8(p + 3) || view.getUint16(p + 4, true) > 1 ||
        offset < start || length < 33 || length > 1024 ** 2 || offset + length > fileSize) continue;
    pixels += width * height;
    if (pixels > 1024 ** 2) throw new ImageFailure('dimensions');
    entries.push({ index, width, height, bits, offset, length });
  }
  return entries.sort((a, b) => b.width * b.height - a.width * a.height || b.bits - a.bits);
}

// Windows BI_RGB. The stored height includes the 1-bit AND mask.
// With meaningful BGRA alpha Windows ignores the legacy fallback mask.
export function readIconDib(view: DataView, width: number, height: number, bits: number) {
  requireValid(view.byteLength >= 40 && width > 0 && width <= 256 && height > 0 && height <= 256);
  const header = view.getUint32(0, true), h = view.getInt32(8, true);
  const depth = view.getUint16(14, true);
  requireValid([40, 52, 56, 108, 124].includes(header) && view.getInt32(4, true) === width &&
    Math.abs(h) === height * 2 && view.getUint16(12, true) === 1 && !view.getUint32(16, true) &&
    (!bits || bits === depth) && [1, 4, 8, 24, 32].includes(depth));
  const colors = view.getUint32(32, true) || (depth <= 8 ? 1 << depth : 0);
  requireValid(colors <= (depth <= 8 ? 1 << depth : 0));
  const offset = header + colors * 4;
  const stride = Math.ceil(width * depth / 32) * 4;
  const mask = offset + stride * height, maskStride = Math.ceil(width / 32) * 4;
  const hasMask = mask + maskStride * height <= view.byteLength;
  requireValid(hasMask || (depth === 32 && view.byteLength === mask));
  const rgba = new Uint8ClampedArray(width * height * 4);
  let alpha = false;
  for (let y = 0; y < height; y++) {
    const row = h > 0 ? height - 1 - y : y;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      let p = offset + row * stride + Math.floor(x * depth / 8);
      if (depth <= 8) {
        const color = (view.getUint8(p) >> (8 - depth - (x * depth % 8))) & ((1 << depth) - 1);
        requireValid(color < colors);
        p = header + 4 * color;
      }
      rgba[i] = view.getUint8(p + 2);
      rgba[i + 1] = view.getUint8(p + 1);
      rgba[i + 2] = view.getUint8(p);
      if (depth === 32) {
        rgba[i + 3] = view.getUint8(p + 3);
        if (rgba[i + 3]) alpha = true;
      }
    }
  }
  if (!alpha) {
    requireValid(hasMask);
    for (let y = 0; y < height; y++) {
      const base = mask + (h > 0 ? height - 1 - y : y) * maskStride;
      for (let x = 0; x < width; x++)
        rgba[(y * width + x) * 4 + 3] = view.getUint8(base + (x >> 3)) & (128 >> (x % 8)) ? 0 : 255;
    }
  }
  return { rgba, depth };
}

export async function readIcon(file: File, resources: ImageResources, limits: ImageLimits) {
  if (file.size > limits.bytes) throw new ImageFailure('bytes');
  const directory = iconDirectory(new DataView(await file.slice(0, 1030).arrayBuffer()), file.size);
  const icons: IconEntry[] = [];
  for (const { index, width, height, offset, length, bits } of directory) {
    const part = file.slice(offset, offset + length, mime.png);
    const canvas = resources.canvas(width, height);
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new ImageFailure('encode');
      let payload = 'PNG';
      try {
        if (new DataView(await part.slice(0, 4).arrayBuffer()).getUint32(0) === 0x89504e47) {
          const info = await inspectImage(part, length, { ...limits, edge: 256, pixels: 256 ** 2 });
          requireValid(info.format === 'png' && info.orientation === 1 && info.width === width && info.height === height);
          const bitmap = await decodeChecked(part, info, resources, limits);
          try { ctx.drawImage(bitmap, 0, 0); } finally { resources.close(bitmap); }
        } else {
          const { rgba, depth } = readIconDib(new DataView(await part.arrayBuffer()), width, height, bits);
          payload = 'DIB ' + depth;
          ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
        }
      } catch (error) {
        if (error instanceof ImageFailure) continue;
        throw error;
      }
      // Normalize once. Neither the preview nor the ZIP exposes embedded private data.
      const blob = await encodeRenderedImage(canvas, { width, height, format: 'png', quality: 100 }, resources, limits);
      icons.push({ index, width, height, payload, blob });
    } finally {
      if (canvas.width) resources.release(canvas);
    }
  }
  if (!icons.length) throw new ImageFailure('corrupt');
  const { width, height, blob } = icons[0];
  return { file, width, height, blob, icons, info: { format: 'png' as const, width, height, orientation: 1 } };
}
