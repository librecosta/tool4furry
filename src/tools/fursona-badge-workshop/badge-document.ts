export const badgeSizes = {
  standard: [54, 86],
  art: [76.2, 101.6],
  large: [101.6, 152.4],
} as const;

export type BadgeSize = keyof typeof badgeSizes;
export type Orientation = 'portrait' | 'landscape';
export type BadgeSide = 'front' | 'back';
export type WorkshopView = '3d' | BadgeSide | 'lanyard';
export type ImageSlot = 'image' | 'backgroundImage';
export type Finish = 'glossy' | 'matte';

// All lengths in the document and the Three.js scene are in millimeters.
export type BadgePhysical = Readonly<{
  preset: BadgeSize;
  orientation: Orientation;
  width: number;
  height: number;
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
export type BadgeFace = Readonly<{
  image?: ImageReference;
  backgroundImage?: ImageReference;
  info: BadgeInfo;
  background: string;
  textColor: string;
  imageComposition: ImageComposition;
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

export function badgePhysical(preset: BadgeSize, orientation: Orientation): BadgePhysical {
  const [short, long] = badgeSizes[preset];
  return {
    preset, orientation,
    width: orientation === 'portrait' ? short : long,
    height: orientation === 'portrait' ? long : short,
    thickness: 1.2,
    cornerRadius: 4,
    hole: { radius: 2.6, topInset: 7 },
  };
}

export function imageComposition(placement: ImageComposition['placement'] = 'character'): ImageComposition {
  return { placement, fit: placement === 'full' ? 'cover' : 'contain', scale: 1, offsetX: 0, offsetY: 0 };
}

const emptyInfo: BadgeInfo = { name: '', species: '', pronouns: '', description: '', social: '', qrLink: '' };
const defaultFace: BadgeFace = { info: emptyInfo, background: '#ddd2f1', textColor: '#191821', imageComposition: imageComposition() };

export const initialBadge: BadgeDocument = {
  physical: badgePhysical('art', 'portrait'),
  front: defaultFace,
  back: { ...defaultFace, background: '#d4e6e3' },
  finish: 'glossy',
  lanyard: { visible: true, width: 20, length: 870, color: '#64528e', print: 'FURSONA', printColor: '#f2eafa' },
};
