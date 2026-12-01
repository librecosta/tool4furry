import { getDevCandidateLocales, getRegion, regions, unprefixedRouteSegments, type Region } from '../config/region';
import { localeIds, locales, type Locale } from './locale-registry';

export { isLocale, localeIds, locales, type FontProfile, type Locale } from './locale-registry';
export type { PublishedLocale } from '../config/region';

export const defaultLocale = (region: Region) => regions[region].defaultLocale;
const registeredPrefixes = new Set<string>(localeIds.map(id => locales[id].prefix));

export function localeMetadata(region: Region, locale: Locale) {
  const metadata = locales[locale];
  return { ...metadata, ...getRegion(region).localeOverrides?.[locale] };
}

export function publishedLocales(region: Region): readonly Locale[] {
  return getRegion(region).publishedLocales;
}

export interface LocalePreview {
  dev: boolean;
  locales: readonly Locale[];
  showOptions?: 'current' | 'all';
}

function routeLocales(region: Region, preview?: LocalePreview) {
  const published = publishedLocales(region);
  const candidates = preview?.dev ? getDevCandidateLocales(region).filter(locale => preview.locales.includes(locale)) : [];
  return localeIds.filter(locale => published.includes(locale) || candidates.includes(locale));
}

/** Only an explicit DEV request can add a candidate; the default locale never takes a prefix. */
export function localePaths(region: Region, preview?: LocalePreview) {
  return routeLocales(region, preview).map(locale => ({
    params: { locale: locale === defaultLocale(region) ? undefined : locales[locale].prefix },
    props: { locale },
  }));
}

export function localeCandidatePaths(region: Region, dev: boolean) {
  if (!dev) return [];
  return getDevCandidateLocales(region).map(locale => ({
    params: { prefix: locales[locale].prefix },
    props: { locale },
  }));
}

export function localizedPath(path: string, region: Region, locale: Locale) {
  return path.startsWith('/') && !path.startsWith('//') && locale !== defaultLocale(region)
    ? `/${locales[locale].prefix}${path}` : path;
}

export function parseLocalePath(urlPath: string, region: Region, preview?: LocalePreview) {
  const path = urlPath.split(/[?#]/, 1)[0];
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\'))
    return { path, locale: null, valid: false } as const;
  const prefix = /^\/([^/]+)/.exec(path)?.[1];
  if (!prefix || unprefixedRouteSegments.has(prefix)) return { path, locale: defaultLocale(region), valid: true } as const;
  const locale = routeLocales(region, preview).find(id => locales[id].prefix === prefix);
  if (!locale || locale === defaultLocale(region)) return { path, locale: null, valid: false } as const;
  const localPath = path.slice(prefix.length + 1) || '/';
  const segment = /^\/([^/]+)/.exec(localPath)?.[1];
  if (localPath.startsWith('//') || (segment && registeredPrefixes.has(segment)))
    return { path, locale: null, valid: false } as const;
  return { path: localPath, locale, valid: true } as const;
}
