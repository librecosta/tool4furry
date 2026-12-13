import type { Locale } from '../../src/i18n/locale';
import { projectMessages, type TranslationOverrides } from '../../src/i18n/projection';
import { installMessages } from '../../src/i18n/runtime';
import type { MessageSource } from '../../src/i18n/translator';

interface Messages {
  en: MessageSource;
  translations: Readonly<Partial<Record<Locale, TranslationOverrides>>>;
}

export function installTestMessages(resources: readonly Messages[], locales: readonly Locale[] = ['en']) {
  for (const locale of locales) {
    const projections = resources.map(({ en, translations }) => projectMessages(en, translations[locale], locale).projection);
    installMessages(locale, Object.assign({}, ...projections));
  }
}
