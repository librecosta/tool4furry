export const badgeSizes = {
  standard: [54, 86],
  art: [76.2, 101.6],
  large: [101.6, 152.4],
} as const;

export type BadgeSize = keyof typeof badgeSizes | 'custom';
export type Orientation = 'portrait' | 'landscape';
export type BadgeSide = 'front' | 'back';
export type WorkshopView = '3d' | BadgeSide | 'lanyard';
export type ImageSlot = 'image' | 'backgroundImage';
export type Finish = 'glossy' | 'matte' | 'frosted' | 'grain';
export const badgeTemplates = ['portrait', 'showcase', 'profile', 'contact'] as const;
export type BadgeTemplate = (typeof badgeTemplates)[number];

export const badgeColorFields = ['background', 'decoration', 'accent', 'textColor'] as const;
export type BadgeColorFieldName = (typeof badgeColorFields)[number];
type BadgeColors = Readonly<Record<BadgeColorFieldName, string>>;

export const badgeThemes = {
  classic: { background: '#E6DAC8', decoration: '#B78C65', accent: '#F4E9DA', textColor: '#48382E' },
  ocean: { background: '#263B52', decoration: '#526E8A', accent: '#72B5BE', textColor: '#C7D9E4' },
  twilight: { background: '#4A405E', decoration: '#9D85B6', accent: '#D2A4A4', textColor: '#E1D4E8' },
  crimson: { background: '#302D35', decoration: '#A83D4C', accent: '#D6A65C', textColor: '#E3D7CE' },
  royal: { background: '#343956', decoration: '#7566A0', accent: '#E2BB69', textColor: '#F1E9D9' },
  candy: { background: '#EBD5DF', decoration: '#A991D1', accent: '#78BEC7', textColor: '#47364F' },
} as const satisfies Record<string, BadgeColors>;

export const badgeLimits = {
  dimension: { min: 30, max: 250 },
  thickness: { min: 0.5, max: 5, step: 0.1 },
  cornerRadius: 12,
} as const;

export type BadgeEdges = Readonly<{ short: number; long: number }>;

// All lengths in the document and the Three.js scene are in millimeters.
export type BadgePhysical = Readonly<{
  preset: BadgeSize;
  orientation: Orientation;
  width: number;
  height: number;
  customSize?: BadgeEdges;
  thickness: number;
  cornerRadius: number;
  hole: Readonly<{ radius: number; topInset: number }>;
}>;

export type ImageReference = Readonly<{ id: string; name: string }>;
export type ImageComposition = Readonly<{
  placement: 'character' | 'full';
  fit: 'contain' | 'cover';
  scale: number;
  // Offsets are fractions of the image frame dimensions.
  offsetX: number;
  offsetY: number;
}>;
export type BadgeInfo = Readonly<{
  name: string;
  species: string;
  pronouns: string;
  description: string;
  social: string;
  qrLink: string;
}>;
export type BadgeFace = BadgeColors & Readonly<{
  template: BadgeTemplate;
  image?: ImageReference;
  backgroundImage?: ImageReference;
  info: BadgeInfo;
  imageComposition: ImageComposition;
  alternateComposition?: ImageComposition;
}>;

export type BadgeDocument = Readonly<{
  physical: BadgePhysical;
  front: BadgeFace;
  back: BadgeFace;
  finish: Finish;
  lanyard: Readonly<{
    visible: boolean;
    width: number;
    length: number;
    color: string;
    print: string;
    printColor: string;
  }>;
}>;

const defaultDetails = { thickness: 1.2, cornerRadius: 4, hole: { radius: 2.6, topInset: 7 } };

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
  return {
    ...(previous ?? defaultDetails), preset, orientation, customSize,
    width: orientation === 'portrait' ? short : long,
    height: orientation === 'portrait' ? long : short,
  };
}

export function imageComposition(placement: ImageComposition['placement'] = 'character'): ImageComposition {
  return { placement, fit: placement === 'full' ? 'cover' : 'contain', scale: 1, offsetX: 0, offsetY: 0 };
}

export function placeBadgeImage(face: BadgeFace, placement: ImageComposition['placement']): BadgeFace {
  if (face.imageComposition.placement === placement) return face;
  return { ...face, imageComposition: face.alternateComposition ?? imageComposition(placement),
    alternateComposition: face.imageComposition };
}

const emptyInfo: BadgeInfo = { name: '', species: '', pronouns: '', description: '', social: '', qrLink: '' };
const defaultFace: BadgeFace = { template: 'portrait', info: emptyInfo, ...badgeThemes.classic, imageComposition: imageComposition() };

export const initialBadge: BadgeDocument = {
  physical: badgePhysical('art', 'portrait'),
  front: defaultFace,
  back: { ...defaultFace, template: 'profile' },
  finish: 'glossy',
  lanyard: { visible: true, width: 20, length: 870, color: '#64528e', print: 'FURSONA', printColor: '#f2eafa' },
};
