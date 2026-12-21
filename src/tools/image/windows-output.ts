import { decodeChecked, encodeRenderedImage } from './browser-codec';
import { placement, centered } from './placement';
import { encodeBmp } from './bmp';
import { packIco, type IconImage, type IconSize } from './ico';
import { inspectImage } from './inspect-image';
import type { ImageLimits } from './limits';
import type { ImageResources } from './resources';
import { imageBudget, ImageFailure, type ImageSource } from './types';

type Settings = {
  format: 'bmp' | 'ico';
  jpegBackground: string;
  transparent?: boolean;
  cover?: boolean;
  sizes?: readonly IconSize[];
};

export async function encodeWindowsImage(
  source: ImageSource, settings: Settings, resources: ImageResources,
  limits: ImageLimits = imageBudget, signal?: AbortSignal,
) {
  const { width, height } = source;
  const bitmap = await decodeChecked(source.blob, source.info, resources, limits);
  const frames: IconImage[] = [];
  let bmp: Blob | undefined;
  try {
    for (const size of settings.format === 'ico' ? settings.sizes ?? [] : [undefined]) {
      signal?.throwIfAborted();
      const w = size ?? width, h = size ?? height;
      const canvas = resources.canvas(w, h);
      try {
        const ctx = canvas.getContext('2d', { willReadFrequently: !size });
        if (!ctx) throw new ImageFailure('encode');
        if (!settings.transparent) {
          ctx.fillStyle = settings.jpegBackground;
          ctx.fillRect(0, 0, w, h);
        }
        if (!size) {
          ctx.drawImage(bitmap, 0, 0);
          bmp = encodeBmp(ctx, w, h, !!settings.transparent);
        } else {
          const { source: s, destination: d } = placement({ x: 0, y: 0, width, height }, { width: w, height: h },
            { fit: settings.cover ? 'fill' : 'fit', focus: centered, noUpscale: false, padding: 0 });
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(bitmap, s.x, s.y, s.width, s.height, d.x, d.y, d.width, d.height);
          const png = await encodeRenderedImage(canvas, { width: w, height: h, format: 'png', quality: 100 }, resources, limits);
          frames.push({ size, png: new Uint8Array(await png.arrayBuffer()) });
        }
      } finally { if (canvas.width) resources.release(canvas); }
    }
  } finally { resources.close(bitmap); }
  signal?.throwIfAborted();
  if (!bmp) return packIco(frames);
  const info = await inspectImage(bmp, limits.pixels * 4 + 1024, limits);
  if (info.format !== 'bmp' || info.width !== width || info.height !== height) throw new ImageFailure('output');
  resources.close(await decodeChecked(bmp, info, resources, limits));
  return bmp;
}
