import type { PlainMessageKey } from '../../i18n/runtime';
import { defaultBadgeCharacter, defaultContourQr, defaultImageWindow, posterInk, type BadgeColorFieldName, type BadgeFace, type BadgeQrField, type BadgeSide,
  type BadgeTemplate, type FaceTextField, type ImagePosition, type ImageWindow } from './badge-document';
import { faceRect, type BadgeSurface } from './badge-outline';

export type Rect = Readonly<{ x: number; y: number; width: number; height: number }>;
type Field = FaceTextField | BadgeQrField | 'image' | 'logo';
type Alignment = 'left' | 'center';
export type TextStyle = { field: FaceTextField; size: number; lines: number; weight?: 500 | 700 };
type TextGroup = { box: Rect; align: Alignment; vertical: 'top' | 'center' | 'bottom'; styles: readonly TextStyle[] };
type Layout = {
  artwork?: true;
  image?: Rect;
  imageRadius?: number;
  logo?: Rect;
  nameplate?: Rect;
  groups?: readonly TextGroup[];
  codes?: Partial<Record<BadgeQrField, Rect>>;
};

type LayoutInput = { safe: Rect; page: Rect; wide: boolean; window: ImageWindow; cornerRadius: number };
export type FaceDefinition = {
  fields: readonly Field[];
  colors: readonly BadgeColorFieldName[];
  backgroundImage?: true;
  imageFit?: ImagePosition['fit'];
  imageWindow?: true;
  poster?: true;
  textLabels?: Partial<Record<FaceTextField, PlainMessageKey>>;
};
type TemplateDefinition = FaceDefinition & {
  label: PlainMessageKey;
  recommended: BadgeSide;
  layout: (input: LayoutInput) => Layout;
};

function region(area: Rect, x: number, y: number, width: number, height: number): Rect {
  return { x: area.x + x * area.width, y: area.y + y * area.height, width: width * area.width, height: height * area.height };
}

function square(area: Rect, preferred = Infinity): Rect {
  const size = Math.min(area.width, area.height, preferred);
  return { x: area.x + (area.width - size) / 2, y: area.y + (area.height - size) / 2, width: size, height: size };
}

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

function singleQr({ safe, page, wide }: LayoutInput): Layout {
  const styles: readonly TextStyle[] = [
    { field: 'text1', size: 0.106, lines: 3, weight: 700 },
    { field: 'text2', size: 0.060, lines: 3 },
  ];
  if (wide) return {
    codes: { qr1: square(region(safe, 0, 0, 0.50, 1), page.height * 110 / 180) },
    groups: [{ box: region(safe, 0.51, 0, 0.49, 1), align: 'center', vertical: 'center', styles }],
  };
  const qr = square(region(safe, 0, 0.13, 1, 0.65), page.width * 128 / 180);
  const gap = page.height * 0.016;
  const below = qr.y + qr.height + gap;
  return {
    codes: { qr1: qr },
    groups: [
      { box: { ...safe, height: qr.y - safe.y - gap }, align: 'center', vertical: 'center', styles: styles.slice(0, 1) },
      { box: { ...safe, y: below, height: safe.y + safe.height - below },
        align: 'center', vertical: 'top', styles: styles.slice(1) },
    ],
  };
}

function dualQr({ safe, page, wide, cornerRadius }: LayoutInput): Layout {
  const short = Math.min(page.width, page.height);
  const side = Math.min(wide ? page.width * 91 / 240 : page.width * 77 / 180,
    safe.width * (wide ? 0.44 : 1), safe.height * (wide ? 0.62 : 0.385));
  const rows = wide ? 1 : 2;
  const free = safe.height - side * rows;
  const titleHeight = Math.min(free * (wide ? 0.36 : 0.23), short * 0.11);
  const gap = Math.min(free * (wide ? 0.1 : 0.22), short * 0.10);
  const remainder = free - titleHeight * rows - gap * (rows - 1) - gap * 0.35;
  const footerHeight = Math.min(remainder, short * 0.24);
  const y1 = safe.y + (remainder - footerHeight) / 2 + titleHeight;
  const y2 = wide ? y1 : y1 + side + gap + titleHeight;
  const qr1 = { x: page.width * (wide ? 0.27 : 0.5) - side / 2, y: y1, width: side, height: side };
  const qr2 = { ...qr1, x: page.width * (wide ? 0.73 : 0.5) - side / 2, y: y2 };
  const captionWidth = page.width * (wide ? 0.27 : 0.6);
  const title = (field: 'qr1Title' | 'qr2Title', qr: Rect): TextGroup => ({
    box: { x: qr.x + (side - captionWidth) / 2, y: qr.y - titleHeight, width: captionWidth, height: titleHeight * 0.88 },
    align: 'center', vertical: 'bottom', styles: [{ field, size: 0.090, lines: 1 }],
  });
  const footer = qr2.y + side + gap * 0.35;
  const cornerInset = cornerRadius * (1 - Math.SQRT1_2);
  const logoSize = Math.min(page.width * 0.075, page.height * 0.105);
  return {
    codes: { qr1, qr2 },
    logo: {
      x: Math.max(page.width * 0.055, cornerInset), y: Math.max(page.height * 0.045, cornerInset),
      width: logoSize, height: logoSize,
    },
    groups: [
      title('qr1Title', qr1),
      title('qr2Title', qr2),
      { box: { ...safe, y: footer, height: footerHeight }, align: 'center', vertical: 'center',
        styles: [{ field: 'text1', size: 0.072, lines: 3 }] },
    ],
  };
}

function contact({ safe, page, wide }: LayoutInput): Layout {
  const side = Math.min(wide ? page.height * 85 / 180 : page.width * 110 / 180, safe.width, safe.height * 0.65);
  const height = Math.min(safe.height * 0.965, Math.min(page.width, page.height) * 1.28);
  const top = safe.y + (safe.height * 0.965 - height) / 2;
  const y = top + height - side;
  return {
    codes: { qr1: { x: (page.width - side) / 2, y, width: side, height: side } },
    groups: [{
      box: { ...safe, y: top, height: y - top - page.height * 0.018 }, align: 'center', vertical: 'center',
      styles: lettering(wide ? 25 / 180 : 30 / 180, 0.068, 0.068),
    }],
  };
}

const simpleColors = ['background', 'textColor'] as const;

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
    fields: ['qr1', 'text1', 'text2'], colors: simpleColors, backgroundImage: true, layout: singleQr },
  'dual-qr': { label: 'fursona-badge-workshop.templateDualQr', recommended: 'back',
    fields: ['qr1', 'qr1Title', 'qr2', 'qr2Title', 'text1', 'logo'], colors: simpleColors, backgroundImage: true,
    textLabels: { text1: 'fursona-badge-workshop.sharedText' }, layout: dualQr },
  contact: { label: 'fursona-badge-workshop.templateContact', recommended: 'back',
    fields: ['name', 'text1', 'text2', 'qr1'], colors: simpleColors, backgroundImage: true,
    textLabels: { name: 'fursona-badge-workshop.title' }, layout: contact },
} as const satisfies Record<BadgeTemplate, TemplateDefinition>;

const contourDefinitions: Record<BadgeSide, FaceDefinition> = {
  front: { fields: ['image', 'name'], colors: ['textColor'], backgroundImage: true,
    textLabels: { name: 'fursona-badge-workshop.text' } },
  back: { fields: ['qr1', 'contourText'], colors: simpleColors, backgroundImage: true,
    textLabels: { contourText: 'fursona-badge-workshop.text' } },
};
const artworkDefinition: FaceDefinition = { fields: ['image'], colors: ['background'], imageFit: 'cover' };

export function faceDefinition(face: BadgeFace, hasContour: boolean, side: BadgeSide): FaceDefinition {
  if (face.imageComposition.placement === 'full') return artworkDefinition;
  return hasContour ? contourDefinitions[side] : templateDefinitions[face.template];
}

export function faceImagePosition(face: BadgeFace, definition: FaceDefinition): ImagePosition {
  const sample = face.image?.id === defaultBadgeCharacter.id && definition === templateDefinitions.minimal;
  return { ...face.imageComposition, fit: face.imageComposition.fit ?? (sample ? 'contain' : definition.imageFit ?? 'contain') };
}

export function faceTextColor(face: BadgeFace, definition: FaceDefinition) {
  return definition.poster ? face.posterTextColor ?? posterInk : face.textColor;
}

export function faceQrContent(face: BadgeFace, hasContour: boolean, side: BadgeSide, field: BadgeQrField) {
  return faceDefinition(face, hasContour, side).fields.includes(field) ? face.content[field]?.trim() ?? '' : '';
}

function contourFront(surface: BadgeSurface): Layout {
  const contour = surface.contour!;
  const nameplate = contour.nameplate && faceRect(contour.nameplate, surface, 'front');
  const box = nameplate ? region(nameplate, 0.08, 0.09, 0.84, 0.82)
    : region(faceRect(contour.content, surface, 'front'), 0.04, 0.74, 0.92, 0.26);
  return {
    image: faceRect(contour.image, surface, 'front'),
    nameplate,
    groups: [{ box, align: 'center', vertical: 'center', styles: [{ field: 'name', size: 0.17, lines: 2 }] }],
  };
}

function contourBack(surface: BadgeSurface, face: BadgeFace): Layout {
  const area = faceRect(surface.contour!.content, surface, 'back');
  const hasQr = !!faceQrContent(face, true, 'back', 'qr1');
  const hasText = !!face.content.contourText?.trim();
  const { position: [nx, ny], size } = face.contourQr ?? defaultContourQr;
  const captionSpace = hasText ? 0.33 : 0;
  const qrSize = hasQr ? Math.min(area.width, area.height / (1 + captionSpace)) * size / 100 : 0;
  const gap = qrSize * (hasText ? 0.045 : 0);
  const textHeight = hasText ? (hasQr ? qrSize * captionSpace - gap : area.height * 0.28) : 0;
  const width = hasText ? Math.max(qrSize, area.width * 0.82) : qrSize;
  const height = qrSize + gap + textHeight;
  const x = area.x + (area.width - width) * (1 + nx) / 2;
  const y = area.y + (area.height - height) * (1 + ny) / 2;
  return {
    codes: hasQr ? { qr1: { x: x + (width - qrSize) / 2, y, width: qrSize, height: qrSize } } : undefined,
    groups: hasText ? [{ box: { x, y: y + qrSize + gap, width, height: textHeight },
      align: 'center', vertical: 'top', styles: [{ field: 'contourText', size: 0.075, lines: 3 }] }] : undefined,
  };
}

export function faceLayout(surface: BadgeSurface, face: BadgeFace, side: BadgeSide = 'front'): Layout {
  const { width, height, hole } = surface;
  const page = { x: 0, y: 0, width, height };
  if (face.imageComposition.placement === 'full') return { artwork: true, image: page };
  if (surface.contour) return side === 'front' ? contourFront(surface) : contourBack(surface, face);
  const margin = Math.min(6, Math.min(width, height) * 0.068);
  const template = templateDefinitions[face.template];
  const top = Math.max(margin, hole.topInset + hole.radius + margin * (template.recommended === 'back' ? 0.22 : 0.52));
  const safe = { x: margin, y: top, width: width - 2 * margin, height: height - top - margin };
  return template.layout({
    safe, page, wide: surface.orientation === 'landscape', window: face.imageWindow ?? defaultImageWindow,
    cornerRadius: surface.cornerRadius,
  });
}
