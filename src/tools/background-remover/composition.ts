import type { Orientation } from '../image/orientation';
import { fullCrop } from '../image-resize-crop/geometry';
import type { Dimensions } from './protocol';

export type OutputBackground =
  | { kind: 'transparent' }
  | { kind: 'solid'; color: string }
  | { kind: 'blur'; radius: number }
  | { kind: 'image'; file: File; fit: 'cover' | 'contain' };

export type Composition = Orientation & {
  background: OutputBackground;
};

export const initialComposition = (size: Dimensions): Composition => ({
  crop: fullCrop(size), turns: 0, flipX: false, flipY: false, background: { kind: 'transparent' },
});

export function backgroundRect(source: Dimensions, output: Dimensions, fit: 'cover' | 'contain') {
  const scaleX = output.width / source.width;
  const scaleY = output.height / source.height;
  const scale = fit === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
  const width = source.width * scale, height = source.height * scale;
  return { x: (output.width - width) / 2, y: (output.height - height) / 2, width, height };
}
