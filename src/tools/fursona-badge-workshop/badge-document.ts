export const badgeSizes = {
  standard: [54, 86],
  art: [76.2, 101.6],
  large: [101.6, 152.4],
} as const;

export type BadgeSize = keyof typeof badgeSizes;
export type Orientation = 'portrait' | 'landscape';
export type BadgeSide = 'front' | 'back';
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
export type BadgeFace = Readonly<{
  image?: ImageReference;
  text: string;
  background: string;
  imageComposition: Readonly<{ fit: 'contain' | 'cover' }>;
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

export const initialBadge: BadgeDocument = {
  physical: badgePhysical('art', 'portrait'),
  front: { text: 'FURSONA', background: '#ddd2f1', imageComposition: { fit: 'contain' } },
  back: { text: 'SEE YOU AROUND!', background: '#d4e6e3', imageComposition: { fit: 'contain' } },
  finish: 'glossy',
  lanyard: { visible: true, width: 20, length: 870, color: '#64528e', print: 'FURSONA', printColor: '#f2eafa' },
};
