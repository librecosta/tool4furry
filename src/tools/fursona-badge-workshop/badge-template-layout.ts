import type { PlainMessageKey } from '../../i18n/runtime';
import { defaultImageWindow, posterInk, type BadgeColorFieldName, type BadgeFace, type BadgeQrField, type BadgeSide,
  type BadgeTemplate, type FaceTextField, type ImagePosition, type ImageWindow } from './badge-document';
import { faceRect, type BadgeSurface } from './badge-outline';

export type Rect = Readonly<{ x: number; y: number; width: number; height: number }>;
type Field = FaceTextField | BadgeQrField | 'image' | 'logo';
type Alignment = 'left' | 'center';
type Mark = { box: Rect; color: 'accent' | 'decoration'; kind: 'fill' | 'rule'; opacity?: number };
export type TextStyle = { field: FaceTextField; size: number; lines: number };
type TextSlot = TextStyle & { box: Rect; align: Alignment };
type TextGroup = { box: Rect; align: Alignment; vertical: 'top' | 'center' | 'bottom'; styles: readonly TextStyle[] };
type Layout = {
  artwork?: true;
  image?: Rect;
  imageRadius?: number;
  logo?: Rect;
  text?: readonly TextSlot[];
  groups?: readonly TextGroup[];
  codes?: Partial<Record<BadgeQrField, Rect>>;
  marks?: readonly Mark[];
};

type LayoutInput = { safe: Rect; page: Rect; wide: boolean; window: ImageWindow };
export type FaceDefinition = {
  fields: readonly Field[];
  colors: readonly BadgeColorFieldName[];
  backgroundImage?: true;
  imageFit?: ImagePosition['fit'];
  imageWindow?: true;
  poster?: true;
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

function lettering(nameSize: number, textSize: number, secondSize?: number): readonly TextStyle[] {
  const styles: TextStyle[] = [
    { field: 'name', size: nameSize, lines: 1 },
    { field: 'text1', size: textSize, lines: 3 },
  ];
  if (secondSize) styles.push({ field: 'text2', size: secondSize, lines: 4 });
  return styles;
}

// Image window dimensions are percentages of the template's reference rectangle.
function resizeWindow(base: Rect, safe: Rect, bottom: number, window: ImageWindow,
  centerX: boolean, centerY: boolean): Rect {
  const top = centerY ? safe.y : Math.max(base.y, safe.y);
  const width = Math.min(base.width * window.width / 100, centerX ? safe.width : safe.x + safe.width - base.x);
  const height = Math.min(base.height * window.height / 100, bottom - top);
  const x = centerX ? base.x + (base.width - width) / 2 : base.x;
  const y = centerY ? Math.max(top, Math.min(base.y + (base.height - height) / 2, bottom - height)) : top;
  return { x, y, width, height };
}

function cornerRadius(image: Rect, window: ImageWindow) {
  return Math.min(image.width, image.height) * window.radius / 100;
}

function minimal({ safe, page, wide }: LayoutInput): Layout {
  return {
    image: wide ? region(page, 0, 0, 0.62, 1) : region(page, 0, 0, 1, 0.765),
    groups: [{
      box: wide ? { x: page.width * 0.65, y: safe.y, width: page.width * 0.32, height: page.height * 0.94 - safe.y }
        : region(page, 0.08, 0.765, 0.84, 0.225),
      align: 'center', vertical: 'center', styles: lettering(0.155, 0.052),
    }],
  };
}

function portrait({ safe, page, wide, window }: LayoutInput): Layout {
  const base = wide ? region(page, 17 / 240, 30 / 180, 104 / 240, 132 / 180)
    : region(page, 25 / 180, 29 / 240, 130 / 180, 126 / 240);
  const image = resizeWindow(base, safe, page.height * (wide ? 0.94 : 0.74), window, !wide, wide);
  const x = image.x + image.width + page.width * 0.035;
  const y = image.y + image.height + page.height * 0.021;
  const copy = wide ? { x, y: safe.y, width: page.width * 0.955 - x, height: page.height * 0.92 - safe.y }
    : { x: page.width * 0.095, y, width: page.width * 0.81, height: page.height * 0.955 - y };
  return {
    image, imageRadius: cornerRadius(image, window),
    groups: [{ box: copy, align: 'center', vertical: wide ? 'center' : 'top', styles: lettering(0.135, 0.052, 0.052) }],
  };
}

function identity({ safe, page, wide, window }: LayoutInput): Layout {
  const base = wide ? region(page, 16 / 240, 35 / 180, 91 / 240, 122 / 180)
    : region(page, 15 / 180, 59 / 240, 69 / 180, 91 / 240);
  const image = resizeWindow(base, safe, page.height * (wide ? 0.945 : 0.72), window, false, wide);
  const x = image.x + image.width + page.width * (wide ? 17 / 240 : 10 / 180);
  const y = image.y + image.height + page.height * 0.041;
  const title = { x, y: image.y, width: page.width * 0.945 - x, height: image.height };
  const styles = lettering(0.135, 0.059, 0.058);
  return {
    image, imageRadius: cornerRadius(image, window),
    groups: wide ? [{ box: title, align: 'left', vertical: 'center', styles }] : [
      { box: title, align: 'left', vertical: 'center', styles: styles.slice(0, 2) },
      { box: { x: image.x, y, width: page.width * 0.835, height: page.height * 0.94 - y },
        align: 'left', vertical: 'top', styles: styles.slice(2) },
    ],
  };
}

function poster({ page, wide }: LayoutInput): Layout {
  return {
    image: page,
    groups: [{
      box: region(page, 0.07, wide ? 0.64 : 0.68, 0.86, wide ? 0.27 : 0.265),
      align: 'left', vertical: 'bottom', styles: lettering(0.16, 0.061),
    }],
  };
}

function character({ safe, page, wide }: LayoutInput): Layout {
  const top = Math.max(page.height * 0.08, safe.y);
  const split = Math.max(page.height * 0.28, top + page.height * 0.15);
  const image = wide
    ? { x: page.width * 0.44, y: top, width: page.width * 0.515, height: page.height * 0.96 - top }
    : { x: page.width * 0.12, y: split, width: page.width * 0.83, height: page.height * 0.97 - split };
  const copy = wide ? region(page, 0.07, 0.12, 0.355, 0.76)
    : { x: page.width * 0.09, y: top, width: page.width * 0.82, height: split - top - page.height * 0.02 };
  return {
    image, groups: [{ box: copy, align: 'left', vertical: wide ? 'center' : 'top', styles: lettering(0.16, 0.054) }],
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
    fields: ['image', 'name', 'text1'], colors: simpleColors, backgroundImage: true, imageFit: 'cover', layout: minimal },
  portrait: { label: 'fursona-badge-workshop.templatePortrait', recommended: 'front',
    fields: ['image', 'name', 'text1', 'text2'], colors: simpleColors, backgroundImage: true,
    imageFit: 'cover', imageWindow: true, layout: portrait },
  identity: { label: 'fursona-badge-workshop.templateIdentity', recommended: 'front',
    fields: ['image', 'name', 'text1', 'text2'], colors: simpleColors, backgroundImage: true,
    imageFit: 'cover', imageWindow: true, layout: identity },
  poster: { label: 'fursona-badge-workshop.templatePoster', recommended: 'front',
    fields: ['image', 'name', 'text1'], colors: simpleColors, backgroundImage: true, imageFit: 'cover', poster: true, layout: poster },
  character: { label: 'fursona-badge-workshop.templateCharacter', recommended: 'front',
    fields: ['image', 'name', 'text1'], colors: simpleColors, backgroundImage: true, layout: character },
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
const artworkDefinition: FaceDefinition = { fields: ['image'], colors: ['background'], imageFit: 'cover' };

export function faceDefinition(face: BadgeFace, hasContour: boolean): FaceDefinition {
  if (face.imageComposition.placement === 'full') return artworkDefinition;
  return hasContour ? contourDefinition : templateDefinitions[face.template];
}

export function faceImagePosition(face: BadgeFace, definition: FaceDefinition): ImagePosition {
  return { ...face.imageComposition, fit: face.imageComposition.fit ?? definition.imageFit ?? 'contain' };
}

export function faceTextColor(face: BadgeFace, definition: FaceDefinition) {
  return definition.poster ? face.posterTextColor ?? posterInk : face.textColor;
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
  return templateDefinitions[face.template].layout({
    safe, page, wide: surface.orientation === 'landscape', window: face.imageWindow ?? defaultImageWindow,
  });
}
