export const supplementalFontProfileIds = ['tc', 'jp', 'kr', 'cyrillic'] as const;
export type FontProfile = 'latin' | 'sc' | typeof supplementalFontProfileIds[number];

export function hasSupplementalFontProfile(profile: FontProfile) {
  return supplementalFontProfileIds.some(id => id === profile);
}

interface LocaleSpec {
  nativeName: string;
  abbreviation: string;
  prefix: string;
  htmlLang: string;
  hreflang: string;
  intlLocale: string;
  ogLocale: string;
  direction: 'ltr' | 'rtl';
  fontProfile: FontProfile;
}

export const locales = {
  zh: { nativeName: '简体中文', abbreviation: '中', prefix: 'zh', htmlLang: 'zh-Hans', hreflang: 'zh-Hans', intlLocale: 'zh-CN', ogLocale: 'zh_CN', direction: 'ltr', fontProfile: 'sc' },
  en: { nativeName: 'English', abbreviation: 'EN', prefix: 'en', htmlLang: 'en', hreflang: 'en', intlLocale: 'en', ogLocale: 'en_US', direction: 'ltr', fontProfile: 'latin' },
  'zh-Hant': { nativeName: '繁體中文', abbreviation: '繁', prefix: 'zh-hant', htmlLang: 'zh-Hant', hreflang: 'zh-Hant', intlLocale: 'zh-Hant', ogLocale: 'zh_TW', direction: 'ltr', fontProfile: 'tc' },
  ja: { nativeName: '日本語', abbreviation: 'JA', prefix: 'ja', htmlLang: 'ja', hreflang: 'ja', intlLocale: 'ja-JP', ogLocale: 'ja_JP', direction: 'ltr', fontProfile: 'jp' },
  ko: { nativeName: '한국어', abbreviation: 'KO', prefix: 'ko', htmlLang: 'ko', hreflang: 'ko', intlLocale: 'ko-KR', ogLocale: 'ko_KR', direction: 'ltr', fontProfile: 'kr' },
  es: { nativeName: 'Español', abbreviation: 'ES', prefix: 'es', htmlLang: 'es', hreflang: 'es', intlLocale: 'es', ogLocale: 'es_ES', direction: 'ltr', fontProfile: 'latin' },
  'pt-BR': { nativeName: 'Português', abbreviation: 'PT', prefix: 'pt', htmlLang: 'pt-BR', hreflang: 'pt-BR', intlLocale: 'pt-BR', ogLocale: 'pt_BR', direction: 'ltr', fontProfile: 'latin' },
  de: { nativeName: 'Deutsch', abbreviation: 'DE', prefix: 'de', htmlLang: 'de', hreflang: 'de', intlLocale: 'de', ogLocale: 'de_DE', direction: 'ltr', fontProfile: 'latin' },
  fr: { nativeName: 'Français', abbreviation: 'FR', prefix: 'fr', htmlLang: 'fr', hreflang: 'fr', intlLocale: 'fr', ogLocale: 'fr_FR', direction: 'ltr', fontProfile: 'latin' },
  ru: { nativeName: 'Русский', abbreviation: 'RU', prefix: 'ru', htmlLang: 'ru', hreflang: 'ru', intlLocale: 'ru-RU', ogLocale: 'ru_RU', direction: 'ltr', fontProfile: 'cyrillic' },
  it: { nativeName: 'Italiano', abbreviation: 'IT', prefix: 'it', htmlLang: 'it', hreflang: 'it', intlLocale: 'it-IT', ogLocale: 'it_IT', direction: 'ltr', fontProfile: 'latin' },
  nl: { nativeName: 'Nederlands', abbreviation: 'NL', prefix: 'nl', htmlLang: 'nl', hreflang: 'nl', intlLocale: 'nl-NL', ogLocale: 'nl_NL', direction: 'ltr', fontProfile: 'latin' },
  pl: { nativeName: 'Polski', abbreviation: 'PL', prefix: 'pl', htmlLang: 'pl', hreflang: 'pl', intlLocale: 'pl-PL', ogLocale: 'pl_PL', direction: 'ltr', fontProfile: 'latin' },
  tr: { nativeName: 'Türkçe', abbreviation: 'TR', prefix: 'tr', htmlLang: 'tr', hreflang: 'tr', intlLocale: 'tr-TR', ogLocale: 'tr_TR', direction: 'ltr', fontProfile: 'latin' },
  id: { nativeName: 'Bahasa Indonesia', abbreviation: 'ID', prefix: 'id', htmlLang: 'id', hreflang: 'id', intlLocale: 'id-ID', ogLocale: 'id_ID', direction: 'ltr', fontProfile: 'latin' },
} as const satisfies Readonly<Record<string, LocaleSpec>>;

export type Locale = keyof typeof locales;
export const localeIds = Object.keys(locales) as readonly Locale[];

export function isLocale(value: string): value is Locale {
  return Object.hasOwn(locales, value);
}
