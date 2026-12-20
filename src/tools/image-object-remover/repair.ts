import { alphaBounds } from '../image/mask-edits';
import { clamp } from '../image/preview-geometry';
import { fullCrop, type CropRect, type Size } from '../image-resize-crop/geometry';

export type Context = 'tight' | 'standard' | 'wide';
export type Engine = 'ai' | 'quick';
export type Pixels = Uint8ClampedArray<ArrayBuffer>;
export type Frame = Size & { rgba: Pixels; mask: Uint8Array<ArrayBuffer> };
export type Repair = Frame & { engine: Engine; context: Context };
export type Failure = 'empty' | 'context' | 'alpha' | 'resources' | 'failed';

export function selection(frame: Frame) {
  return alphaBounds(frame.mask, undefined, frame.width, fullCrop(frame));
}

export function roi(size: Size, box: CropRect, context: Context) {
  const d = Math.max(box.width, box.height);
  const side = context === 'tight' ? Math.max(256, d + 96)
    : context === 'wide' ? Math.max(768, d + 512) : Math.max(512, d + 256);
  function start(a: number, length: number, limit: number) {
    const pos = Math.floor((2 * a + length - side) / 2);
    return side > limit ? pos : clamp(pos, 0, limit - side);
  }
  return {
    left: start(box.x, box.width, size.width), top: start(box.y, box.height, size.height),
    side, scale: side / 512, radius: Math.max(2, Math.ceil(side / 512)),
  };
}

// Only copy the intersecting source pixels. Short axes retain their image
// boundaries, so computing the same square in local coordinates preserves padding.
export function snapshot(frame: Frame, engine: Engine, context: Context): Repair {
  const box = selection(frame);
  if (!box) throw new Error('empty');
  const { left, top, side } = roi(frame, box, context);
  const x = Math.max(0, engine === 'ai' ? left : box.x - 4);
  const y = Math.max(0, engine === 'ai' ? top : box.y - 4);
  const width = Math.min(frame.width, engine === 'ai' ? left + side : box.x + box.width + 4) - x;
  const height = Math.min(frame.height, engine === 'ai' ? top + side : box.y + box.height + 4) - y;
  const rgba = new Uint8ClampedArray(width * height * 4), mask = new Uint8Array(width * height);
  for (let row = 0; row < height; row++) {
    const i = (y + row) * frame.width + x;
    rgba.set(frame.rgba.subarray(i * 4, (i + width) * 4), row * width * 4);
    mask.set(frame.mask.subarray(i, i + width), row * width);
  }
  return { width, height, rgba, mask, engine, context };
}

export function countMask(mask: Uint8Array) {
  let count = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i]) count++;
  return count;
}

// A separable sliding maximum keeps square dilation linear even for large holes.
function dilate(mask: Uint8Array, width: number, height: number, radius: number) {
  const rows = new Uint8Array(mask.length), result = new Uint8Array(mask.length);
  function pass(src: Uint8Array, out: Uint8Array, offset: number, stride: number, length: number) {
    let sum = 0;
    for (let i = -radius; i < length; i++) {
      if (i + radius < length) sum += src[offset + (i + radius) * stride];
      if (i > radius) sum -= src[offset + (i - radius - 1) * stride];
      if (i >= 0 && sum) out[offset + i * stride] = 255;
    }
  }
  for (let y = 0; y < height; y++) pass(mask, rows, y * width, 1, width);
  for (let x = 0; x < width; x++) pass(rows, result, x, width, height);
  return result;
}

const plane = 512 * 512;

function sample(data: Pixels | Float32Array, a: number, b: number, c: number, d: number, x: number, y: number) {
  return (data[a] * (1 - x) + data[b] * x) * (1 - y) + (data[c] * (1 - x) + data[d] * x) * y;
}

export function prepare(job: Repair) {
  const { width, height, mask, rgba } = job;
  const box = selection(job);
  if (!box) throw new Error('empty');
  const region = roi(job, box, job.context);
  const { left, top, scale, radius } = region;
  const hole = dilate(mask, width, height, radius);
  // Include the adjacent bilinear sample ring, but allow transparency elsewhere.
  const guard = dilate(hole, width, height, 1);
  for (let i = 0; i < guard.length; i++)
    if (guard[i] && rgba[4 * i + 3] < 255) throw new Error('alpha');

  const x = new Float32Array(4 * plane);
  let known = false;
  for (let j = 0; j < 512; j++) {
    const sy = clamp(top + (j + 0.5) * scale - 0.5, 0, height - 1);
    const y0 = Math.floor(sy) * width, y1 = Math.min(Math.floor(sy) + 1, height - 1) * width;
    for (let i = 0; i < 512; i++) {
      const sx = clamp(left + (i + 0.5) * scale - 0.5, 0, width - 1);
      const p = j * 512 + i;
      if (hole[Math.round(sy) * width + Math.round(sx)]) {
        x[p] = -0.5;
        continue;
      }
      known = true;
      x[p] = 0.5;
      const x0 = Math.floor(sx), x1 = Math.min(x0 + 1, width - 1);
      const a = (y0 + x0) * 4, b = (y0 + x1) * 4, c = (y1 + x0) * 4, d = (y1 + x1) * 4;
      const alpha = sample(rgba, a + 3, b + 3, c + 3, d + 3, sx % 1, sy % 1) / 255;
      for (let k = 0; k < 3; k++) {
        const rgb = sample(rgba, a + k, b + k, c + k, d + k, sx % 1, sy % 1);
        x[p + (k + 1) * plane] = (rgb * alpha + 128 * (1 - alpha)) / 127.5 - 1;
      }
    }
  }
  if (!known) throw new Error('context');
  return { region, x };
}

// Packed RGB in selection scan order. No alpha or context pixels cross back.
export function prediction(job: Repair, { left, top, scale }: ReturnType<typeof roi>, y: Float32Array) {
  if (y.length !== 3 * plane) throw new Error('output');
  const rgb = new Uint8ClampedArray(3 * countMask(job.mask));
  let k = 0;
  for (let i = 0; i < job.mask.length; i++) {
    if (!job.mask[i]) continue;
    const u = clamp((i % job.width - left + 0.5) / scale - 0.5, 0, 511);
    const v = clamp((Math.floor(i / job.width) - top + 0.5) / scale - 0.5, 0, 511);
    const dx = u < 511 ? 1 : 0, dy = v < 511 ? 512 : 0;
    let p = Math.floor(v) * 512 + Math.floor(u);
    for (let channel = 0; channel < 3; channel++, p += plane) {
      const value = sample(y, p, p + dx, p + dy, p + dx + dy, u % 1, v % 1);
      if (!Number.isFinite(value)) throw new Error('output');
      rgb[k++] = (value + 1) * 127.5;
    }
  }
  return rgb;
}
