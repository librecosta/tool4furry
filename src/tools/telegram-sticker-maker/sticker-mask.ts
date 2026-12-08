import { createInitialMask } from '../background-remover/mask';
import type { Model, Probability } from '../background-remover/protocol';
import { writeMaskTile, type MaskTile } from '../image/mask-edits';
import type { Size } from '../image-resize-crop/geometry';

export type MaskPixels = { initial?: { model: Model; probability: Probability }; tiles: ReadonlyMap<number, MaskTile> };

export function stickerMaskPixels(size: Size, { initial, tiles }: MaskPixels) {
  const mask = initial ? createInitialMask(size, initial.probability, initial.model)
    : new Uint8ClampedArray(size.width * size.height).fill(255);
  for (const tile of tiles.values()) writeMaskTile(mask, size.width, tile);
  return mask;
}
