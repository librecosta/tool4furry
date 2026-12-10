import { blurAlpha, outlineCoverage } from '../telegram-sticker-maker/alpha-effects';
import type { BadgeContour, ContourSettings, OutlinePoint, OutlineRect } from './badge-document';
import { contourMinimumLength } from './badge-outline';

type Grid = { pixels: Uint8ClampedArray; width: number; height: number };
type Bounds = { left: number; top: number; right: number; bottom: number };

function bounds(points: readonly OutlinePoint[]): Bounds {
  return points.reduce((box, [x, y]) => ({ left: Math.min(x, box.left), top: Math.min(y, box.top),
    right: Math.max(x, box.right), bottom: Math.max(y, box.bottom) }),
  { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });
}

function flood(grid: Grid, start: number, marked: Uint8Array, inside: boolean, queue: Int32Array) {
  const { pixels, width, height } = grid;
  queue[0] = start;
  marked[start] = 1;
  let count = 1;
  function visit(i: number) {
    if (marked[i] || (pixels[i] >= 96) !== inside) return;
    marked[i] = 1;
    queue[count++] = i;
  }
  for (let cursor = 0; cursor < count; cursor++) {
    const i = queue[cursor], x = i % width, y = Math.floor(i / width);
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (y > 0) visit(i - width);
    if (y < height - 1) visit(i + width);
  }
  return count;
}

function subject(grid: Grid) {
  if (grid.pixels.every(value => value >= 96)) return [];
  const marked = new Uint8Array(grid.pixels.length);
  const queue = new Int32Array(marked.length);
  let biggest = new Int32Array(0);
  for (let i = 0; i < marked.length; i++) {
    if (marked[i] || grid.pixels[i] < 96) continue;
    const count = flood(grid, i, marked, true, queue);
    if (count > biggest.length) biggest = queue.slice(0, count);
  }
  return Array.from(biggest, i => [i % grid.width, Math.floor(i / grid.width)] as const);
}

function fill(grid: Grid, rect: OutlineRect, round = false) {
  const { x, y, width, height } = rect;
  for (let row = Math.max(1, Math.floor(y)); row < Math.min(grid.height - 1, Math.ceil(y + height)); row++) {
    for (let col = Math.max(1, Math.floor(x)); col < Math.min(grid.width - 1, Math.ceil(x + width)); col++) {
      if (!round || ((col + 0.5 - x) / width - 0.5) ** 2 + ((row + 0.5 - y) / height - 0.5) ** 2 <= 0.25)
        grid.pixels[row * grid.width + col] = 255;
    }
  }
}

function outerBoundary(grid: Grid) {
  const { width, height, pixels } = grid;
  const air = new Uint8Array(pixels.length);
  flood(grid, 0, air, false, new Int32Array(air.length));
  for (let i = 0; i < pixels.length; i++) pixels[i] = air[i] ? 0 : 255;
  // Resolve corner-only contacts before tracing oriented cell edges.
  for (let y = 1; y < height - 2; y++) {
    for (let x = 1; x < width - 2; x++) {
      const i = y * width + x;
      const a = pixels[i], b = pixels[i + 1], c = pixels[i + width], d = pixels[i + width + 1];
      if (a === d && b === c && a !== b) pixels[a ? i + 1 : i] = 255;
    }
  }

  const stride = width + 1;
  const edges = new Map<number, number>();
  let branched = false;
  function edge(from: number, to: number) {
    if (edges.has(from)) branched = true;
    edges.set(from, to);
  }
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x, corner = y * stride + x;
      if (!pixels[i]) continue;
      if (!pixels[i - width]) edge(corner, corner + 1);
      if (!pixels[i + 1]) edge(corner + 1, corner + stride + 1);
      if (!pixels[i + width]) edge(corner + stride + 1, corner + stride);
      if (!pixels[i - 1]) edge(corner + stride, corner);
    }
  }
  if (!edges.size || branched) return [];
  const start = edges.keys().next().value!;
  const outline: OutlinePoint[] = [];
  let current = start;
  for (let step = 0; step < edges.size; step++) {
    outline.push([current % stride, Math.floor(current / stride)]);
    const next = edges.get(current);
    if (next === undefined) return [];
    if (next === start) return step + 1 === edges.size ? outline : [];
    current = next;
  }
  return [];
}

function distanceSquared([x, y]: OutlinePoint, [ax, ay]: OutlinePoint, [bx, by]: OutlinePoint) {
  const dx = bx - ax, dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2;
}

function simplify(points: readonly OutlinePoint[], tolerance: number) {
  if (points.length < 3) return [];
  const pivot = points.reduce((best, point, index) =>
    distanceSquared(point, points[0], points[0]) > distanceSquared(points[best], points[0], points[0]) ? index : best, 0);
  function reduce(chain: readonly OutlinePoint[]) {
    const keep = new Set([0, chain.length - 1]);
    const ranges = [[0, chain.length - 1]];
    while (ranges.length) {
      const [first, last] = ranges.pop()!;
      let farthest = tolerance ** 2;
      let split = first;
      for (let i = first + 1; i < last; i++) {
        const distance = distanceSquared(chain[i], chain[first], chain[last]);
        if (distance > farthest) { farthest = distance; split = i; }
      }
      if (split !== first) {
        keep.add(split);
        ranges.push([first, split], [split, last]);
      }
    }
    return chain.filter((_, index) => keep.has(index)).slice(0, -1);
  }
  return [...reduce(points.slice(0, pivot + 1)), ...reduce([...points.slice(pivot), points[0]])];
}

function crossing(a: OutlinePoint, b: OutlinePoint, c: OutlinePoint, d: OutlinePoint) {
  const turn = ([x, y]: OutlinePoint, [u, v]: OutlinePoint, [p, q]: OutlinePoint) => (u - x) * (q - y) - (v - y) * (p - x);
  for (const axis of [0, 1] as const) {
    if (Math.max(a[axis], b[axis]) < Math.min(c[axis], d[axis]) ||
        Math.max(c[axis], d[axis]) < Math.min(a[axis], b[axis])) return false;
  }
  return turn(a, b, c) * turn(a, b, d) <= 0 && turn(c, d, a) * turn(c, d, b) <= 0;
}

function validOutline(points: readonly OutlinePoint[]) {
  if (points.length < 3 || points.length > 1200) return false;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 2; j < points.length; j++) {
      if (i === 0 && j === points.length - 1) continue;
      if (crossing(points[i], points[i + 1], points[j], points[(j + 1) % points.length])) return false;
    }
  }
  return true;
}

export function insideOutline([x, y]: OutlinePoint, points: readonly OutlinePoint[]) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i], [bx, by] = points[j];
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
  }
  return inside;
}

function fitContent(grid: Grid, firstRow: number, padding: number): OutlineRect {
  const { width, height, pixels } = grid;
  const heights = new Int32Array(width + 1);
  let best = { x: 0, y: 0, width: 0, height: 0 };
  for (let y = Math.max(0, firstRow); y < height; y++) {
    const stack: number[] = [];
    for (let x = 0; x <= width; x++) {
      heights[x] = x < width && pixels[y * width + x] ? heights[x] + 1 : 0;
      while (stack.length && heights[stack.at(-1)!] > heights[x]) {
        const h = heights[stack.pop()!];
        const left = (stack.at(-1) ?? -1) + 1;
        const w = x - left;
        if (Math.max(0, w - 2 * padding) * Math.max(0, h - 2 * padding) > best.width * best.height)
          best = { x: left + padding, y: y - h + 1 + padding, width: w - 2 * padding, height: h - 2 * padding };
      }
      stack.push(x);
    }
  }
  return best;
}

export function extractBadgeContour(grid: Grid, settings: ContourSettings, size: number, sourceId: string): BadgeContour | undefined {
  const pixels = subject(grid);
  if (pixels.length < 24) return;
  const { left, top, right, bottom } = bounds(pixels);
  const w = right - left + 1, h = bottom - top + 1;
  const unit = Math.max(w, h) / Math.max(12, size - settings.margin * 2 - (settings.nameplate ? 18 : 8));
  const margin = Math.max(1, Math.round(settings.margin * unit));
  const tab = Math.max(5, 5.3 * unit);
  const plateHeight = Math.ceil(unit * 13);
  const plateWidth = Math.max(w * 0.72, 27 * unit);
  const pad = Math.ceil(margin + tab * 2 + plateWidth / 2 + 4);
  const width = w + 2 * pad, height = h + 2 * pad + plateHeight;
  const raster: Grid = { width, height, pixels: new Uint8ClampedArray(width * height) };
  const dx = pad - left, dy = pad - top;
  let upper = pixels[0], lower = pixels[0];
  const center = (left + right) / 2;
  const distance = (x: number) => Math.abs(x - center) * 0.22;
  for (const [x, y] of pixels) {
    raster.pixels[(y + dy) * width + x + dx] = 255;
    if (y + distance(x) < upper[1] + distance(upper[0])) upper = [x, y];
    if (y - distance(x) > lower[1] - distance(lower[0])) lower = [x, y];
  }
  const hole: OutlinePoint = [upper[0] + dx + 0.5, upper[1] + dy - tab * 0.58];
  let nameplate: OutlineRect | undefined;
  if (settings.nameplate) {
    const x = lower[0] + dx - plateWidth / 2;
    const y = lower[1] + dy - Math.max(2, 2 * unit);
    fill(raster, { x, y, width: plateWidth, height: plateHeight });
    nameplate = { x: x + 3 * unit, y: y + 3 * unit, width: plateWidth - 6 * unit, height: plateHeight - 5 * unit };
  }
  // Add the tab before tracing so the hole and the bridge belong to the same extrusion.
  fill(raster, { x: hole[0] - tab, y: hole[1] - tab, width: tab * 2, height: tab * 2 }, true);
  raster.pixels = outlineCoverage(raster.pixels, width, height, margin);
  raster.pixels = blurAlpha(raster.pixels, width, height, Math.min(3, Math.round(settings.smoothing / 2)));
  const outline = outerBoundary(raster);
  let points = simplify(outline, 0.9 + settings.smoothing * 0.4);
  if (!validOutline(points)) points = simplify(outline, 0.6);
  if (!validOutline(points) || !insideOutline(hole, points)) return;
  const extent = bounds(points);
  const fullW = extent.right - extent.left, fullH = extent.bottom - extent.top;
  const longest = Math.max(fullW, fullH);
  const clearance = Math.sqrt(points.reduce((closest, p, i) =>
    Math.min(closest, distanceSquared(hole, p, points[(i + 1) % points.length])), Infinity));
  const content = fitContent(raster, Math.ceil(hole[1] + clearance + 1), 4);
  if (!content.width || !content.height) return;
  const normalize = ([x, y]: OutlinePoint): OutlinePoint => [(x - extent.left) / fullW, (y - extent.top) / fullH];
  const rect = (box: OutlineRect) => {
    const [x, y] = normalize([box.x, box.y]);
    return { x, y, width: box.width / fullW, height: box.height / fullH };
  };
  const contour: BadgeContour = {
    aspect: fullW / fullH, points: points.map(normalize),
    image: rect({ x: dx, y: dy, width: grid.width, height: grid.height }), content: rect(content),
    nameplate: nameplate && rect(nameplate), hole: normalize(hole), holeClearance: clearance / longest, sourceId,
  };
  return contourMinimumLength(contour) <= size ? contour : undefined;
}

export function contourFromImage(bitmap: ImageBitmap, settings: ContourSettings, size: number, sourceId: string):
  { contour: BadgeContour } | { issue: 'opaque' | 'unusable' } {
  const scale = 320 / Math.max(bitmap.width, bitmap.height);
  const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return { issue: 'unusable' };
    context.drawImage(bitmap, 0, 0, width, height);
    const rgba = context.getImageData(0, 0, width, height).data;
    const pixels = new Uint8ClampedArray(width * height);
    for (let index = 0; index < pixels.length; index++) pixels[index] = rgba[index * 4 + 3];
    if (pixels.every(value => value >= 96)) return { issue: 'opaque' };
    const contour = extractBadgeContour({ pixels, width, height }, settings, size, sourceId);
    return contour ? { contour } : { issue: 'unusable' };
  } finally {
    canvas.width = canvas.height = 0;
  }
}
