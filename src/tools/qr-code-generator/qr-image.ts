import { formatMessage } from '../../i18n/runtime';
import type { Locale } from '../../i18n/locale';
import { LocalError } from '../general/bounds';
import { decodeChecked, readStill } from '../image/browser-codec';
export { imageAccept as qrImageAccept } from '../image/formats';
import type { ImageResources } from '../image/resources';
import { failureCode, imageBudget } from '../image/types';

export const qrImageLimits = imageBudget;
export async function decodeQrImage(blob: Blob, resources: ImageResources, signal: AbortSignal) {
  signal.throwIfAborted();
  const source = await readStill(blob, qrImageLimits);
  signal.throwIfAborted();
  const bitmap = await decodeChecked(source.blob, source.info, resources, qrImageLimits);
  if (signal.aborted) {
    resources.close(bitmap);
    signal.throwIfAborted();
  }
  return { bitmap, firstFrame: !!source.info.firstFrame };
}

function qrImageError(error: unknown) {
  switch (failureCode(error)) {
    case 'heif': return new LocalError('image.heif');
    case 'empty':
      return new LocalError("qr-code-generator.theSelectedImageIsEmpty");
    case 'bytes':
      return new LocalError("qr-code-generator.theImageFileMustBe20Mib");
    case 'dimensions':
      return new LocalError("qr-code-generator.useAnImageUpTo16Megapixels");
    case 'unsupported': return new LocalError('general.unsupportedFileType');
    case 'animated': return new LocalError('image.animated');
    default:
      return new LocalError("qr-code-generator.theImageCouldNotBeReadTry");
  }
}

export function qrImageErrorLabel(error: unknown, locale: Locale) {
  const message = qrImageError(error);
  return formatMessage(locale, message.detail);
}
