import { effectiveAlpha } from '../image/mask-edits';
import type { CropRect, Size } from '../image-resize-crop/geometry';
import { defaultStickerTarget, stickerTargets, StickerFailure, type StickerComposition, type StickerTarget } from './spec';

export function alphaBounds(
  pixels: ImageData, mask?: Uint8ClampedArray,
  maskStart = 0, maskStride = pixels.width,
): CropRect | undefined {
  const { data, width, height } = pixels;
  let left = width, right = -1, top = height, bottom = -1;
  for (let y = 0; y < height; y++) {
    let maskIndex = maskStart + y * maskStride;
    for (let x = 0; x < width; x++, maskIndex++) {
      const channel = (y * width + x) * 4 + 3;
      if (mask) data[channel] = effectiveAlpha(data[channel], mask[maskIndex]);
      if (data[channel] < 1) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right >= 0) return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

export function effectExtents({ outline, shadow }: StickerComposition, target: StickerTarget) {
  const scale = stickerTargets[target].edge / stickerTargets[defaultStickerTarget].edge;
  const stroke = outline.enabled ? Math.round(outline.width * scale) : 0;
  const cast = shadow.enabled && shadow.opacity > 0;
  const blur = cast ? Math.round(5 * scale) : 0;
  const dy = cast ? Math.round(4 * scale) : 0;
  if (stroke < 0) throw new StickerFailure('composition', 'Outline width must be non-negative.');
  // The three box passes spread by three times the blur radius.
  const spread = stroke + 3 * blur;
  return { stroke, cast, blur, dy, left: spread, right: spread, top: Math.max(stroke, spread - dy), bottom: spread + dy };
}

export function stickerLayout(source: Size, target: StickerTarget, settings: StickerComposition, pixelAlignment = 1) {
  const { edge } = stickerTargets[target];
  const { padding } = settings;
  if (![padding, settings.shadow.opacity].every(value => value >= 0 && value <= 1)) {
    throw new StickerFailure('composition', 'Padding and shadow opacity must be between 0 and 1.');
  }
  const effects = effectExtents(settings, target);
  const margin = Math.ceil(edge * padding);
  const left = margin + effects.left, right = margin + effects.right;
  const top = margin + effects.top, bottom = margin + effects.bottom;
  const fitX = (edge - left - right) / source.width;
  const fitY = (edge - top - bottom) / source.height;
  const scale = Math.min(fitX, fitY);
  if (!(scale > 0)) throw new StickerFailure('composition', 'The padding and effects do not fit the output.');
  const drawWidth = source.width * scale, drawHeight = source.height * scale;
  const square = target !== 'sticker' || settings.square;
  const align = (size: number) => Math.min(edge, Math.ceil(size / pixelAlignment) * pixelAlignment);
  const width = square || fitX <= fitY ? edge : align(left + drawWidth + right);
  const height = square || fitY <= fitX ? edge : align(top + drawHeight + bottom);
  return {
    width, height, drawWidth, drawHeight, scale, effects,
    x: left + Math.max(0, width - left - right - drawWidth) / 2,
    y: top + Math.max(0, height - top - bottom - drawHeight) / 2,
  };
}
