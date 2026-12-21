import type { Locale } from '../../i18n/locale';
import { translate } from '../../i18n/runtime';

export function FirstFrame({ locale, active }: { locale: Locale; active: boolean }) {
  return active ? <small role="status">{translate(locale, 'image.firstFrame')}</small> : null;
}

export function intakeError(locale: Locale, code?: string) {
  if (code === 'heif') return translate(locale, 'image.heif');
  if (code === 'dimensions') return translate(locale, 'image.dimensions');
  if (code === 'animated') return translate(locale, 'image.animated');
  if (code === 'decode') return translate(locale, 'image.decode');
  if (code === 'bytes') return translate(locale, 'general.fileIsTooLarge');
  if (code === 'unsupported') return translate(locale, 'general.unsupportedFileType');
}
