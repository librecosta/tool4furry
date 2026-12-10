import type { NativeImageFormat } from '../image/types';
import type { ArtworkSize } from './artwork';
import { badgeQrFields, faceBackgroundReference, faceImageReference, type BadgeDocument, type BadgeSide, type Lanyard,
  type LanyardSide, type Orientation } from './badge-document';
import { faceDefinition } from './badge-template-layout';

export const exportCategories = ['badge', 'lanyard', 'pdf', 'product'] as const;
export const artworkDensities = [150, 300, 600] as const;
export const productResolutions = [1600, 2400] as const;
export const paperSizes = {
  a4: { width: 210, height: 297 },
  letter: { width: 215.9, height: 279.4 },
} as const;

export type ExportCategory = typeof exportCategories[number];
type Density = typeof artworkDensities[number];
type FaceSelection = BadgeSide | 'both';
type LanyardSelection = LanyardSide | 'both';
export type LanyardOutput = 'unit' | 'strip';
export type Paper = keyof typeof paperSizes;
type PageFlip = 'long' | 'short';
export type PrintOptions = {
  paper: Paper; orientation: Orientation; side: FaceSelection; copies: number; flip: PageFlip; guides: boolean;
};
type ImageOptions = { ppi: Density; format: NativeImageFormat; quality: number };
export type BadgeExport =
  | (ImageOptions & { kind: 'badge'; side: FaceSelection })
  | (ImageOptions & { kind: 'lanyard'; side: LanyardSelection; output: LanyardOutput })
  | (PrintOptions & { kind: 'pdf'; ppi: Density })
  | { kind: 'product'; resolution: typeof productResolutions[number] };

export const maxPrintCopies = 500;

export function artPixels({ width, height }: ArtworkSize, ppi: number): ArtworkSize {
  return { width: Math.round(width * ppi / 25.4), height: Math.round(height * ppi / 25.4) };
}

export function productPixels({ width, height }: ArtworkSize, longEdge: number): ArtworkSize {
  const scale = longEdge / Math.max(width, height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function badgeSides(side: FaceSelection): BadgeSide[] {
  return side === 'both' ? ['front', 'back'] : [side];
}

export function lanyardSides(side: LanyardSelection): LanyardSide[] {
  return side === 'both' ? ['outer', 'inner'] : [side];
}

export function effectiveLanyardPrint(lanyard: Lanyard, side: LanyardSide) {
  return lanyard[lanyard.reuseOuter ? 'outer' : side];
}

export function lanyardSize(lanyard: Lanyard, side: LanyardSide, output: LanyardOutput): ArtworkSize {
  return { width: output === 'strip' ? lanyard.length : effectiveLanyardPrint(lanyard, side).period, height: lanyard.width };
}

export function exportImageReferences(design: BadgeDocument, options: Exclude<BadgeExport, { kind: 'product' }>) {
  if (options.kind === 'lanyard') return lanyardSides(options.side).map(side => {
    const print = effectiveLanyardPrint(design.lanyard, side);
    return print.mode === 'pattern' ? print.image : undefined;
  });
  const hasContour = design.physical.shape === 'silhouette' && !!design.physical.contour;
  return badgeSides(options.side).flatMap(side => {
    const face = design[side];
    const { fields, backgroundImage } = faceDefinition(face, hasContour, side);
    return [fields.includes('image') ? faceImageReference(face) : undefined, fields.includes('logo') ? face.logo : undefined,
      backgroundImage ? faceBackgroundReference(face, hasContour) : undefined, ...badgeQrFields.flatMap(field => {
        const setting = face.qrAppearance?.[field];
        return fields.includes(field) && face.content[field]?.trim() && setting?.style === 'c2' && setting.image ? [setting.image] : [];
      })];
  });
}

export type PrintSlot = { x: number; y: number; rotated: boolean };
const margin = 10;
const gap = 6;

export function badgePrintLayout(badge: ArtworkSize, { paper, orientation }: PrintOptions) {
  const standard = paperSizes[paper];
  const page = orientation === 'portrait' ? standard : { width: standard.height, height: standard.width };
  const count = (available: number, item: number) => Math.max(0, Math.floor((available - 2 * margin + gap + 1e-8) / (item + gap)));
  const columns = count(page.width, badge.width);
  const rows = count(page.height, badge.height);
  const x = (page.width - columns * badge.width - (columns - 1) * gap) / 2;
  const y = (page.height - rows * badge.height - (rows - 1) * gap) / 2;
  const slots: PrintSlot[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      slots.push({ x: x + column * (badge.width + gap), y: y + row * (badge.height + gap), rotated: false });
    }
  }
  return { page, slots };
}

export function duplexBackSlot(slot: PrintSlot, badge: ArtworkSize, page: ArtworkSize, flip: PageFlip): PrintSlot {
  // The independently readable back artwork already has a horizontally reflected contour.
  // Turning it end-for-end converts that contour to a vertical reflection.
  const flipX = (page.width < page.height) === (flip === 'long');
  return flipX ? { x: page.width - slot.x - badge.width, y: slot.y, rotated: false }
    : { x: slot.x, y: page.height - slot.y - badge.height, rotated: true };
}
