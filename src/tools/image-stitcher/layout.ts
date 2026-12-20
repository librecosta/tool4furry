import { insertionTarget } from '../comic-page-organizer/gallery-layout';
import { frameFor, mapRect } from '../image/orientation';
import { clamp, type PreviewPoint as Point } from '../image/preview-geometry';
import type { NativeImageFormat } from '../image/types';
import { fullCrop, type CropRect, type Size } from '../image-resize-crop/geometry';
import { templateCells, templates } from './templates';

export type Layout = 'vertical' | 'horizontal' | 'grid' | 'justified' | 'layouts';
export type Edge = 'left' | 'top' | 'right' | 'bottom';
export type Framing = { x: number; y: number; zoom: number };
export type Photo = Size & {
  id: string;
  turns: number;
  crop: CropRect; // In the rotated image, after EXIF orientation.
  focus: Framing;
};
export type Settings = {
  layout: Layout;
  sizing: 'smallest' | 'largest' | 'original' | 'limit' | 'target';
  target: number;
  align: 'start' | 'center' | 'end';
  columns: number;
  template: string;
  ratio: string;
  customWidth: number;
  customHeight: number;
  width: number;
  rowHeight: number;
  fit: 'contain' | 'cover';
  templateFit: 'contain' | 'cover';
  gap: number;
  padding: number;
  radius: number;
  background: string;
  scale: number;
  format: NativeImageFormat;
  matte: string;
  quality: number;
};

export const defaults: Settings = {
  layout: 'vertical', sizing: 'smallest', target: 1080, align: 'center', columns: 0, template: '',
  ratio: 'auto', customWidth: 4, customHeight: 3, width: 0, rowHeight: 480, fit: 'contain', templateFit: 'cover',
  gap: 0, padding: 0, radius: 0, background: 'transparent', scale: 100, format: 'png', matte: '#ffffff', quality: 92,
};

export const centered: Framing = { x: .5, y: .5, zoom: 1 };
export const rotatedSize = (p: Photo): Size => p.turns % 2 ? { width: p.height, height: p.width } : { width: p.width, height: p.height };

export function rotatePhoto<T extends Photo>(p: T, direction: -1 | 1): T {
  const { width, height } = rotatedSize(p);
  const c = p.crop, f = p.focus;
  return { ...p, turns: (p.turns + direction + 4) % 4,
    crop: { x: direction === 1 ? height - c.y - c.height : c.y, y: direction === 1 ? c.x : width - c.x - c.width,
      width: c.height, height: c.width },
    focus: { x: direction === 1 ? 1 - f.y : f.y, y: direction === 1 ? f.x : 1 - f.x, zoom: f.zoom } };
}

export function trims(p: Photo) {
  const size = rotatedSize(p);
  return { left: p.crop.x, top: p.crop.y, right: size.width - p.crop.width - p.crop.x, bottom: size.height - p.crop.height - p.crop.y };
}

// A seam is just two opposing crop edges on adjacent photos.
export function trim<T extends Photo>(p: T, edge: Edge, amount: number): T {
  const size = rotatedSize(p), inset = trims(p);
  const extent = edge === 'left' || edge === 'right' ? p.crop.width : p.crop.height;
  inset[edge] = clamp(Math.round(amount), 0, inset[edge] + extent - 1);
  return { ...p, crop: { x: inset.left, y: inset.top,
    width: size.width - inset.left - inset.right, height: size.height - inset.top - inset.bottom } };
}

export function forCount(settings: Settings, count: number): Settings {
  if (settings.layout !== 'layouts') return settings.columns > count ? { ...settings, columns: count } : settings;
  const choices = templates.filter(t => t.cells.length === count);
  if (!choices.length) return { ...settings, layout: 'grid', columns: 0 };
  return choices.some(t => t.id === settings.template) ? settings : { ...settings, template: choices[0].id };
}

export type Placement = {
  id: string;
  cell: CropRect;
  draw: CropRect;
  sample: CropRect; // In the decoded source, before user rotation.
  turns: number;
  radius: number;
};
export type Plan = Size & { items: Placement[] };
export const fitFor = (s: Settings) => s.layout === 'layouts' ? s.templateFit : s.fit;

export function cellAt(plan: Plan, { x, y }: { x: number; y: number }) {
  return plan.items.findIndex(({ cell: c }) => x >= c.x && x < c.x + c.width && y >= c.y && y < c.y + c.height);
}

// The target index is in the final order. The marker uses the original
// cell so the end of a justified row stays distinct from the next row's start.
export function dropTarget(plan: Plan, kind: Layout, from: number, point: { x: number; y: number }) {
  const hit = cellAt(plan, point);
  if (hit < 0 || hit === from || !plan.items[from]) return;
  const { cell } = plan.items[hit];
  if (kind === 'grid' || kind === 'layouts') return { to: hit, swap: true, marker: cell };
  const vertical = kind === 'vertical';
  const after = vertical ? point.y >= cell.y + cell.height / 2 : point.x >= cell.x + cell.width / 2;
  const to = insertionTarget(from, hit + Number(after), plan.items.length);
  if (to === from) return;
  const marker = vertical
    ? { ...cell, y: cell.y + (after ? cell.height : 0), height: 0 }
    : { ...cell, x: cell.x + (after ? cell.width : 0), width: 0 };
  return { to, swap: false, marker };
}

const px = (n: number) => Math.max(1, Math.round(n));
const offset = (space: number, align: Settings['align']) => align === 'start' ? 0 : align === 'end' ? space : Math.floor(space / 2);
const aspect = (s: Size) => s.width / s.height;

function strip(sizes: Size[], s: Settings) {
  const vertical = s.layout === 'vertical';
  const spans = sizes.map(a => vertical ? a.width : a.height);
  const target = s.sizing === 'smallest' ? Math.min(...spans) : s.sizing === 'largest' ? Math.max(...spans) : s.target;
  const widths = spans.map(n => s.sizing === 'original' ? n : s.sizing === 'limit' ? Math.min(n, target) : target);
  const span = Math.max(...widths);
  let cursor = 0;
  const cells = sizes.map((a, i) => {
    const w = widths[i], h = px((vertical ? a.height : a.width) * w / spans[i]);
    const start = offset(span - w, s.align);
    const cell = vertical ? { x: start, y: cursor, width: w, height: h } : { x: cursor, y: start, width: h, height: w };
    cursor += h + s.gap;
    return cell;
  });
  const length = cursor - s.gap;
  return { cells, width: vertical ? span : length, height: vertical ? length : span };
}

function tiled(sizes: Size[], s: Settings) {
  const template = s.layout === 'layouts' ? templates.find(t => t.id === s.template) : undefined;
  const columns = template?.columns ?? Math.min(sizes.length, s.columns || Math.ceil(Math.sqrt(sizes.length)));
  const rows = template?.rows ?? Math.ceil(sizes.length / columns);
  const [a, b] = s.ratio.split(':').map(Number);
  const ratio = s.ratio === 'custom' ? s.customWidth / s.customHeight : s.ratio === 'auto'
    ? template ? 1 : sizes.map(aspect).sort((x, y) => x - y)[Math.floor(sizes.length / 2)] : a / b;
  const natural = Math.max(...sizes.map(p => px(Math.min(p.width, p.height * ratio))));
  const width = Math.max(columns, s.width || (template ? Math.max(...sizes.map(p => p.width))
    : natural * columns + (columns - 1) * s.gap));
  const gapX = columns === 1 ? s.gap : Math.min(s.gap, Math.floor((width - columns) / (columns - 1)));
  if (template) {
    const height = Math.max(rows, px(width / ratio));
    const gap = rows === 1 ? gapX : Math.min(gapX, Math.floor((height - rows) / (rows - 1)));
    return { width, height, cells: templateCells(template, width, height, gap) };
  }
  const gap = gapX;
  const space = width - gap * (columns - 1);
  const h = px(space / columns / ratio);
  const at = (i: number) => Math.round(space * i / columns) + i * gap;
  const cells = sizes.map((_, i) => {
    const col = i % columns, row = Math.floor(i / columns);
    const count = Math.min(columns, sizes.length - row * columns);
    return { x: at(col) + offset(width + gap - at(count), s.align), y: row * (h + gap),
      width: at(col + 1) - at(col) - gap, height: h };
  });
  return { width, height: rows * (h + gap) - gap, cells };
}

function justified(sizes: Size[], s: Settings) {
  const width = s.width || Math.min(4096, px(s.rowHeight * Math.sqrt(sizes.length)));
  const ratios = sizes.map(aspect), cells: CropRect[] = [];
  let y = 0;
  while (cells.length < sizes.length) {
    const first = cells.length;
    let end = first + 1, sum = ratios[first], h = width / sum;
    while (end < ratios.length && h > s.rowHeight) {
      const space = width - (end - first) * s.gap;
      const next = space / (sum + ratios[end]);
      if (space < end - first + 1 || Math.abs(next - s.rowHeight) > h - s.rowHeight) break;
      sum += ratios[end++];
      h = next;
    }
    if (end === sizes.length) {
      h = Math.min(h, s.rowHeight);
      if (end === first + 1) h = Math.min(h, sizes[first].height);
    }
    const height = px(h), span = Math.max(end - first, Math.round(sum * h));
    let x = offset(width - span - (end - first - 1) * s.gap, s.align);
    let used = 0, weight = 0;
    for (let i = first; i < end; i++) {
      weight += ratios[i];
      // Round cumulative boundaries and reserve at least one pixel for each remaining photo.
      const edge = clamp(Math.round(span * weight / sum), used + 1, span - (end - i - 1));
      cells.push({ x, y, width: edge - used, height });
      x += edge - used + s.gap;
      used = edge;
    }
    y += height + s.gap;
  }
  return { width, height: y - s.gap, cells };
}

// Focus is the fraction of the overflow hidden on the left and top in
// rotated coordinates. Both the preview and the output sample this view.
export function coverFrame({ crop, focus }: Photo, cell: CropRect) {
  const scale = Math.max(cell.width / crop.width, cell.height / crop.height) * focus.zoom;
  const overflow = (pixels: number) => pixels > 1e-8 ? pixels : 0;
  const x = overflow(crop.width * scale - cell.width), y = overflow(crop.height * scale - cell.height);
  const width = x ? cell.width / scale : crop.width, height = y ? cell.height / scale : crop.height;
  return {
    x, y,
    view: { x: crop.x + (crop.width - width) * focus.x, y: crop.y + (crop.height - height) * focus.y, width, height },
    bounds: { x: cell.x - x * focus.x, y: cell.y - y * focus.y, width: cell.width + x, height: cell.height + y },
  };
}

// Move the source point under "from" to "to". Both are in output pixels,
// independent of device pixel ratio and preview zoom.
export function reframe(photo: Photo, cell: CropRect, zoom: number,
  from: Point = { x: cell.x + cell.width / 2, y: cell.y + cell.height / 2 }, to = from): Framing {
  const { focus } = photo;
  zoom = clamp(zoom, 1, 5);
  const old = coverFrame(photo, cell);
  const next = zoom === focus.zoom ? old : coverFrame({ ...photo, focus: { ...focus, zoom } }, cell);
  const ratio = zoom / focus.zoom;
  function position(axis: 'x' | 'y') {
    if (!next[axis]) return old[axis] ? .5 : focus[axis];
    if (ratio === 1) return clamp(focus[axis] + (from[axis] - to[axis]) / next[axis], 0, 1);
    const offset = (from[axis] - old.bounds[axis]) * ratio;
    return clamp((offset + cell[axis] - to[axis]) / next[axis], 0, 1);
  }
  return { x: position('x'), y: position('y'), zoom };
}

export function sameFocus(a: Framing, b: Framing) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.zoom - b.zoom)) < 1e-10;
}

export function place(p: Photo, cell: CropRect, fit: Settings['fit'] | 'natural', radius: number): Placement {
  const { crop, turns } = p;
  let draw = cell, view = crop;
  if (!cell.width || !cell.height) return { id: p.id, turns, cell, draw, sample: crop, radius: 0 };
  if (fit === 'cover') {
    view = coverFrame(p, cell).view;
  } else if (fit === 'contain') {
    const factor = Math.min(cell.width / crop.width, cell.height / crop.height);
    const width = px(crop.width * factor), height = px(crop.height * factor);
    draw = { x: cell.x + Math.floor((cell.width - width) / 2), y: cell.y + Math.floor((cell.height - height) / 2), width, height };
  }
  const frame = frameFor({ crop: fullCrop(p), turns, flipX: false, flipY: false });
  return { id: p.id, turns, cell, draw, sample: mapRect(view, frame.sourcePoint),
    radius: Math.min(radius, draw.width / 2, draw.height / 2) };
}

export function layout(photos: readonly Photo[], settings: Settings): Plan {
  if (!photos.length) return { width: 0, height: 0, items: [] };
  const s = forCount(settings, photos.length);
  const sizes = photos.map(p => p.crop);
  const tiles = s.layout === 'grid' || s.layout === 'layouts';
  const result = tiles ? tiled(sizes, s) : s.layout === 'justified' ? justified(sizes, s) : strip(sizes, s);
  const scale = (n: number) => Math.round(n * s.scale / 100);
  const width = Math.max(1, scale(result.width + 2 * s.padding));
  const height = Math.max(1, scale(result.height + 2 * s.padding));
  const items = result.cells.map((c, i) => {
    const x = scale(c.x + s.padding), y = scale(c.y + s.padding);
    const cell = { x, y, width: scale(c.x + s.padding + c.width) - x, height: scale(c.y + s.padding + c.height) - y };
    return place(photos[i], cell, tiles ? fitFor(s) : 'natural', scale(s.radius));
  });
  return { width, height, items };
}
