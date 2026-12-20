import type { PreviewPoint } from './preview-geometry';
import { fullCrop, type CropRect, type Size } from '../image-resize-crop/geometry';

export type Mask = Uint8ClampedArray<ArrayBuffer>;
export type Brush = { size: number; hardness: number; restore: boolean };
export type MaskDirection = 'erase' | 'restore';
const tileSize = 64;
export type MaskTile = { key: number; rect: CropRect; values: Mask };

export function tileRect(size: Size, x: number, y: number) {
  const left = Math.floor(x / tileSize) * tileSize, top = Math.floor(y / tileSize) * tileSize;
  return { key: top / tileSize * Math.ceil(size.width / tileSize) + left / tileSize,
    rect: { x: left, y: top, width: Math.min(tileSize, size.width - left), height: Math.min(tileSize, size.height - top) } };
}

export function readMaskTile(mask: Mask | Uint8Array, stride: number, { key, rect }: Pick<MaskTile, 'key' | 'rect'>): MaskTile {
  const values = new Uint8ClampedArray(rect.width * rect.height);
  for (let row = 0; row < rect.height; row++) {
    const start = (rect.y + row) * stride + rect.x;
    values.set(mask.subarray(start, start + rect.width), row * rect.width);
  }
  return { key, rect, values };
}

export function writeMaskTile(mask: Mask | Uint8Array, stride: number, { rect, values }: MaskTile) {
  for (let row = 0; row < rect.height; row++) {
    const start = row * rect.width;
    mask.set(values.subarray(start, start + rect.width), (rect.y + row) * stride + rect.x);
  }
}

export function changedMaskTiles(before: Mask, after: Mask, size: Size, crop = fullCrop(size)) {
  const changed: MaskTile[] = [];
  for (let y = Math.floor(crop.y / tileSize) * tileSize; y < crop.y + crop.height; y += tileSize) {
    for (let x = Math.floor(crop.x / tileSize) * tileSize; x < crop.x + crop.width; x += tileSize) {
      const tile = tileRect(size, x, y);
      const { width, height } = tile.rect;
      let differs = false;
      for (let row = y; row < y + height && !differs; row++) {
        const start = row * size.width + x;
        for (let i = start; i < start + width; i++) {
          if (before[i] !== after[i]) { differs = true; break; }
        }
      }
      if (differs) changed.push(readMaskTile(after, size.width, tile));
    }
  }
  return changed;
}

export class MaskStroke {
  private original = new Map<number, MaskTile>();

  constructor(private mask: Mask, private size: Size) {}

  get changed() { return this.original.size > 0; }

  paint(a: PreviewPoint, b: PreviewPoint, brush: Brush, crop: CropRect) {
    const width = this.size.width;
    const stride = Math.ceil(width / tileSize);
    let changed = false;
    const rect = brushSegment(a, b, brush, crop, (x, y, strength) => {
      const index = y * width + x;
      const column = Math.floor(x / tileSize), row = Math.floor(y / tileSize);
      const key = row * stride + column;
      const tile = this.original.get(key);
      const before = tile ? tile.values[(y - tile.rect.y) * tile.rect.width + x - tile.rect.x] : this.mask[index];
      const value = brush.restore ? Math.round(before + (255 - before) * strength) : Math.round(before * (1 - strength));
      if (brush.restore ? value <= this.mask[index] : value >= this.mask[index]) return;
      if (!tile) this.original.set(key, readMaskTile(this.mask, width, tileRect(this.size, x, y)));
      this.mask[index] = value;
      changed = true;
    });
    return changed ? rect : undefined;
  }

  finish(commit: boolean) {
    const tiles = [...this.original.values()];
    if (!commit) {
      for (const tile of tiles) writeMaskTile(this.mask, this.size.width, tile);
    }
    return tiles;
  }
}
export const effectiveAlpha = (source: number, mask: number) => Math.round(source * mask / 255);

export function unionRect(a: CropRect | undefined, b: CropRect): CropRect {
  if (!a) return b;
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
}

export function brushSegment(a: PreviewPoint, b: PreviewPoint, brush: Brush, crop: CropRect,
  dab: (x: number, y: number, strength: number) => void): CropRect {
  const radius = brush.size / 2;
  const core = Math.max(0, radius * brush.hardness / 100 - 0.5);
  const edge = radius + 0.5;
  const left = Math.max(crop.x, Math.floor(Math.min(a.x, b.x) - edge));
  const top = Math.max(crop.y, Math.floor(Math.min(a.y, b.y) - edge));
  const right = Math.min(crop.x + crop.width, Math.ceil(Math.max(a.x, b.x) + edge));
  const bottom = Math.min(crop.y + crop.height, Math.ceil(Math.max(a.y, b.y) + edge));
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = dx * dx + dy * dy;
  for (let y = top; y < bottom; y++) {
    const py = y + 0.5 - a.y;
    // Restrict a long diagonal to the portion of the segment near this scanline.
    const timeA = dy ? Math.max(0, Math.min(1, (py - edge) / dy)) : 0;
    const timeB = dy ? Math.max(0, Math.min(1, (py + edge) / dy)) : 1;
    const xA = a.x + timeA * dx, xB = a.x + timeB * dx;
    const start = Math.max(left, Math.floor(Math.min(xA, xB) - edge));
    const end = Math.min(right, Math.ceil(Math.max(xA, xB) + edge));
    for (let x = start; x < end; x++) {
      const px = x + 0.5 - a.x;
      const t = length ? Math.max(0, Math.min(1, (px * dx + py * dy) / length)) : 0;
      const distance = Math.sqrt((px - t * dx) ** 2 + (py - t * dy) ** 2);
      if (distance < edge) dab(x, y, Math.min(1, (edge - distance) / (edge - core)));
    }
  }
  return { x: left, y: top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

export function adjustMask(mask: Mask, amount: number): Mask {
  const gamma = 2 ** (-amount / 40);
  const levels = Uint8ClampedArray.from({ length: 256 }, (_, alpha) => 255 * (alpha / 255) ** gamma);
  const result = new Uint8ClampedArray(mask.length);
  for (let i = 0; i < mask.length; i++) result[i] = levels[mask[i]];
  return result;
}

export function editMaskByColor(mask: Mask, pixels: Uint8ClampedArray, width: number,
  { seed, tolerance, connected, direction, crop = fullCrop({ width, height: mask.length / width }) }:
  { seed: number; tolerance: number; connected: boolean; direction: MaskDirection; crop?: CropRect }): Mask {
  const result = mask.slice();
  const offset = seed * 4;
  if (!pixels[offset + 3]) return result;
  const r = pixels[offset], g = pixels[offset + 1], b = pixels[offset + 2];
  const limit = tolerance * Math.sqrt(3 * 255 ** 2) / 100;
  const cutoff = limit * limit;
  const feather = Math.min(16, limit / 2);
  const core = (limit - feather) ** 2;
  const apply = (index: number) => {
    const at = index * 4;
    if (!pixels[at + 3]) return false;
    const distance = (pixels[at] - r) ** 2 + (pixels[at + 1] - g) ** 2 + (pixels[at + 2] - b) ** 2;
    if (distance > cutoff) return false;
    const weight = distance <= core ? 1 : (limit - Math.sqrt(distance)) / feather;
    const value = mask[index];
    result[index] = direction === 'restore' ? value + (255 - value) * weight : value * (1 - weight);
    return true;
  };
  if (!connected) {
    for (let y = crop.y; y < crop.y + crop.height; y++) {
      for (let x = crop.x; x < crop.x + crop.width; x++) apply(y * width + x);
    }
    return result;
  }

  const visited = new Uint8Array(mask.length);
  const queue = new Uint32Array(mask.length);
  let tail = 0;
  const visit = (index: number) => {
    if (visited[index]) return;
    visited[index] = 1;
    if (apply(index)) queue[tail++] = index;
  };
  visit(seed);
  for (let head = 0; head < tail; head++) {
    const at = queue[head];
    const column = at % width;
    if (column > crop.x) visit(at - 1);
    if (column < crop.x + crop.width - 1) visit(at + 1);
    if (at >= (crop.y + 1) * width) visit(at - width);
    if (at < (crop.y + crop.height - 1) * width) visit(at + width);
  }
  return result;
}

export function alphaBounds(mask: Mask | Uint8Array, sourceAlpha: Mask | undefined, width: number, crop: CropRect): CropRect | undefined {
  let xMin = crop.x + crop.width, yMin = crop.y + crop.height, xMax = -1, yMax = -1;
  for (let y = crop.y; y < crop.y + crop.height; y++) {
    for (let x = crop.x; x < crop.x + crop.width; x++) {
      const index = y * width + x;
      if (!mask[index] || (sourceAlpha && !effectiveAlpha(sourceAlpha[index], mask[index]))) continue;
      xMin = Math.min(xMin, x);
      yMin = Math.min(yMin, y);
      xMax = Math.max(xMax, x);
      yMax = y;
    }
  }
  if (xMax >= 0) return { x: xMin, y: yMin, width: xMax - xMin + 1, height: yMax - yMin + 1 };
}
