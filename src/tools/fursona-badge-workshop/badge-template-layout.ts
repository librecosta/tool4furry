import type { PlainMessageKey } from '../../i18n/runtime';
import type { BadgeColorFieldName, BadgeFace, BadgeQrField, BadgeSide, BadgeTemplate, FaceTextField } from './badge-document';
import { faceRect, type BadgeSurface } from './badge-outline';

export type Rect = Readonly<{ x: number; y: number; width: number; height: number }>;
type Field = FaceTextField | BadgeQrField | 'image' | 'logo';
type Alignment = 'left' | 'center';
type Mark = { box: Rect; color: 'accent' | 'decoration'; kind: 'fill' | 'frame' | 'rule'; opacity?: number };
export type TextSlot = { field: FaceTextField; box: Rect; size: number; align: Alignment; lines: number };
type Layout = {
  artwork?: true;
  image?: Rect;
  logo?: Rect;
  text?: readonly TextSlot[];
  codes?: Partial<Record<BadgeQrField, Rect>>;
  marks?: readonly Mark[];
};

type LayoutInput = { safe: Rect; page: Rect; wide: boolean; hasImage: boolean };
export type FaceDefinition = {
  fields: readonly Field[];
  colors: readonly BadgeColorFieldName[];
  backgroundImage?: true;
  imageKind?: 'avatar';
};
type TemplateDefinition = FaceDefinition & {
  label: PlainMessageKey;
  recommended: BadgeSide;
  layout: (input: LayoutInput) => Layout;
};

function region(area: Rect, x: number, y: number, width: number, height: number): Rect {
  return { x: area.x + x * area.width, y: area.y + y * area.height, width: width * area.width, height: height * area.height };
}

function square(area: Rect): Rect {
  const size = Math.min(area.width, area.height);
  return { x: area.x + (area.width - size) / 2, y: area.y + (area.height - size) / 2, width: size, height: size };
}

function type(field: FaceTextField, box: Rect, size: number, align: Alignment = 'left', lines = 1): TextSlot {
  return { field, box, size, align, lines };
}

function line(box: Rect): Mark { return { box, color: 'decoration', kind: 'rule' }; }

function minimal({ safe, page, wide }: LayoutInput): Layout {
  const copy = wide ? region(safe, 0.62, 0, 0.37, 1) : region(page, 0.085, 0.775, 0.83, 0.185);
  return {
    image: wide ? region(page, 0, 0, 0.57, 1) : region(page, 0, 0, 1, 0.75),
    text: [
      type('name', region(copy, 0, wide ? 0.26 : 0, 1, wide ? 0.31 : 0.58), 0.18, 'center'),
      type('subtitle', region(copy, 0, wide ? 0.59 : 0.62, 1, wide ? 0.14 : 0.32), 0.057, 'center'),
    ],
  };
}

function portrait({ safe, wide }: LayoutInput): Layout {
  const frame = wide ? region(safe, 0.035, 0.065, 0.455, 0.86) : region(safe, 0.13, 0.025, 0.74, 0.60);
  const copy = wide ? region(safe, 0.55, 0.13, 0.41, 0.74) : region(safe, 0.12, 0.655, 0.76, 0.30);
  const align = wide ? 'left' : 'center';
  return {
    image: region(frame, 0.045, 0.045, 0.91, 0.91),
    marks: [
      { box: frame, color: 'accent', kind: 'fill', opacity: 0.54 },
      { box: frame, color: 'decoration', kind: 'frame' },
      { box: region(frame, 0.035, 0.035, 0.93, 0.93), color: 'decoration', kind: 'frame', opacity: 0.52 },
      line(region(copy, wide ? 0 : 0.32, 0.41, 0.36, 0)),
    ],
    text: [
      type('name', region(copy, 0, 0, 1, 0.37), 0.145, align),
      type('species', region(copy, 0, 0.46, 1, 0.16), 0.055, align),
      type('description', region(copy, 0, 0.66, 1, 0.34), 0.048, align, 3),
    ],
  };
}

function identity({ safe, wide }: LayoutInput): Layout {
  const profile = wide ? region(safe, 0.025, 0.05, 0.39, 0.87) : region(safe, 0.025, 0.025, 0.41, 0.43);
  const avatar = square(profile);
  const head = wide ? region(safe, 0.48, 0.08, 0.47, 0.38) : region(safe, 0.49, 0.035, 0.47, 0.40);
  const bio = wide ? region(safe, 0.48, 0.59, 0.465, 0.33) : region(safe, 0.08, 0.59, 0.84, 0.29);
  return {
    image: region(avatar, 0.045, 0.045, 0.91, 0.91),
    marks: [
      { box: avatar, kind: 'fill', color: 'accent' },
      { box: region(bio, 0, -0.21, 1, 0), kind: 'rule', color: 'decoration' },
    ],
    text: [
      type('name', region(head, 0, 0.14, 1, 0.48), 0.135),
      type('species', region(head, 0, 0.67, 1, 0.20), 0.056),
      type('description', bio, 0.071, 'left', 4),
    ],
  };
}

function nameplate({ safe, wide, hasImage }: LayoutInput): Layout {
  const band = wide ? region(safe, 0.015, 0.18, 0.97, 0.66) : region(safe, 0.03, 0.36, 0.94, 0.39);
  const copy = wide && hasImage ? region(band, 0.055, 0.03, 0.65, 0.94) : region(band, 0.065, 0.03, 0.87, 0.94);
  return {
    image: square(wide ? region(band, 0.75, 0.13, 0.22, 0.74) : region(safe, 0.33, 0.035, 0.34, 0.265)),
    marks: [
      { box: band, kind: 'fill', color: 'accent' },
      { box: region(band, 0.045, 0.095, 0.91, 0), kind: 'rule', color: 'decoration', opacity: 0.7 },
      { box: region(band, 0.045, 0.905, 0.91, 0), kind: 'rule', color: 'decoration', opacity: 0.7 },
    ],
    text: [
      type('name', region(copy, 0, 0.18, 1, 0.50), wide ? 0.32 : 0.26, 'center'),
      type('shortLabel', region(copy, 0, 0.68, 1, 0.15), 0.062, 'center'),
    ],
  };
}

function singleQr({ safe, wide }: LayoutInput): Layout {
  const qr = square(wide ? region(safe, 0.50, 0.11, 0.46, 0.78) : region(safe, 0.12, 0.21, 0.76, 0.61));
  const copy = wide ? region(safe, 0.06, 0.12, 0.39, 0.76) : safe;
  return {
    codes: { qr1: qr },
    marks: [line(wide ? region(copy, 0, 0.68, 0.36, 0) : region(safe, 0.34, 0.865, 0.32, 0))],
    text: [
      type('qrNote', region(copy, wide ? 0 : 0.10, wide ? 0.17 : 0.03, wide ? 1 : 0.80, wide ? 0.44 : 0.16),
        0.073, wide ? 'left' : 'center', 3),
      type('cardNumber', region(copy, wide ? 0 : 0.12, wide ? 0.75 : 0.90, wide ? 1 : 0.76, 0.10),
        0.045, wide ? 'left' : 'center'),
    ],
  };
}

function dualQr({ safe, wide }: LayoutInput): Layout {
  const first = wide ? region(safe, 0.12, 0.085, 0.34, 0.83) : region(safe, 0.18, 0.065, 0.64, 0.40);
  const second = wide ? region(safe, 0.54, 0.085, 0.34, 0.83) : region(safe, 0.18, 0.555, 0.64, 0.40);
  return {
    logo: square(wide ? region(safe, 0, 0.015, 0.09, 0.15) : region(safe, 0, 0.015, 0.16, 0.13)),
    codes: {
      qr1: square(region(first, 0.02, 0.20, 0.96, 0.80)),
      qr2: square(region(second, 0.02, 0.20, 0.96, 0.80)),
    },
    marks: [line(wide ? region(safe, 0.50, 0.22, 0, 0.61) : region(safe, 0.16, 0.51, 0.68, 0))],
    text: [
      type('qr1Title', region(first, 0, 0.02, 1, 0.15), 0.061, 'center'),
      type('qr2Title', region(second, 0, 0.02, 1, 0.15), 0.061, 'center'),
    ],
  };
}

function contact({ safe, wide }: LayoutInput): Layout {
  const copy = wide ? region(safe, 0.065, 0.13, 0.47, 0.76) : region(safe, 0.10, 0.03, 0.80, 0.40);
  const qr = square(wide ? region(safe, 0.59, 0.16, 0.36, 0.68) : region(safe, 0.16, 0.48, 0.68, 0.41));
  const align = wide ? 'left' : 'center';
  return {
    codes: { qr1: qr },
    marks: [
      { box: region(copy, -0.055, 0.40, 1.11, 0.43), kind: 'fill', color: 'accent', opacity: 0.62 },
      line(region(copy, 0, 0.64, 1, 0)),
    ],
    text: [
      type('description', region(copy, 0, 0, 1, 0.35), 0.068, align, 3),
      type('social1', region(copy, 0, 0.47, 1, 0.13), 0.056, align),
      type('social2', region(copy, 0, 0.68, 1, 0.13), 0.056, align),
      type('cardNumber', wide ? region(copy, 0, 0.87, 1, 0.13) : region(safe, 0.12, 0.915, 0.76, 0.075), 0.043, align),
    ],
  };
}

const simpleColors = ['background', 'textColor'] as const;
const ruledColors = ['background', 'decoration', 'textColor'] as const;
const styledColors = ['background', 'decoration', 'accent', 'textColor'] as const;

export const templateDefinitions = {
  minimal: { label: 'fursona-badge-workshop.templateMinimal', recommended: 'front',
    fields: ['image', 'name', 'subtitle'], colors: simpleColors, backgroundImage: true, layout: minimal },
  portrait: { label: 'fursona-badge-workshop.templatePortrait', recommended: 'front',
    fields: ['image', 'name', 'species', 'description'], colors: styledColors, backgroundImage: true, layout: portrait },
  identity: { label: 'fursona-badge-workshop.templateIdentity', recommended: 'front',
    fields: ['image', 'name', 'species', 'description'], colors: styledColors, backgroundImage: true, imageKind: 'avatar', layout: identity },
  nameplate: { label: 'fursona-badge-workshop.templateNameplate', recommended: 'front',
    fields: ['name', 'image', 'shortLabel'], colors: styledColors, backgroundImage: true, imageKind: 'avatar', layout: nameplate },
  'single-qr': { label: 'fursona-badge-workshop.templateSingleQr', recommended: 'back',
    fields: ['qr1', 'qrNote', 'cardNumber'], colors: ruledColors, layout: singleQr },
  'dual-qr': { label: 'fursona-badge-workshop.templateDualQr', recommended: 'back',
    fields: ['qr1Title', 'qr1', 'qr2Title', 'qr2', 'logo'], colors: ruledColors, layout: dualQr },
  contact: { label: 'fursona-badge-workshop.templateContact', recommended: 'back',
    fields: ['qr1', 'description', 'social1', 'social2', 'cardNumber'], colors: styledColors, layout: contact },
} as const satisfies Record<BadgeTemplate, TemplateDefinition>;

const contourDefinition: FaceDefinition = {
  fields: ['image', 'name', 'species', 'description', 'qr1'], colors: simpleColors, backgroundImage: true,
};
const artworkDefinition: FaceDefinition = { fields: ['image'], colors: ['background'] };

export function faceDefinition(face: BadgeFace, hasContour: boolean): FaceDefinition {
  if (face.imageComposition.placement === 'full') return artworkDefinition;
  return hasContour ? contourDefinition : templateDefinitions[face.template];
}

export function faceQrContent(face: BadgeFace, hasContour: boolean, field: BadgeQrField) {
  return faceDefinition(face, hasContour).fields.includes(field) ? face.content[field]?.trim() ?? '' : '';
}

function contourLayout(surface: BadgeSurface, face: BadgeFace, side: BadgeSide): Layout {
  const contour = surface.contour!;
  const front = side === 'front';
  const hasQr = !!faceQrContent(face, true, 'qr1');
  // The content rectangle is fitted to the final outline below the hole.
  const area = faceRect((front && !hasQr && contour.nameplate) || contour.content, surface, side);
  let copy = area;
  let image = front ? faceRect(contour.image, surface, side) : undefined;
  if (!front && face.image) {
    image = square(region(copy, 0, 0.06, 0.28, 0.88));
    copy = region(copy, 0.33, 0, 0.67, 1);
  }
  let qr: Rect | undefined;
  if (hasQr) {
    const hasCopy = [face.content.name, face.content.species, face.content.description].some(value => value?.trim());
    qr = square(hasCopy ? region(copy, 0.53, 0.04, 0.45, 0.92) : region(copy, 0.04, 0.04, 0.92, 0.92));
    if (hasCopy) copy = region(copy, 0.03, 0, 0.46, 1);
  }
  return {
    image,
    codes: qr ? { qr1: qr } : undefined,
    text: [
      type('name', region(copy, 0, 0.05, 1, 0.34), 0.13, front ? 'center' : 'left'),
      type('species', region(copy, 0, 0.41, 1, 0.18), 0.067, front ? 'center' : 'left'),
      type('description', region(copy, 0, 0.63, 1, 0.32), 0.062, front ? 'center' : 'left', 3),
    ],
  };
}

export function faceLayout(surface: BadgeSurface, face: BadgeFace, side: BadgeSide = 'front'): Layout {
  const { width, height, hole } = surface;
  const page = { x: 0, y: 0, width, height };
  if (face.imageComposition.placement === 'full') return { artwork: true, image: page };
  if (surface.contour) return contourLayout(surface, face, side);
  const margin = Math.min(6, Math.min(width, height) * 0.068);
  const top = Math.max(margin, hole.topInset + hole.radius + margin * 0.52);
  const safe = { x: margin, y: top, width: width - 2 * margin, height: height - top - margin };
  return templateDefinitions[face.template].layout({ safe, page, wide: surface.orientation === 'landscape', hasImage: !!face.image });
}
