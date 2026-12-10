import type { BadgeContour, BadgePhysical, BadgeShape, BadgeSide, OutlinePoint, OutlineRect } from './badge-document';

export type BadgeOutlineInput = Pick<BadgePhysical,
  'width' | 'height' | 'orientation' | 'shape' | 'cornerRadius' | 'hole' | 'contour' | 'contourLength'>;
export type BadgeSurface = {
  shape: BadgeShape;
  width: number;
  height: number;
  orientation: BadgePhysical['orientation'];
  cornerRadius: number;
  hole: { radius: number; topInset: number; x: number };
  outline?: readonly OutlinePoint[];
  contour?: BadgeContour;
};

const crest: OutlinePoint[] = [[0.03, 0], [0.97, 0]];
function crestCurve(a: OutlinePoint, b: OutlinePoint, c: OutlinePoint, d: OutlinePoint) {
  for (let step = 1; step <= 14; step++) {
    const t = step / 14;
    const v = 1 - t;
    const at = (axis: 0 | 1) => v ** 3 * a[axis] + 3 * v * v * t * b[axis] + 3 * v * t * t * c[axis] + t ** 3 * d[axis];
    crest.push([at(0), at(1)]);
  }
}
crestCurve([0.97, 0], [1.01, 0.18], [1.01, 0.39], [0.97, 0.55]);
crestCurve([0.97, 0.55], [0.90, 0.79], [0.68, 0.93], [0.5, 1]);
crestCurve([0.5, 1], [0.32, 0.93], [0.10, 0.79], [0.03, 0.55]);
crestCurve([0.03, 0.55], [-0.01, 0.39], [-0.01, 0.18], [0.03, 0]);
crest.pop();
const crestEdge = Math.min(...crest.map(point => point[0]));
const crestOutline = crest.map(([x, y]) => [(x - crestEdge) / (1 - 2 * crestEdge), y] as const);

export function contourMinimumLength(contour: BadgeContour) {
  return Math.max(30, Math.ceil(3.5 / contour.holeClearance));
}

export function badgeSurface(input: BadgeOutlineInput): BadgeSurface {
  const { width, height, orientation, cornerRadius, hole, contour } = input;
  if (input.shape === 'silhouette' && contour) {
    const longest = input.contourLength ?? Math.max(width, height);
    const w = longest * Math.min(1, contour.aspect);
    const h = longest * Math.min(1, 1 / contour.aspect);
    return {
      shape: 'silhouette', width: w, height: h, orientation: w > h ? 'landscape' : 'portrait', cornerRadius: 0,
      outline: contour.points, contour, hole: { x: (contour.hole[0] - 0.5) * w, topInset: contour.hole[1] * h,
        radius: Math.min(2.6, contour.holeClearance * longest - 1.5) },
    };
  }
  const isCrest = input.shape === 'crest';
  return { shape: isCrest ? 'crest' : 'rectangle', width, height, orientation,
    cornerRadius: isCrest ? 0 : Math.min(cornerRadius, width / 2, height / 2),
    hole: { ...hole, x: 0 }, outline: isCrest ? crestOutline : undefined };
}

export function faceRect(rect: OutlineRect, { width, height }: Pick<BadgeSurface, 'width' | 'height'>, side: BadgeSide) {
  return { x: (side === 'front' ? rect.x : 1 - rect.x - rect.width) * width, y: rect.y * height,
    width: rect.width * width, height: rect.height * height };
}

export function faceCutout(surface: BadgeSurface, side: BadgeSide) {
  const { outline, width, height, cornerRadius, hole } = surface;
  const path = new Path2D();
  if (outline) {
    outline.forEach(([x, y], index) => {
      const column = (side === 'front' ? x : 1 - x) * width;
      if (index === 0) path.moveTo(column, y * height);
      else path.lineTo(column, y * height);
    });
    path.closePath();
  } else path.roundRect(0, 0, width, height, cornerRadius);
  const holeX = width / 2 + (side === 'front' ? hole.x : -hole.x);
  path.moveTo(holeX + hole.radius, hole.topInset);
  path.arc(holeX, hole.topInset, hole.radius, 0, Math.PI * 2);
  return path;
}

export function faceCutoutCss(surface: BadgeSurface, side: BadgeSide) {
  if (!surface.outline) return undefined;
  return `polygon(${surface.outline.map(([x, y]) => `${(side === 'front' ? x : 1 - x) * 100}% ${y * 100}%`).join(',')})`;
}
