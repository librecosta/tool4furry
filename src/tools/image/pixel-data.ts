import { decodeChecked } from './browser-codec';
import { desktopImageLimits } from './limits';
import { ImageResources } from './resources';
import { mime, type ImageSource } from './types';
import type { PreviewSize as Size } from './preview-geometry';

async function nativePixelData(source: ImageSource, signal: AbortSignal) {
  const type = mime[source.info.format];
  if (source.info.orientation !== 1 || typeof ImageDecoder === 'undefined' || !await ImageDecoder.isTypeSupported(type)) return;
  signal.throwIfAborted();
  const decoder = new ImageDecoder({ type, data: source.blob.stream(), preferAnimation: false });
  let closed = false;
  const stop = () => { if (!closed) { decoder.close(); closed = true; } };
  signal.addEventListener('abort', stop, { once: true });
  try {
    const { image } = await decoder.decode({ frameIndex: 0 });
    try {
      const rect = image.visibleRect;
      if (rect?.width !== source.width || rect.height !== source.height || image.displayWidth !== source.width || image.displayHeight !== source.height) return;
      const data = new Uint8ClampedArray(source.width * source.height * 4);
      // Requesting a format conversion can round translucent colors even
      // when the decoder already returned straight sRGB pixels.
      const { primaries, transfer } = image.colorSpace;
      if ((image.format === 'RGBA' || image.format === 'BGRA') && primaries === 'bt709' && transfer === 'iec61966-2-1') {
        await image.copyTo(data, { rect });
        if (image.format === 'BGRA') {
          for (let i = 0; i < data.length; i += 4) {
            const blue = data[i];
            data[i] = data[i + 2];
            data[i + 2] = blue;
          }
        }
      } else {
        await image.copyTo(data, { format: 'RGBA', colorSpace: 'srgb', rect });
      }
      signal.throwIfAborted();
      return new ImageData(data, source.width, source.height);
    } finally { image.close(); }
  } catch {
    signal.throwIfAborted();
    return undefined;
  } finally {
    signal.removeEventListener('abort', stop);
    stop();
  }
}

export async function pixelData(source: ImageSource, size: Size, signal: AbortSignal, exact = false) {
  if (exact) {
    const pixels = await nativePixelData(source, signal);
    if (pixels) return pixels;
  }
  const resources = new ImageResources();
  const bitmap = await decodeChecked(source.blob, source.info, resources, desktopImageLimits);
  const canvas = resources.canvas(size.width, size.height);
  try {
    signal.throwIfAborted();
    const ctx = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.imageSmoothingEnabled = size.width !== source.width || size.height !== source.height;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, size.width, size.height);
    return ctx.getImageData(0, 0, size.width, size.height);
  } finally {
    resources.release(canvas);
    resources.close(bitmap);
  }
}
