import type { PreviewPoint } from '../image/preview-geometry';
import { fullCrop, type CropRect } from '../image-resize-crop/geometry';
import type { Dimensions } from './protocol';

export type OutputBackground =
  | { kind: 'transparent' }
  | { kind: 'solid'; color: string }
  | { kind: 'blur'; radius: number }
  | { kind: 'image'; file: File; fit: 'cover' | 'contain' };

export type Composition = {
  crop: CropRect;
  turns: number;
  flipX: boolean;
  flipY: boolean;
  background: OutputBackground;
};

export const initialComposition = (size: Dimensions): Composition => ({
  crop: fullCrop(size), turns: 0, flipX: false, flipY: false, background: { kind: 'transparent' },
});

export function rotate<T extends Pick<Composition, 'turns' | 'flipX' | 'flipY'>>(composition: T, direction: -1 | 1): T {
  return {
    ...composition, turns: (composition.turns + direction + 4) % 4,
    flipX: composition.flipY, flipY: composition.flipX,
  };
}

export function frameFor({ crop, turns, flipX, flipY }: Pick<Composition, 'crop' | 'turns' | 'flipX' | 'flipY'>) {
  const rotations = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]];
  const [a0, b0, c0, d0] = rotations[turns];
  const a = flipX ? -a0 : a0, b = flipY ? -b0 : b0;
  const c = flipX ? -c0 : c0, d = flipY ? -d0 : d0;
  const width = turns % 2 ? crop.height : crop.width;
  const height = turns % 2 ? crop.width : crop.height;
  const x = (a < 0 || c < 0 ? width : 0) - a * crop.x - c * crop.y;
  const y = (b < 0 || d < 0 ? height : 0) - b * crop.x - d * crop.y;

  return {
    width, height, matrix: [a, b, c, d, x, y] as const,
    sourcePoint: (point: PreviewPoint) => ({
      x: a * (point.x - x) + b * (point.y - y),
      y: c * (point.x - x) + d * (point.y - y),
    }),
    outputPoint: (point: PreviewPoint) => ({
      x: a * point.x + c * point.y + x, y: b * point.x + d * point.y + y,
    }),
  };
}

export function mapRect(rect: CropRect, map: (point: PreviewPoint) => PreviewPoint): CropRect {
  const a = map(rect);
  const b = map({ x: rect.x + rect.width, y: rect.y + rect.height });
  return {
    x: Math.min(a.x, b.x), y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y),
  };
}

export function backgroundRect(source: Dimensions, output: Dimensions, fit: 'cover' | 'contain') {
  const scaleX = output.width / source.width;
  const scaleY = output.height / source.height;
  const scale = fit === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
  const width = source.width * scale, height = source.height * scale;
  return { x: (output.width - width) / 2, y: (output.height - height) / 2, width, height };
}
