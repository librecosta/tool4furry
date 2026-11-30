import { LocalError } from '../../general/bounds';
import { ImageResources } from '../../image/resources';
import { decodeQrImage, qrImageError } from '../qr-image';
import { readQrPixels } from '../verification/scan';

const maxScanEdge = 1600;

export async function readQrImageContent(file: File, signal: AbortSignal) {
  const resources = new ImageResources();
  const bitmap = await decodeQrImage(file, resources, signal).catch(error => {
    signal.throwIfAborted();
    throw qrImageError(error);
  });
  let pixels: ImageData;
  try {
    const ratio = Math.min(1, maxScanEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * ratio));
    const height = Math.max(1, Math.round(bitmap.height * ratio));
    const canvas = resources.canvas(width, height);
    try {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0, width, height);
      pixels = context.getImageData(0, 0, width, height);
    } catch (error) {
      throw qrImageError(error);
    } finally {
      resources.release(canvas);
    }
  } finally {
    resources.close(bitmap);
  }
  try {
    return await readQrPixels(pixels, signal);
  } catch {
    signal.throwIfAborted();
    throw new LocalError('未能从图片读出 UTF-8 二维码内容。请换一张清晰的图片。', 'No UTF-8 QR content could be read. Try a clearer image.');
  }
}
