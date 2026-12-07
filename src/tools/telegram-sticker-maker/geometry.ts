import type { CropRect, Size } from '../image-resize-crop/geometry';
import { stickerTargets, StickerFailure, type StickerComposition, type StickerTarget } from './spec';

export function alphaBounds(
  pixels: ImageData, threshold: number, mask?: Uint8ClampedArray,
  maskStart = 0, maskStride = pixels.width,
): CropRect | undefined {
  const { data, width, height } = pixels;
  let left = width, right = -1, top = height, bottom = -1;
  for (let y = 0; y < height; y++) {
    let maskIndex = maskStart + y * maskStride;
    for (let x = 0; x < width; x++, maskIndex++) {
      const channel = (y * width + x) * 4 + 3;
      if (mask) data[channel] = Math.round(data[channel] * mask[maskIndex] / 255);
      if (data[channel] < threshold) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right >= 0) return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

export function effectExtents({ outline, shadow }: StickerComposition) {
  const stroke = outline.enabled ? Math.round(outline.width) : 0;
  const cast = shadow.enabled && shadow.opacity > 0;
  const blur = cast ? Math.round(shadow.blur) : 0;
  const dx = cast ? Math.round(shadow.x) : 0;
  const dy = cast ? Math.round(shadow.y) : 0;
  if (stroke < 0 || blur < 0) throw new StickerFailure('composition', 'Effect radii must be non-negative.');
  const spread = stroke + 3 * blur;
  return {
    stroke, cast, blur, dx, dy,
    left: cast ? Math.max(stroke, spread - dx) : stroke,
    top: cast ? Math.max(stroke, spread - dy) : stroke,
    right: cast ? Math.max(stroke, spread + dx) : stroke,
    bottom: cast ? Math.max(stroke, spread + dy) : stroke,
  };
}

export function stickerLayout(source: Size, target: StickerTarget, settings: StickerComposition, pixelAlignment = 1) {
  const { edge } = stickerTargets[target];
  const { position, padding } = settings;
  if (![position.x, position.y, padding, settings.shadow.opacity].every(value => value >= 0 && value <= 1)) {
    throw new StickerFailure('composition', 'Padding, position and shadow opacity must be between 0 and 1.');
  }
  const effects = effectExtents(settings);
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
    x: left + Math.max(0, width - left - right - drawWidth) * position.x,
    y: top + Math.max(0, height - top - bottom - drawHeight) * position.y,
  };
}
