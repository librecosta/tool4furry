import { frameFor } from '../image/orientation';
import type { CropRect } from '../image-resize-crop/geometry';
import { stickerEffects, surface } from './alpha-effects';
import { stickerLayout } from './geometry';
import type { StickerComposition, StickerTarget } from './spec';

export function stickerProjection(region: CropRect, target: StickerTarget, settings: StickerComposition, pixelAlignment = 1) {
  const frame = frameFor({ ...settings, crop: region });
  const layout = stickerLayout(frame, target, settings, pixelAlignment);
  const foreground = surface(layout.width, layout.height);
  const effects = stickerEffects(foreground, settings, layout.effects);
  const [a, b, c, d, x, y] = frame.matrix;
  foreground.imageSmoothingQuality = 'high';
  return {
    width: layout.width, height: layout.height,
    render(source: CanvasImageSource) {
      foreground.resetTransform();
      foreground.clearRect(0, 0, layout.width, layout.height);
      foreground.setTransform(a * layout.scale, b * layout.scale, c * layout.scale, d * layout.scale,
        layout.x + x * layout.scale, layout.y + y * layout.scale);
      foreground.drawImage(source, region.x, region.y, region.width, region.height,
        region.x, region.y, region.width, region.height);
      return effects.render();
    },
    close() {
      effects.close?.();
      foreground.canvas.width = foreground.canvas.height = 0;
    },
  };
}

export function unionBounds(a: CropRect | undefined, b: CropRect | undefined): CropRect | undefined {
  if (!a || !b) return a ?? b;
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
}
