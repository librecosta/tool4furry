import { formatMessage } from '../../i18n/runtime';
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

function qrImageError(error: unknown) {
  switch (failureCode(error)) {
    case 'empty':
      return new LocalError("qr-code-generator.theSelectedImageIsEmpty");
    case 'bytes':
      return new LocalError("qr-code-generator.theImageFileMustBe20Mib");
    case 'dimensions':
      return new LocalError("qr-code-generator.useAnImageUpTo16Megapixels");
    case 'unsupported':
    case 'animated':
      return new LocalError("qr-code-generator.chooseAStaticPngJpegWebpOr");
    default:
      return new LocalError("qr-code-generator.theImageCouldNotBeReadTry");
  }
}

export function qrImageErrorLabel(error: unknown, locale: Locale) {
  const message = qrImageError(error);
  return formatMessage(locale, message.detail);
}
