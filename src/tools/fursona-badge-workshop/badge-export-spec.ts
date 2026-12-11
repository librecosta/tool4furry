import type { ArtworkSize } from './artwork';
import { badgeQrFields, faceImageReference, type BadgeDocument, type BadgeSide, type Lanyard, type LanyardSide } from './badge-document';
import { faceDefinition } from './badge-template-layout';

export const exportCategories = ['badge', 'lanyard', 'product'] as const;
export const artworkPpi = 300;
const productLongEdge = 2400;

export type ExportCategory = typeof exportCategories[number];
export type ArtworkCategory = Exclude<ExportCategory, 'product'>;
export type ArtworkSide = BadgeSide | LanyardSide;

export function artPixels({ width, height }: ArtworkSize): ArtworkSize {
  return { width: Math.round(width * artworkPpi / 25.4), height: Math.round(height * artworkPpi / 25.4) };
}

export function productPixels({ width, height }: ArtworkSize): ArtworkSize {
  const scale = productLongEdge / Math.max(width, height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function effectiveLanyardPrint(lanyard: Lanyard, side: LanyardSide) {
  return lanyard[lanyard.reuseOuter ? 'outer' : side];
}

export function lanyardSize(lanyard: Lanyard): ArtworkSize {
  return { width: lanyard.length, height: lanyard.width };
}

export function exportImageReferences(design: BadgeDocument, side: ArtworkSide) {
  if (side === 'outer' || side === 'inner') {
    const print = effectiveLanyardPrint(design.lanyard, side);
    return print.mode === 'pattern' ? [print.image] : [];
  }
  const face = design[side];
  const hasContour = design.physical.shape === 'silhouette' && !!design.physical.contour;
  const { fields, backgroundImage } = faceDefinition(face, hasContour, side);
  return [fields.includes('image') ? faceImageReference(face) : undefined, fields.includes('logo') ? face.logo : undefined,
    backgroundImage ? face.backgroundImage : undefined, ...badgeQrFields.flatMap(field => {
      const setting = face.qrAppearance?.[field];
      return fields.includes(field) && face.content[field]?.trim() && setting?.style === 'c2' && setting.image ? [setting.image] : [];
    })];
}
