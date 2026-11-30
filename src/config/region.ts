import { localeIds, locales, isLocale, type Locale } from '../i18n/locale-registry';

interface RegionSpec {
  origin: string;
  defaultLocale: Locale;
  targetLocales: readonly Locale[];
  reviewedLocales: readonly Locale[];
  publishedLocales: readonly Locale[];
  devCandidateLocales: readonly Locale[];
  localeOverrides?: Partial<Record<Locale, { htmlLang?: string; hreflang?: string }>>;
}

export const regions = {
  cn: {
    origin: 'https://tool4furry.cn',
    defaultLocale: 'zh',
    targetLocales: ['zh', 'en'],
    reviewedLocales: ['zh', 'en'],
    publishedLocales: ['zh', 'en'],
    devCandidateLocales: [],
    localeOverrides: { zh: { htmlLang: 'zh-CN', hreflang: 'zh-CN' }, en: { hreflang: 'en-CN' } },
  },
  global: {
    origin: 'https://tool4furry.com',
    defaultLocale: 'en',
    targetLocales: ['en', 'zh', 'zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr'],
    reviewedLocales: ['en', 'zh'],
    publishedLocales: ['en', 'zh'],
    devCandidateLocales: ['zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr'],
  },
} as const satisfies Record<string, RegionSpec>;

export type Region = keyof typeof regions;
export const regionIds = Object.keys(regions) as readonly Region[];
export type PublishedLocale = (typeof regions)[Region]['publishedLocales'][number];

export function parseRegion(value: string | undefined): Region {
  if (value === undefined || value === 'cn') return 'cn';
  if (value === 'global') return 'global';
  throw new Error(`Unsupported SITE_REGION: ${value}`);
}

export function getRegion(region: Region): RegionSpec {
  return regions[region];
}

// A locale prefix may never occupy an existing unprefixed route segment.
export const unprefixedRouteSegments = new Set(['about', 'privacy', 'terms', 'tools', 'lab', '404', '404.html']);

export function assertLocaleConfiguration(configuration: Readonly<Record<Region, RegionSpec>> = regions) {
  const prefixes = new Set<string>();
  const origins = new Set<string>();
  const publishedTags = new Set<string>();
  for (const id of localeIds) {
    const { prefix, htmlLang, hreflang, intlLocale, ogLocale } = locales[id];
    if (!/^[a-z]{2,3}(?:-[a-z0-9]+)*$/.test(prefix) || prefixes.has(prefix) || unprefixedRouteSegments.has(prefix))
      throw new Error(`Invalid or duplicate URL prefix for ${id}: ${prefix}`);
    for (const tag of [id, htmlLang, hreflang, intlLocale]) {
      if (Intl.getCanonicalLocales(tag)[0] !== tag) throw new Error(`Noncanonical locale tag for ${id}: ${tag}`);
    }
    if (!/^[a-z]{2,3}_[A-Z]{2}$/.test(ogLocale)) throw new Error(`Invalid Open Graph locale for ${id}: ${ogLocale}`);
    prefixes.add(prefix);
  }
  for (const [id, spec] of Object.entries(configuration)) {
    const url = new URL(spec.origin);
    if (url.protocol !== 'https:' || url.port || url.origin !== spec.origin || origins.has(spec.origin))
      throw new Error(`Invalid or duplicate region origin: ${id}`);
    origins.add(spec.origin);
    for (const group of [spec.targetLocales, spec.reviewedLocales, spec.publishedLocales, spec.devCandidateLocales]) {
      if (new Set(group).size !== group.length || group.some(locale => !isLocale(locale)))
        throw new Error(`Invalid or duplicate language in region: ${id}`);
    }
    if (!spec.reviewedLocales.every(locale => spec.targetLocales.includes(locale)) ||
      !spec.publishedLocales.every(locale => spec.reviewedLocales.includes(locale)) ||
      !spec.publishedLocales.includes(spec.defaultLocale) ||
      !spec.devCandidateLocales.every(locale => spec.targetLocales.includes(locale) && !spec.publishedLocales.includes(locale)))
      throw new Error(`Invalid language qualification in region: ${id}`);
    for (const [locale, overrides] of Object.entries(spec.localeOverrides ?? {})) {
      if (!isLocale(locale) || !spec.targetLocales.includes(locale)) throw new Error(`Unknown locale override in region: ${id}/${locale}`);
      for (const tag of [overrides.htmlLang, overrides.hreflang]) {
        if (tag && Intl.getCanonicalLocales(tag)[0] !== tag) throw new Error(`Invalid locale override in region: ${id}/${locale}`);
      }
    }
    for (const locale of spec.publishedLocales) {
      const tag = spec.localeOverrides?.[locale]?.hreflang ?? locales[locale].hreflang;
      if (publishedTags.has(tag)) throw new Error(`Duplicate published hreflang: ${tag}`);
      publishedTags.add(tag);
    }
  }
}

export { devOrigins } from './dev-origins.mjs';
