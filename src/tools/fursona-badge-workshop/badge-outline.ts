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

export function contourMinimumLength({ holeClearance }: Pick<BadgeContour, 'holeClearance'>) {
  return Math.max(30, Math.ceil(3.5 / holeClearance));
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
  return { shape: 'rectangle', width, height, orientation,
    cornerRadius: Math.min(cornerRadius, width / 2, height / 2), hole: { ...hole, x: 0 } };
}

export function faceRect(rect: OutlineRect, { width, height }: Pick<BadgeSurface, 'width' | 'height'>, side: BadgeSide) {
  return { x: (side === 'front' ? rect.x : 1 - rect.x - rect.width) * width, y: rect.y * height,
    width: rect.width * width, height: rect.height * height };
}

export function faceOutline({ outline, width, height }: BadgeSurface, side: BadgeSide) {
  return outline?.map(([x, y]) => [(side === 'front' ? x : 1 - x) * width, y * height] as const);
}

export function faceHole({ width, hole }: BadgeSurface, side: BadgeSide) {
  return { x: width / 2 + (side === 'front' ? hole.x : -hole.x), y: hole.topInset, radius: hole.radius };
}

export function faceCutout(surface: BadgeSurface, side: BadgeSide) {
  const { width, height, cornerRadius } = surface;
  const outline = faceOutline(surface, side);
  const path = new Path2D();
  if (outline) {
    outline.forEach(([x, y], index) => {
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    path.closePath();
  } else path.roundRect(0, 0, width, height, cornerRadius);
  const hole = faceHole(surface, side);
  path.moveTo(hole.x + hole.radius, hole.y);
  path.arc(hole.x, hole.y, hole.radius, 0, Math.PI * 2);
  return path;
}

export function faceCutoutCss(surface: BadgeSurface, side: BadgeSide) {
  if (!surface.outline) return undefined;
  return `polygon(${surface.outline.map(([x, y]) => `${(side === 'front' ? x : 1 - x) * 100}% ${y * 100}%`).join(',')})`;
}
