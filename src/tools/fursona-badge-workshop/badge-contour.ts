import { blurAlpha, outlineCoverage } from '../telegram-sticker-maker/alpha-effects';
import { badgeLimits, type BadgeContour, type ContourSettings, type OutlinePoint, type OutlineRect } from './badge-document';
import { contourMinimumLength } from './badge-outline';

type Grid = { pixels: Uint8ClampedArray; width: number; height: number };
type Bounds = { left: number; top: number; right: number; bottom: number };
const sampleLongEdge = 640;
const maxPathSamples = 1024;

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

function smoothPath(points: readonly OutlinePoint[], radius: number): OutlinePoint[] {
  const lengths = [0];
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    const [nextX, nextY] = points[(i + 1) % points.length];
    lengths.push(lengths[i] + Math.hypot(nextX - x, nextY - y));
  }
  const perimeter = lengths[points.length];
  const count = Math.min(maxPathSamples, Math.max(points.length, Math.ceil(perimeter / 1.5)));
  const step = perimeter / count;
  const reach = Math.floor(radius / step);
  if (reach === 0) return [...points];

  // Sample by arc length so the same smoothing radius applies to every corner,
  // regardless of the spacing left by the raster trace and simplification.
  let segment = 0;
  const samples = Array.from({ length: count }, (_, i): OutlinePoint => {
    const distance = i * step;
    while (distance >= lengths[segment + 1]) segment++;
    const [x, y] = points[segment];
    const [nextX, nextY] = points[(segment + 1) % points.length];
    const fraction = (distance - lengths[segment]) / (lengths[segment + 1] - lengths[segment]);
    return [x + fraction * (nextX - x), y + fraction * (nextY - y)];
  });

  const weights = Array.from({ length: reach + 1 }, (_, i) => 1 - i * step / radius);
  const total = 2 * weights.reduce((sum, weight) => sum + weight, 0) - 1;
  return samples.map(([x, y], index) => {
    for (let offset = 1; offset <= reach; offset++) {
      const before = samples[(index - offset + count) % count];
      const after = samples[(index + offset) % count];
      x += (before[0] + after[0]) * weights[offset];
      y += (before[1] + after[1]) * weights[offset];
    }
    return [x / total, y / total];
  });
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

function measureOutline(points: readonly OutlinePoint[], hole: OutlinePoint, size: number) {
  if (!validOutline(points) || !insideOutline(hole, points)) return;
  const extent = bounds(points);
  const width = extent.right - extent.left, height = extent.bottom - extent.top;
  const longest = Math.max(width, height);
  const clearance = Math.sqrt(points.reduce((closest, p, i) =>
    Math.min(closest, distanceSquared(hole, p, points[(i + 1) % points.length])), Infinity));
  const holeClearance = clearance / longest;
  if (contourMinimumLength({ holeClearance }) <= size) return { extent, width, height, longest, clearance, holeClearance };
}

function fitContent({ width, height }: Grid, points: readonly OutlinePoint[], firstRow: number, padding: number): OutlineRect {
  const heights = new Int32Array(width + 1);
  let best = { x: 0, y: 0, width: 0, height: 0 };
  for (let y = Math.max(0, firstRow); y < height; y++) {
    // Measure usable artwork space against the final path after smoothing.
    const row = y + 0.5;
    const intersections: number[] = [];
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[i], [bx, by] = points[j];
      if ((ay > row) !== (by > row)) intersections.push(ax + (row - ay) * (bx - ax) / (by - ay));
    }
    intersections.sort((a, b) => a - b);
    let boundary = 0;
    const stack: number[] = [];
    for (let x = 0; x <= width; x++) {
      while (boundary < intersections.length && intersections[boundary] <= x + 0.5) boundary++;
      heights[x] = x < width && boundary % 2 ? heights[x] + 1 : 0;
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

function rayExit([x, y]: OutlinePoint, [dx, dy]: OutlinePoint, { left, right, top, bottom }: Bounds) {
  if ((!dx && (x < left || x > right)) || (!dy && (y < top || y > bottom))) return -Infinity;
  const a = dx ? (left - x) / dx : -Infinity, b = dx ? (right - x) / dx : Infinity;
  const c = dy ? (top - y) / dy : -Infinity, d = dy ? (bottom - y) / dy : Infinity;
  const entry = Math.max(0, Math.min(a, b), Math.min(c, d));
  const exit = Math.min(Math.max(a, b), Math.max(c, d));
  return entry <= exit ? exit : -Infinity;
}

function placeNameplate(grid: Grid, pixels: readonly OutlinePoint[], subject: Bounds,
  plate: Pick<OutlineRect, 'width' | 'height'>, [nx, ny]: OutlinePoint, overlap: number,
  [holeX, holeY]: OutlinePoint, tab: number): OutlineRect | undefined {
  const { width, height } = plate;
  const origin: OutlinePoint = [(subject.left + subject.right) / 2, (subject.top + subject.bottom) / 2];
  const length = Math.hypot(nx, ny);
  const direction: OutlinePoint = length ? [nx / length, ny / length] : [0, 0];
  const inset = Math.min(overlap, width / 3, height / 3);
  const support = Math.max(1, Math.round(inset / 2));
  const solid = new Uint8Array(grid.width * grid.height);
  for (const [x, y] of pixels) solid[y * grid.width + x] = 1;
  const inside = (x: number, y: number) =>
    x >= 0 && x < grid.width && y >= 0 && y < grid.height && solid[y * grid.width + x];

  // A valid center puts an interior patch of the original subject inside the plate.
  // Keep the plate clear of the hanging tab, including when approaching it from either side.
  const regions = [
    [-Infinity, Infinity, holeY + tab + height / 2],
    [-Infinity, holeX - tab - width / 2, -Infinity],
    [holeX + tab + width / 2, Infinity, -Infinity],
  ];
  function visitCenters(visit: (box: Bounds) => boolean) {
    for (const [x, y] of pixels) {
      if (!inside(x - support, y) || !inside(x + support, y) ||
          !inside(x, y - support) || !inside(x, y + support)) continue;
      for (const [minX, maxX, minY] of regions) {
        const left = Math.max(minX, x - width / 2 + inset), right = Math.min(maxX, x + width / 2 - inset);
        const top = Math.max(minY, y - height / 2 + inset), bottom = y + height / 2 - inset;
        if (left <= right && top <= bottom && visit({ left, right, top, bottom })) return;
      }
    }
  }

  let reach = -Infinity;
  if (length) visitCenters(box => {
    reach = Math.max(reach, rayExit(origin, direction, box));
    return false;
  });
  const distance = length * (Number.isFinite(reach) ? reach
    : Math.hypot(subject.right - subject.left + width, subject.bottom - subject.top + height) / 2);
  const x = origin[0] + direction[0] * distance, y = origin[1] + direction[1] * distance;
  let closest = Infinity;
  let center: OutlinePoint | undefined;
  // For an irregular subject, the intermediate point may need to slide around a gap.
  visitCenters(({ left, right, top, bottom }) => {
    const nextX = Math.max(left, Math.min(right, x)), nextY = Math.max(top, Math.min(bottom, y));
    const error = (nextX - x) ** 2 + (nextY - y) ** 2;
    if (error < closest) {
      closest = error;
      center = [nextX, nextY];
    }
    return error === 0;
  });
  return center && { x: center[0] - width / 2, y: center[1] - height / 2, width, height };
}

export function extractBadgeContour(grid: Grid, settings: ContourSettings, size: number, sourceId: string): BadgeContour | undefined {
  // Scale the old raster floors and padding with the alpha sample density.
  // The physical margin and hole tab still use the same mm-to-pixel conversion.
  const pixelScale = Math.max(1, Math.max(grid.width, grid.height) / 320);
  const pixels = subject(grid);
  if (pixels.length < 24 * pixelScale ** 2) return;
  const subjectBounds = bounds(pixels);
  const { left, top, right, bottom } = subjectBounds;
  const w = right - left + 1, h = bottom - top + 1;
  const unit = Math.max(w, h) / Math.max(12, size - settings.margin * 2 - (settings.nameplate ? 18 : 8));
  const margin = Math.max(Math.round(pixelScale), Math.round(settings.margin * unit));
  const tab = Math.max(5 * pixelScale, 5.3 * unit);
  const plateHeight = Math.ceil(unit * 13);
  const plateWidth = Math.max(w * 0.72, 27 * unit);
  const padding = Math.ceil(4 * pixelScale);
  const center = (left + right) / 2;
  const heightAtTop = ([x, y]: OutlinePoint) => y + Math.abs(x - center) * 0.22;
  const upper = pixels.reduce((best, point) => heightAtTop(point) < heightAtTop(best) ? point : best);
  const holeX = upper[0] + 0.5, holeY = upper[1] - tab * 0.58;
  const plate = settings.nameplate ? placeNameplate(grid, pixels, subjectBounds,
    { width: plateWidth, height: plateHeight }, settings.nameplatePosition,
    Math.max(2 * pixelScale, 2 * unit), [holeX, holeY], tab) : undefined;
  if (settings.nameplate && !plate) return;

  const pad = Math.ceil(margin + padding + 2);
  const minX = Math.floor(Math.min(left, holeX - tab, plate?.x ?? Infinity));
  const minY = Math.floor(Math.min(top, holeY - tab, plate?.y ?? Infinity));
  const maxX = Math.ceil(Math.max(right + 1, holeX + tab, plate ? plate.x + plate.width : -Infinity));
  const maxY = Math.ceil(Math.max(bottom + 1, holeY + tab, plate ? plate.y + plate.height : -Infinity));
  const width = maxX - minX + 2 * pad, height = maxY - minY + 2 * pad;
  const raster: Grid = { width, height, pixels: new Uint8ClampedArray(width * height) };
  const dx = pad - minX, dy = pad - minY;
  for (const [x, y] of pixels) raster.pixels[(y + dy) * width + x + dx] = 255;
  const hole: OutlinePoint = [holeX + dx, holeY + dy];
  const nameplate = plate && { ...plate, x: plate.x + dx, y: plate.y + dy };
  if (nameplate) fill(raster, nameplate);
  // Add the tab before tracing so the hole and the bridge belong to the same extrusion.
  fill(raster, { x: hole[0] - tab, y: hole[1] - tab, width: tab * 2, height: tab * 2 }, true);
  raster.pixels = outlineCoverage(raster.pixels, width, height, margin);
  raster.pixels = blurAlpha(raster.pixels, width, height, 1);
  const outline = outerBoundary(raster);
  // Remove raster-scale noise before applying the adjustable path smoothing.
  let points = simplify(outline, 1.1);
  let measured = measureOutline(points, hole, size);
  if (!measured) {
    points = simplify(outline, 0.6);
    measured = measureOutline(points, hole, size);
  }
  if (!measured) return;

  if (settings.smoothing > 0) {
    const strength = settings.smoothing / badgeLimits.contourSmoothing.max;
    const radius = Math.min(8, size * 0.09) * measured.longest / size * strength ** 1.25;
    // Reduce rounding if a tight bend or the attachment tab cannot take it.
    for (const factor of [1, 0.5]) {
      const smoothed = simplify(smoothPath(points, radius * factor), 0.45);
      const valid = measureOutline(smoothed, hole, size);
      if (!valid) continue;
      points = smoothed;
      measured = valid;
      break;
    }
  }

  const { extent, width: fullW, height: fullH, clearance, holeClearance } = measured;
  const content = fitContent(raster, points, Math.ceil(hole[1] + clearance + pixelScale), padding);
  if (!content.width || !content.height) return;
  const normalize = ([x, y]: OutlinePoint): OutlinePoint => [(x - extent.left) / fullW, (y - extent.top) / fullH];
  const rect = (box: OutlineRect) => {
    const [x, y] = normalize([box.x, box.y]);
    return { x, y, width: box.width / fullW, height: box.height / fullH };
  };
  return {
    aspect: fullW / fullH, points: points.map(normalize),
    image: rect({ x: dx, y: dy, width: grid.width, height: grid.height }), content: rect(content),
    nameplate: nameplate && rect(nameplate), hole: normalize(hole), holeClearance, sourceId,
  };
}

export function contourFromImage(bitmap: ImageBitmap, settings: ContourSettings, size: number, sourceId: string):
  { contour: BadgeContour } | { issue: 'opaque' | 'unusable' } {
  const scale = sampleLongEdge / Math.max(bitmap.width, bitmap.height);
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
