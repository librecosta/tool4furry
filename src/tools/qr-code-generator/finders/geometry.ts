import type { Point, Primitive } from '../rendering/geometry';
import { primitiveBounds } from '../rendering/geometry';

export const finderSide = 7;
const middle = finderSide / 2;

export type FinderMark = Readonly<{
  shape: Primitive;
  fill: 'ink' | 'paper' | 'none';
  stroke?: Readonly<{ width: number; dash?: readonly [number, number] }>;
  opacity?: number;
  clipToFinder?: true;
}>;

export const rect = (x: number, y: number, width: number, height: number, radius = 0): Primitive => ({
  kind: radius ? 'rounded' : 'rect', box: { x, y, width, height }, radius: Math.min(radius, width / 2, height / 2),
});

export const centerSquare = (width: number, radius = 0) => rect(middle - width / 2, middle - width / 2, width, width, radius);
export const circle = (radius: number, x = middle, y = middle): Primitive => ({ kind: 'circle', x, y, radius });
export const polygon = (points: readonly Point[]): Primitive => ({ kind: 'polygon', points });
export const ink = (shape: Primitive): FinderMark => ({ shape, fill: 'ink' });
export const paper = (shape: Primitive): FinderMark => ({ shape, fill: 'paper' });
export const stroke = (shape: Primitive, width: number, opacity = 1, dash?: readonly [number, number]): FinderMark =>
  ({ shape, fill: 'none', stroke: { width, dash }, opacity });

export function octagon(size: number, cut: number): Primitive {
  if (cut === 0) return centerSquare(size);
  const x = (finderSide - size) / 2;
  const end = x + size;
  return polygon([
    [x + cut, x], [end - cut, x], [end, x + cut], [end, end - cut],
    [end - cut, end], [x + cut, end], [x, end - cut], [x, x + cut],
  ]);
}

export function frame(ring: number, core: Primitive, outerRadius = 0): FinderMark[] {
  return [
    ink(centerSquare(finderSide, outerRadius)),
    paper(centerSquare(finderSide - 2 * ring, Math.max(0, outerRadius - ring))),
    ink(core),
  ];
}

export function brokenFrame(length: number, radius: number, underlay: number): FinderMark[] {
  const start = middle - length / 2;
  return [
    ...(underlay > 0 ? [stroke(rect(0.5, 0.5, 6, 6, radius), 1, underlay)] : []),
    ink(rect(start, 0, length, 1, radius)), ink(rect(start, 6, length, 1, radius)),
    ink(rect(0, start, 1, length, radius)), ink(rect(6, start, 1, length, radius)),
  ];
}

export function satellites(orbit: number, radius: number): FinderMark[] {
  return [ink(circle(radius, middle - orbit, middle)), ink(circle(radius, middle + orbit, middle)),
    ink(circle(radius, middle, middle - orbit)), ink(circle(radius, middle, middle + orbit))];
}

/** Includes the full centered stroke envelope, including the outer edge of every dash. */
export function isBoundedFinderMark({ shape, stroke: pen, opacity, clipToFinder }: FinderMark) {
  const { x, y, width, height } = primitiveBounds(shape);
  const half = (pen?.width ?? 0) / 2;
  const epsilon = 1e-9;
  // Planet keeps its original one-module ink envelope. The containing 7×7
  // SVG viewport clips up to 0.2 modules at the edge of large outer orbits.
  const extra = clipToFinder && shape.kind === 'circle' && shape.x === middle && shape.y === middle &&
    half === 0.5 && !pen?.dash ? 0.2 : 0;
  return [x, y, width, height, half, opacity ?? 1].every(Number.isFinite) &&
    width > 0 && height > 0 && half >= 0 && (!pen || ((shape.kind === 'circle' || shape.kind === 'rect' || shape.kind === 'rounded') && half > 0)) &&
    (!pen?.dash || pen.dash.every(length => Number.isFinite(length) && length > 0 && length <= finderSide)) &&
    (opacity === undefined || (opacity > 0 && opacity <= 1)) &&
    x - half >= -extra - epsilon && y - half >= -extra - epsilon &&
    x + width + half <= finderSide + extra + epsilon && y + height + half <= finderSide + extra + epsilon;
}
