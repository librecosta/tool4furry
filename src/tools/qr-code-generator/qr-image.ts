import type { Locale } from '../../i18n/locale';
import { LocalError } from '../general/bounds';
import { decodeChecked } from '../image/browser-codec';
import { inspectImage } from '../image/inspect-image';
import type { ImageResources } from '../image/resources';
import { failureCode, imageBudget, mime } from '../image/types';

export const qrImageLimits = imageBudget;
export const qrImageAccept = `.png,.jpg,.jpeg,.webp,.avif,${Object.values(mime).join(',')}`;

export async function decodeQrImage(blob: Blob, resources: ImageResources, signal: AbortSignal) {
  signal.throwIfAborted();
  const info = await inspectImage(blob, qrImageLimits.bytes, qrImageLimits);
  signal.throwIfAborted();
  const bitmap = await decodeChecked(blob.slice(0, blob.size, mime[info.format]), info, resources, qrImageLimits);
  if (signal.aborted) {
    resources.close(bitmap);
    signal.throwIfAborted();
  }
  return bitmap;
}

export function qrImageError(error: unknown) {
  switch (failureCode(error)) {
    case 'empty':
      return new LocalError('所选图片为空。', 'The selected image is empty.');
    case 'bytes':
      return new LocalError('图片文件不得超过 20 MiB。', 'The image file must be 20 MiB or smaller.');
    case 'dimensions':
      return new LocalError('图片不得超过 1600 万像素，最长边为 8192 px。', 'Use an image up to 16 megapixels with edges up to 8,192 px.');
    case 'unsupported':
    case 'animated':
      return new LocalError('请选择静态 PNG、JPEG、WebP 或 AVIF。', 'Choose a static PNG, JPEG, WebP or AVIF image.');
    default:
      return new LocalError('无法读取图片。请重试或换一张图片。', 'The image could not be read. Try again or choose another image.');
  }
}

export function qrImageErrorLabel(error: unknown, locale: Locale) {
  const message = qrImageError(error);
  return locale === 'zh' ? message.zh : message.en;
}
