import { devOrigins, regions, type Region } from '../config/region';
import { defaultLocale, localeMetadata, localePaths, localizedPath, publishedLocales, type Locale, type LocalePreview } from '../i18n/locale';
import { getSiteTranslator } from '../i18n/messages';
import { tools } from '../tools/registry';
import type { ToolDefinition } from '../tools/types';
import { pagePath, resolvePage, staticPages } from './page-variants';

interface LanguageOption {
  locale: Locale;
  href: string;
  hreflang: string;
  htmlLang: string;
  nativeName: string;
  abbreviation: string;
  current: boolean;
}

export interface LanguageMenuData {
  options: readonly LanguageOption[];
  region: {
    id: Region;
    href: string;
    locale: Locale;
    hreflang: string;
    nativeName: string;
    languageFallback: boolean;
    pageFallback: boolean;
  };
  currentLocale: Locale;
  abbreviation: string;
  nativeName: string;
  labels: {
    currentLanguage: string;
    switchLanguage: string;
    switchSite: string;
    regionName: string;
    regionFallback?: string;
  };
}

export function getLanguageMenu(pathname: string, source: Region, registry: readonly ToolDefinition[] = tools, dev = false, preview?: LocalePreview): LanguageMenuData {
  const { locale, page } = resolvePage(pathname, source, registry, dev, preview);
  const currentLocale = locale ?? defaultLocale(source);
  const samePath = page?.path ?? staticPages.catalog;
  const showCandidates = preview?.showOptions === 'all' ||
    (preview?.showOptions === 'current' && preview.locales.includes(currentLocale));
  const options = localePaths(source, showCandidates ? preview : undefined).map(({ props: { locale: id } }): LanguageOption => {
    const { nativeName, abbreviation, htmlLang, hreflang } = localeMetadata(source, id);
    return { locale: id, nativeName, abbreviation, htmlLang, hreflang, href: localizedPath(samePath, source, id), current: id === currentLocale };
  });
  const target: Region = source === 'cn' ? 'global' : 'cn';
  const targetLocale = publishedLocales(target).includes(currentLocale) ? currentLocale : defaultLocale(target);
  const targetPath = page && pagePath(page.key, target, registry);
  const targetMetadata = localeMetadata(target, targetLocale);
  const currentMetadata = localeMetadata(source, currentLocale);
  const t = getSiteTranslator(currentLocale);
  const languageFallback = targetLocale !== currentLocale;
  const pageFallback = !targetPath;
  const fallback = [
    languageFallback && t('siteLanguageFallback', { language: targetMetadata.nativeName }),
    pageFallback && t('sitePageFallback'),
  ].filter(Boolean).join(' ');
  return {
    options, currentLocale, abbreviation: currentMetadata.abbreviation, nativeName: currentMetadata.nativeName,
    labels: {
      currentLanguage: t('currentLanguage', { language: currentMetadata.nativeName }),
      switchLanguage: t('switchLanguage'), switchSite: t('switchSite'),
      regionName: t(target === 'cn' ? 'chinaSite' : 'internationalSite'),
      regionFallback: fallback || undefined,
    },
    region: {
      id: target, locale: targetLocale, hreflang: targetMetadata.hreflang, nativeName: targetMetadata.nativeName,
      href: new URL(localizedPath(targetPath ?? staticPages.catalog, target, targetLocale), dev ? devOrigins[target] : regions[target].origin).href,
      languageFallback, pageFallback,
    },
  };
}

export function regionLink(pathname: string, source: Region, registry: readonly ToolDefinition[] = tools, dev = false, preview?: LocalePreview) {
  return getLanguageMenu(pathname, source, registry, dev, preview).region.href;
}
