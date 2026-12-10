import type { BadgeQrAppearance } from './badge-qr-styles';

export const badgeSizes = {
  standard: [54, 86],
  art: [76.2, 101.6],
  large: [101.6, 152.4],
} as const;

export type BadgeSize = keyof typeof badgeSizes | 'custom';
export type Orientation = 'portrait' | 'landscape';
export type BadgeSide = 'front' | 'back';
export type WorkshopView = '3d' | BadgeSide | 'lanyard';
export type ImageSlot = 'image' | 'fullArtwork' | 'backgroundImage' | 'logo' | BadgeQrField;
export type LanyardSide = 'outer' | 'inner';
export type BadgeImageTarget = readonly [BadgeSide, ImageSlot] | readonly [LanyardSide, 'pattern'];
export type Finish = 'glossy' | 'matte' | 'frosted' | 'grain' | 'rubber';
export type BadgeShape = 'rectangle' | 'silhouette';
export type OutlinePoint = readonly [x: number, y: number];
export type OutlineRect = Readonly<{ x: number; y: number; width: number; height: number }>;
export type BadgeContour = Readonly<{
  aspect: number;
  points: readonly OutlinePoint[];
  image: OutlineRect;
  content: OutlineRect;
  nameplate?: OutlineRect;
  hole: OutlinePoint;
  holeClearance: number;
  sourceId: string;
}>;
export type ContourSettings = Readonly<{
  margin: number;
  smoothing: number;
  color: string;
  nameplate: boolean;
  nameplateColor: string;
  nameplatePosition: OutlinePoint;
}>;
export const defaultNameplatePosition: OutlinePoint = [0, 1];
export const defaultContourQr = { position: [0, 0] as OutlinePoint, size: 85 };
export const badgeTemplates = ['minimal', 'portrait', 'identity', 'poster', 'character', 'single-qr', 'dual-qr', 'contact'] as const;
export type BadgeTemplate = (typeof badgeTemplates)[number];

export const badgeColorFields = ['background', 'decoration', 'accent', 'textColor'] as const;
export type BadgeColorFieldName = (typeof badgeColorFields)[number];
type BadgeColors = Readonly<Record<BadgeColorFieldName, string>>;

export const badgeThemes = {
  paper: { background: '#F7F4ED', decoration: '#D1C7B8', accent: '#EAE3D7', textColor: '#293744' },
  slate: { background: '#F7F7FA', decoration: '#CDD0DC', accent: '#E1E3EC', textColor: '#363844' },
  charcoal: { background: '#27292D', decoration: '#51555B', accent: '#363A40', textColor: '#F0F1F3' },
  lavender: { background: '#F6F2FC', decoration: '#C4B1E6', accent: '#EAE3F7', textColor: '#3C2E5C' },
} as const satisfies Record<string, BadgeColors>;

export const badgeLimits = {
  dimension: { min: 30, max: 250 },
  thickness: { min: 0.5, max: 5, step: 0.1 },
  cornerRadius: 12,
  contourSmoothing: { min: 0, max: 20, step: 1, initial: 5 },
} as const;

export type BadgeEdges = Readonly<{ short: number; long: number }>;

// All lengths in the document and the Three.js scene are in millimeters.
export type BadgePhysical = Readonly<{
  shape: BadgeShape;
  preset: BadgeSize;
  orientation: Orientation;
  width: number;
  height: number;
  customSize?: BadgeEdges;
  thickness: number;
  cornerRadius: number;
  hole: Readonly<{ radius: number; topInset: number }>;
  contour?: BadgeContour;
  contourIssue?: 'opaque' | 'unusable';
  contourLength?: number;
  contourSettings: ContourSettings;
}>;

export type ImageReference = Readonly<{ id: string; name: string; creativeId?: string }>;
export const defaultBadgeBackground = { id: 'default:coral-gradient', name: 'Coral Gradient', creativeId: 'coral-gradient' } as const;
export const defaultBadgeCharacter = { id: 'default:tiger-neon', name: 'Tiger · Neon' } as const;
export function isDefaultBadgeImage(id: string) {
  return id === defaultBadgeBackground.id || id === defaultBadgeCharacter.id;
}
export type ImagePosition = Readonly<{
  fit: 'contain' | 'cover';
  scale: number;
  // Offsets are fractions of the image frame dimensions.
  offsetX: number;
  offsetY: number;
}>;
export type ImageComposition = Omit<ImagePosition, 'fit'> & Readonly<{ placement: 'character' | 'full'; fit?: ImagePosition['fit'] }>;
export const defaultImageWindow = { width: 100, height: 100, radius: 5 };
export type ImageWindow = Readonly<typeof defaultImageWindow>;
export const posterInk = '#F7F4ED';
export const badgeQrFields = ['qr1', 'qr2'] as const;
export type BadgeQrField = (typeof badgeQrFields)[number];
export type FaceTextField = 'name' | 'text1' | 'text2' | 'contourText' | 'qr1Title' | 'qr2Title';
export type BadgeFace = BadgeColors & Readonly<{
  template: BadgeTemplate;
  image?: ImageReference;
  fullArtwork?: Readonly<{ image?: ImageReference }>;
  logo?: ImageReference;
  originalImage?: ImageReference;
  backgroundImage?: ImageReference;
  backgroundOpacity?: number;
  content: Readonly<Partial<Record<FaceTextField | BadgeQrField, string>>>;
  qrAppearance?: Readonly<Partial<Record<BadgeQrField, BadgeQrAppearance>>>;
  contourQr?: Readonly<typeof defaultContourQr>;
  imageComposition: ImageComposition;
  alternateComposition?: ImageComposition;
  imageWindow?: ImageWindow;
  posterTextColor?: string;
}>;

export const hardwareColors = { silver: '#A6A8B2', black: '#34343C', gold: '#C7A467' } as const;
export type HardwareColor = keyof typeof hardwareColors;
export type HardwareType = 'ring' | 'swivel' | 'lobster';
export const lanyardStripeCounts = [1, 2, 3, 4] as const;
export type LanyardPrint = Readonly<{
  mode: 'solid' | 'stripe' | 'typography' | 'pattern';
  color: string;
  ink: string;
  text: string;
  textSize: number;
  stripe: 'longitudinal' | 'transverse';
  stripeCount: (typeof lanyardStripeCounts)[number];
  image?: ImageReference;
  imagePosition: ImagePosition;
  period: number;
  direction: 'forward' | 'reverse';
  angle: number;
}>;
export type Lanyard = Readonly<{
  visible: boolean;
  width: number;
  length: number;
  hardware: HardwareType;
  hardwareColor: HardwareColor;
  reuseOuter: boolean;
  outer: LanyardPrint;
  inner: LanyardPrint;
}>;
export const lanyardLimits = {
  width: { min: 10, max: 30 },
  length: { min: 600, max: 1200 },
  period: { min: 30, max: 250 },
  angle: { min: -60, max: 60 },
};

export type BadgeDocument = Readonly<{
  physical: BadgePhysical;
  front: BadgeFace;
  back: BadgeFace;
  finish: Finish;
  lanyard: Lanyard;
}>;

const defaultDetails = {
  shape: 'rectangle' as const, thickness: 1.2, cornerRadius: 4, hole: { radius: 2.6, topInset: 7 },
  contourSettings: {
    margin: 3, smoothing: badgeLimits.contourSmoothing.initial, color: '#FFFFFF',
    nameplate: true, nameplateColor: '#FFFFFF', nameplatePosition: defaultNameplatePosition,
  },
};
const holeMargin = 2;

export function badgeHoleLimits({ width, height }: Pick<BadgePhysical, 'width' | 'height'>, radius: number) {
  // Keep the opening and its margin inside the top half, even on short cards.
  const maxRadius = Math.floor(Math.min(5, width / 2 - holeMargin, (height / 2 - holeMargin - 1) / 2) * 10) / 10;
  return {
    diameter: { min: 4, max: 2 * maxRadius },
    inset: { min: radius + holeMargin, max: Math.floor(Math.min(16, height / 2 - radius - 1) * 10) / 10 },
  };
}

export function setBadgeHole(physical: BadgePhysical, changes: Partial<BadgePhysical['hole']>): BadgePhysical {
  const { diameter } = badgeHoleLimits(physical, physical.hole.radius);
  const radius = Math.min(diameter.max / 2, Math.max(diameter.min / 2, changes.radius ?? physical.hole.radius));
  const { inset } = badgeHoleLimits(physical, radius);
  const topInset = Math.min(inset.max, Math.max(inset.min, changes.topInset ?? physical.hole.topInset));
  if (radius === physical.hole.radius && topInset === physical.hole.topInset) return physical;
  return { ...physical, hole: { radius, topInset } };
}

function customEdges(previous?: BadgePhysical, requested?: BadgeEdges): BadgeEdges {
  const source = requested ?? previous?.customSize ?? {
    short: previous ? Math.min(previous.width, previous.height) : badgeSizes.art[0],
    long: previous ? Math.max(previous.width, previous.height) : badgeSizes.art[1],
  };
  const { min, max } = badgeLimits.dimension;
  const clamp = (value: number) => Math.min(Math.max(value, min), max);
  return { short: clamp(Math.min(source.short, source.long)), long: clamp(Math.max(source.short, source.long)) };
}

export function badgePhysical(preset: BadgeSize, orientation: Orientation, previous?: BadgePhysical, requested?: BadgeEdges): BadgePhysical {
  let customSize = previous?.customSize;
  let sides: readonly [number, number];
  if (preset === 'custom') {
    customSize = customEdges(previous, requested);
    sides = [customSize.short, customSize.long];
  } else {
    sides = badgeSizes[preset];
  }
  const [short, long] = sides;
  return setBadgeHole({
    ...(previous ?? defaultDetails), preset, orientation, customSize,
    width: orientation === 'portrait' ? short : long,
    height: orientation === 'portrait' ? long : short,
  }, {});
}

export function imageComposition(placement: ImageComposition['placement'] = 'character'): ImageComposition {
  return { placement, scale: 1, offsetX: 0, offsetY: 0 };
}

export function placeBadgeImage(face: BadgeFace, placement: ImageComposition['placement'], keepCharacter = false): BadgeFace {
  if (face.imageComposition.placement === placement) return face;
  return { ...face, imageComposition: face.alternateComposition ?? imageComposition(placement),
    alternateComposition: face.imageComposition,
    fullArtwork: keepCharacter && placement === 'full' ? face.fullArtwork ?? { image: face.image } : face.fullArtwork };
}

export function faceImageSlot(face: BadgeFace) {
  return face.imageComposition.placement === 'full' && face.fullArtwork ? 'fullArtwork' : 'image';
}

export function faceImageReference(face: BadgeFace) {
  return faceImageSlot(face) === 'fullArtwork' ? face.fullArtwork?.image : face.image;
}

export function faceBackgroundReference(face: BadgeFace, hasContour: boolean) {
  const reference = face.backgroundImage;
  return hasContour && reference?.id === defaultBadgeBackground.id ? undefined : reference;
}

export function contourSource(front: BadgeFace) {
  return front.imageComposition.placement === 'character' || front.fullArtwork ? front.image : undefined;
}

const defaultFace = {
  ...badgeThemes.paper,
  backgroundImage: defaultBadgeBackground, imageComposition: imageComposition(),
};
const defaultPrint: LanyardPrint = {
  mode: 'stripe', color: '#64528e', ink: '#f2eafa', text: 'FURSONA', period: 112, textSize: 44,
  direction: 'forward', angle: 0, stripe: 'longitudinal', stripeCount: 2,
  imagePosition: { fit: 'contain', scale: 1, offsetX: 0, offsetY: 0 },
};

export const initialBadge: BadgeDocument = {
  physical: badgePhysical('art', 'portrait'),
  front: {
    ...defaultFace, template: 'character', image: defaultBadgeCharacter,
    content: { name: 'Black Tiger', text1: 'Living freely, loving deeply, staying curious.' },
  },
  back: {
    ...defaultFace, template: 'dual-qr',
    content: {
      qr1Title: 'Tool4Furry INTL', qr1: 'https://tool4furry.com',
      qr2Title: 'Tool4Furry CN', qr2: 'https://tool4furry.cn',
      text1: 'Whether you have a suggestion, a partnership inquiry, or a question about using Tool4Furry, we welcome your feedback.',
    },
    qrAppearance: { qr1: { style: 'a2' }, qr2: { style: 'a1p' } },
  },
  finish: 'glossy',
  lanyard: { visible: true, width: 20, length: 870, hardware: 'ring', hardwareColor: 'silver', reuseOuter: false,
    outer: defaultPrint, inner: { ...defaultPrint, text: '' } },
};
