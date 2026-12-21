import { clamp, fitScale, type PreviewPoint as Point } from './preview-geometry';
import { ImageFailure } from './types';

export type Size = Readonly<{ width: number; height: number }>;
// Physical selections use oriented integer pixels. Computed samples can be fractional.
export type CropRect = Size & Readonly<{ x: number; y: number }>;
export type Framing = Point & { zoom: number };
export type Fit = 'fit' | 'fill' | 'stretch';
export type PlacementOptions = {
  fit: Fit;
  padding: number;
  noUpscale: boolean;
  focus: Framing;
};
export const centered: Framing = { x: .5, y: .5, zoom: 1 };

// Focus is the fraction of the overflow hidden on the left and top in
// rotated coordinates. Both the preview and the output sample this view.
export function coverFrame({ crop, focus }: {crop: CropRect; focus: Framing}, cell: CropRect) {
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
export function reframe(photo: {crop: CropRect; focus: Framing}, cell: CropRect, zoom: number,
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

export type ScaleRule = 'width' | 'height' | 'longest' | 'shortest' | 'percent';
export function proportionalSize(source: Size, rule: ScaleRule, value: number, noUpscale: boolean): Size {
  const { width, height } = source;
  const divisor = { width, height, longest: Math.max(width, height), shortest: Math.min(width, height), percent: 100 }[rule];
  const scale = Math.min(noUpscale ? 1 : Infinity, value / divisor);
  if (![width, height, value, scale].every(n => Number.isFinite(n) && n > 0)) throw new ImageFailure('dimensions');
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

// Resolve the rotated bounding box before fitting (also works for arbitrary avatar angles).
export function rotatedSize(source: Size, angle: number): Size {
  const theta = angle * Math.PI / 180;
  const c = Math.abs(Math.cos(theta)), s = Math.abs(Math.sin(theta));
  return { width: source.width * c + source.height * s, height: source.width * s + source.height * c };
}

export function containRect(source: Size, cell: CropRect, focus = centered, noUpscale = false): CropRect {
  const scale = Math.min(noUpscale ? 1 : Infinity, fitScale(source, cell)) * Math.min(1, focus.zoom);
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  // Leave the odd pixel at the right/bottom when centered.
  return { width, height, x: cell.x + Math.floor((cell.width - width) * focus.x),
    y: cell.y + Math.floor((cell.height - height) * focus.y) };
}

/** Fit positions on free space. Fill stores a point in the effective source,
 * independent of the current aspect. Only the sampled view is constrained. */
export function placement(crop: CropRect, canvas: Size, options: PlacementOptions) {
  const { fit, padding, focus, noUpscale } = options;
  const cell = { x: padding, y: padding, width: canvas.width - 2 * padding, height: canvas.height - 2 * padding };
  if (![crop.width, crop.height, canvas.width, canvas.height, cell.width, cell.height].every(n => Number.isSafeInteger(n) && n > 0) ||
      ![padding, crop.x, crop.y].every(n => Number.isSafeInteger(n) && n >= 0) ||
      ![focus.x, focus.y].every(n => n >= 0 && n <= 1) || !(focus.zoom > 0 && focus.zoom <= 5))
    throw new ImageFailure('dimensions');
  let source = crop, destination = cell, bounds = cell;
  if (fit === 'fill') {
    const zoom = Math.max(1, focus.zoom);
    const { view } = coverFrame({crop, focus: { ...centered, zoom }}, cell);
    const position = (span: number, visible: number, point: number) =>
      span === visible ? .5 : clamp((span * point - visible / 2) / (span - visible), 0, 1);
    const result = coverFrame({ crop, focus: { zoom, x: position(crop.width, view.width, focus.x),
      y: position(crop.height, view.height, focus.y) } }, cell);
    source = result.view;
    bounds = result.bounds;
  } else if (fit === 'fit') {
    bounds = destination = containRect(crop, cell, focus, noUpscale);
  } else if (fit !== 'stretch') throw new ImageFailure('dimensions');
  return { canvas, cell, source, destination, bounds,
    range: { x: Math.abs(bounds.width - cell.width), y: Math.abs(bounds.height - cell.height) } };
}

// Gesture points are in output pixels. The supplied options are the gesture-start snapshot.
export function moveFrame(crop: CropRect, canvas: Size, options: PlacementOptions,
  zoom: number, from: Point = { x: canvas.width / 2, y: canvas.height / 2 }, to = from): Framing {
  const { focus, fit } = options;
  if (fit === 'stretch') return focus;
  zoom = fit === 'fill' ? clamp(zoom, 1, 5) : clamp(zoom, .1, 1);
  const old = placement(crop, canvas, options).bounds;
  const { bounds, cell, range } = placement(crop, canvas, { ...options, focus: { ...focus, zoom } });
  function position(axis: 'x' | 'y', span: 'width' | 'height') {
    if (!range[axis] || (from[axis] === to[axis] && bounds[span] === old[span])) return focus[axis];
    const start = to[axis] - (from[axis] - old[axis]) * bounds[span] / old[span] - cell[axis];
    return fit === 'fill'
      ? (cell[span] / 2 + clamp(-start, 0, range[axis])) / bounds[span]
      : clamp(start / range[axis], 0, 1);
  }
  return { x: position('x', 'width'), y: position('y', 'height'), zoom };
}
