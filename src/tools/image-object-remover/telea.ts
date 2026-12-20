import { countMask, type Frame } from './repair';

type Entry = { at: number; distance: number };
const hole = 1, known = 2;

// Telea-style fast marching on the four-pixel padded snapshot. The extra
// sentinel border excludes out-of-image samples, including gradient taps.
export function quickRepair({ rgba, mask, width, height }: Frame) {
  const count = countMask(mask);
  if (!count) throw new Error('empty');
  if (count === mask.length) throw new Error('context');
  const stride = width + 8, length = (height + 8) * stride;
  const distance = new Float64Array(length).fill(Infinity);
  const state = new Uint8Array(length);
  const directions = [-1, 1, -stride, stride];
  const heap: Entry[] = [];
  const pixel = (i: number) => ((Math.floor(i / stride) - 4) * width + i % stride - 4) * 4;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y + 4) * stride + x + 4, p = y * width + x;
      if (!rgba[p * 4 + 3]) continue;
      if (mask[p]) {
        state[i] = hole;
      } else {
        state[i] = known;
        distance[i] = 0;
      }
    }
  }

  function update(i: number) {
    if (state[i] !== hole) return;
    const u = Math.min(distance[i - 1], distance[i + 1]);
    const v = Math.min(distance[i - stride], distance[i + stride]);
    let d = Infinity;
    // At thin antialiased contours the nearest usable color can be diagonal.
    if (u === Infinity && v === Infinity) {
      for (const { offset, dx, dy } of offsets)
        if (state[i + offset] === known) d = Math.min(d, distance[i + offset] + Math.hypot(dx, dy));
    } else {
      d = Math.abs(u - v) >= 1 ? Math.min(u, v) + 1 : (u + v + Math.sqrt(2 - (u - v) ** 2)) / 2;
    }
    if (d >= distance[i]) return;
    distance[i] = d;
    let j = heap.length;
    while (j > 0) {
      const parent = (j - 1) >> 1;
      if (heap[parent].distance <= d) break;
      heap[j] = heap[parent];
      j = parent;
    }
    heap[j] = { at: i, distance: d };
  }

  function pop() {
    const first = heap[0], last = heap.pop()!;
    if (heap.length) {
      let i = 0;
      while (i * 2 + 1 < heap.length) {
        let k = i * 2 + 1;
        if (k + 1 < heap.length && heap[k + 1].distance < heap[k].distance) k++;
        if (heap[k].distance >= last.distance) break;
        heap[i] = heap[k];
        i = k;
      }
      heap[i] = last;
    }
    return first;
  }

  const offsets: { dx: number; dy: number; offset: number; weight: number }[] = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const r2 = dx * dx + dy * dy;
      if (r2 && r2 <= 9) offsets.push({ dx, dy, offset: dy * stride + dx, weight: r2 * Math.sqrt(r2) });
    }
  }
  for (let i = 0; i < length; i++)
    if (state[i] === hole && directions.some(k => state[i + k] !== hole)) update(i);

  function gradient(i: number, c: number, step: number) {
    const p = state[i + step] === known ? i + step : i;
    const q = state[i - step] === known ? i - step : i;
    const a = pixel(p), b = pixel(q);
    const confidence = Math.min(rgba[a + 3], rgba[b + 3]) / 255;
    return confidence * (rgba[a + c] - rgba[b + c]) / (p !== i && q !== i ? 2 : 1);
  }

  const sum = new Float64Array(3), correction = new Float64Array(3);
  let filled = 0;
  while (heap.length) {
    const { at: i, distance: d } = pop();
    if (state[i] === known) continue;
    const gx = (state[i + 1] === known ? distance[i + 1] : d) - (state[i - 1] === known ? distance[i - 1] : d);
    const gy = (state[i + stride] === known ? distance[i + stride] : d) - (state[i - stride] === known ? distance[i - stride] : d);
    sum.fill(0);
    correction.fill(0);
    let total = 0;
    for (const { dx, dy, offset, weight } of offsets) {
      const j = i + offset;
      if (state[j] !== known) continue;
      const p = pixel(j);
      const t = (rgba[p + 3] / 255) * (Math.abs(dx * gx + dy * gy) + 0.001) / (weight * (1 + Math.abs(d - distance[j])));
      total += t;
      for (let c = 0; c < 3; c++) {
        sum[c] += t * rgba[p + c];
        correction[c] -= t * (dx * gradient(j, c, 1) + dy * gradient(j, c, stride));
      }
    }
    if (!total) throw new Error('context');
    for (let c = 0; c < 3; c++)
      rgba[pixel(i) + c] = Math.round(sum[c] / total + correction[c] / (total + Math.abs(correction[c])));
    state[i] = known;
    filled++;
    for (const k of directions) update(i + k);
    // A detached antialiasing fringe may only gain a visible neighbor as
    // the front advances. Bridge the gap within the same sampling radius.
    if (directions.some(k => !state[i + k])) {
      for (const { offset } of offsets) {
        const j = i + offset;
        if (state[j] === hole && distance[j] === Infinity && directions.some(k => !state[j + k])) update(j);
      }
    }
  }
  if (filled !== count) throw new Error('context');
  const rgb = new Uint8ClampedArray(count * 3);
  let k = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i]) for (let c = 0; c < 3; c++) rgb[k++] = rgba[4 * i + c];
  }
  return rgb;
}
