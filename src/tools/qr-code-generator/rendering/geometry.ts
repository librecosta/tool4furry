import type { HexColor } from './paint';

export type ModuleRect = Readonly<{ row: number; col: number; width: number; height: number }>;
export type Point = readonly [x: number, y: number];
type Rect = Readonly<{ x: number; y: number; width: number; height: number }>;
export type Corners = readonly [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number];
export type Primitive =
  | Readonly<{ kind: 'rect' | 'rounded'; box: Rect; radius: number }>
  | Readonly<{ kind: 'circle'; x: number; y: number; radius: number }>
  | Readonly<{ kind: 'polygon'; points: readonly Point[] }>
  | Readonly<{ kind: 'connected'; box: Rect; corners: Corners }>
  | Readonly<{ kind: 'line'; from: Point; to: Point; width: number }>;
export type BodyMark = Readonly<{ shape: Primitive; color?: HexColor; opacity?: number }>;
export type ModulePrimitive = Readonly<{ row: number; col: number; shape: Primitive }>;

export function* rowRects(size: number, includes: (row: number, col: number) => boolean): Generator<ModuleRect> {
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size;) {
      if (!includes(row, col)) {
        col++;
        continue;
      }
      const start = col++;
      while (col < size && includes(row, col)) col++;
      yield { row, col: start, width: col - start, height: 1 };
    }
  }
}

export function primitiveBounds(shape: Primitive): Rect {
  if (shape.kind === 'circle') {
    return { x: shape.x - shape.radius, y: shape.y - shape.radius, width: 2 * shape.radius, height: 2 * shape.radius };
  }
  if (shape.kind === 'polygon') {
    const xs = shape.points.map(([x]) => x);
    const ys = shape.points.map(([, y]) => y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
  }
  if (shape.kind === 'line') {
    const [x1, y1] = shape.from;
    const [x2, y2] = shape.to;
    return { x: Math.min(x1, x2) - shape.width / 2, y: Math.min(y1, y2) - shape.width / 2,
      width: Math.abs(x1 - x2) + shape.width, height: Math.abs(y1 - y2) + shape.width };
  }
  return shape.box;
}

export function coversModuleCenter({ row, col, shape }: ModulePrimitive, bounds: Rect) {
  const x = col + 0.5;
  const y = row + 0.5;
  if (x <= bounds.x || y <= bounds.y || x >= bounds.x + bounds.width || y >= bounds.y + bounds.height) return false;
  if (shape.kind === 'circle') return Math.hypot(x - shape.x, y - shape.y) < shape.radius;
  if (shape.kind === 'polygon') {
    const area = shape.points.map(([ax, ay], i) => {
      const [bx, by] = shape.points[(i + 1) % shape.points.length];
      return (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    });
    return area.length === 6 && (area.every(value => value > 0) || area.every(value => value < 0));
  }
  if (shape.kind === 'line') return false;
  if (shape.kind === 'connected') {
    const left = x - bounds.x;
    const top = y - bounds.y;
    const right = bounds.width - left;
    const bottom = bounds.height - top;
    const cornerDistances = [left + top, right + top, right + bottom, left + bottom];
    // Each quadratic corner is inside its corner triangle, even where two
    // adjacent radii overlap. Replacing the original corner cannot cross the center.
    return shape.corners.every((radius, index) => Number.isFinite(radius) && radius >= 0 &&
      radius <= Math.min(bounds.width, bounds.height) && radius < cornerDistances[index]);
  }
  const { radius } = shape;
  if (!Number.isFinite(radius) || radius < 0 || radius * 2 > Math.min(bounds.width, bounds.height)) return false;
  const epsilon = 1e-9;
  return (x >= bounds.x + radius - epsilon && x <= bounds.x + bounds.width - radius + epsilon) ||
    (y >= bounds.y + radius - epsilon && y <= bounds.y + bounds.height - radius + epsilon);
}
