import { alphaBounds } from '../image/mask-edits';
import { clamp } from '../image/preview-geometry';
import { fullCrop, type CropRect, type Size } from '../image-resize-crop/geometry';

export type Context = 'tight' | 'standard' | 'wide';
export type Engine = 'ai' | 'quick';
export type Pixels = Uint8ClampedArray<ArrayBuffer>;
export type Frame = Size & { rgba: Pixels; mask: Uint8Array<ArrayBuffer> };
// The editor keeps the entire selection. Only visible selected pixels travel
// in the worker mask and the returned scan-order RGB patch.
export type Repair = Frame & { engine: Engine; region: ReturnType<typeof roi> };
export type Failure = 'empty' | 'context' | 'resources' | 'failed';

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

// Keep the ROI in the original selection's coordinate system, including
// transparent strokes. Translate it once into the cropped snapshot.
export function snapshot(frame: Frame, engine: Engine, context: Context): Repair {
  const box = alphaBounds(frame.mask, undefined, frame.width, fullCrop(frame));
  if (!box) throw new Error('empty');
  const region = roi(frame, box, context);
  const { left, top, side } = region;
  const x = Math.max(0, engine === 'ai' ? left : box.x - 4);
  const y = Math.max(0, engine === 'ai' ? top : box.y - 4);
  const width = Math.min(frame.width, engine === 'ai' ? left + side : box.x + box.width + 4) - x;
  const height = Math.min(frame.height, engine === 'ai' ? top + side : box.y + box.height + 4) - y;
  const rgba = new Uint8ClampedArray(width * height * 4), mask = new Uint8Array(width * height);
  for (let row = 0; row < height; row++) {
    const i = (y + row) * frame.width + x;
    rgba.set(frame.rgba.subarray(i * 4, (i + width) * 4), row * width * 4);
    for (let col = 0; col < width; col++) {
      if (frame.rgba[4 * (i + col) + 3]) mask[row * width + col] = frame.mask[i + col];
    }
  }
  if (!mask.includes(255)) throw new Error('empty');
  return { width, height, rgba, mask, engine, region: { ...region, left: left - x, top: top - y } };
}

export function countMask(mask: Uint8Array, rgba?: Pixels) {
  let count = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i] && (!rgba || rgba[4 * i + 3])) count++;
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

function sample(data: Float32Array, a: number, b: number, c: number, d: number, x: number, y: number) {
  return (data[a] * (1 - x) + data[b] * x) * (1 - y) + (data[c] * (1 - x) + data[d] * x) * y;
}

// Extend straight color on the bounded model grid. Invisible RGB and the
// repair target never seed the flood. The first plane holds coverage until
// we restore the model mask.
function extendColors(x: Float32Array, peak: number) {
  const queue = new Int32Array(plane);
  let tail = 0;
  // Near-zero coverage can carry large rounding errors. Prefer the more
  // visible half of the local coverage range, even on translucent artwork.
  const seed = peak / 2;
  for (let p = 0; p < plane; p++) if (x[p] >= seed) queue[tail++] = p;
  function visit(p: number, next: number) {
    const coverage = x[next];
    if (coverage >= seed) return;
    x[next] = 1;
    for (let k = plane; k < x.length; k += plane)
      x[next + k] = coverage * x[next + k] + (1 - coverage) * x[p + k];
    queue[tail++] = next;
  }
  for (let head = 0; head < tail; head++) {
    const p = queue[head];
    if (p % 512) visit(p, p - 1);
    if (p % 512 < 511) visit(p, p + 1);
    if (p >= 512) visit(p, p - 512);
    if (p < plane - 512) visit(p, p + 512);
  }
}

export function prepare({ width, height, mask, rgba, region }: Repair) {
  const { left, top, scale, radius } = region;
  const hole = dilate(mask, width, height, radius);
  const holes = new Uint8Array(plane);
  const x = new Float32Array(4 * plane);
  let peak = 0, missing = false;
  for (let j = 0; j < 512; j++) {
    const sy = clamp(top + (j + 0.5) * scale - 0.5, 0, height - 1);
    const y0 = Math.floor(sy) * width, y1 = Math.min(Math.floor(sy) + 1, height - 1) * width;
    for (let i = 0; i < 512; i++) {
      const sx = clamp(left + (i + 0.5) * scale - 0.5, 0, width - 1);
      const p = j * 512 + i;
      if (hole[Math.round(sy) * width + Math.round(sx)]) {
        holes[p] = 1;
        continue;
      }
      const x0 = Math.floor(sx), x1 = Math.min(x0 + 1, width - 1);
      const a = (y0 + x0) * 4, b = (y0 + x1) * 4, c = (y1 + x0) * 4, d = (y1 + x1) * 4;
      // Normalize alpha-weighted bilinear samples back to straight RGB.
      const fx = sx % 1, fy = sy % 1;
      const wa = (1 - fx) * (1 - fy) * rgba[a + 3], wb = fx * (1 - fy) * rgba[b + 3];
      const wc = (1 - fx) * fy * rgba[c + 3], wd = fx * fy * rgba[d + 3];
      const alpha = wa + wb + wc + wd;
      if (!alpha) { missing = true; continue; }
      x[p] = alpha / 255;
      peak = Math.max(peak, x[p]);
      for (let k = 0; k < 3; k++) {
        const rgb = (rgba[a + k] * wa + rgba[b + k] * wb + rgba[c + k] * wc + rgba[d + k] * wd) / alpha;
        x[p + (k + 1) * plane] = rgb / 127.5 - 1;
      }
    }
  }
  if (!peak) throw new Error('context');
  if (missing) extendColors(x, peak);
  for (let p = 0; p < plane; p++) {
    x[p] = holes[p] ? -0.5 : 0.5;
    if (!holes[p]) continue;
    x[p + plane] = x[p + 2 * plane] = x[p + 3 * plane] = 0;
  }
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
