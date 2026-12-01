import { describe, expect, it } from 'vitest';
import { assertLocaleConfiguration, getDevCandidateLocales, getRegion, regions } from '../src/config/region';
import { getLanguageMenu, regionLink } from '../src/site/language';
import { staticPages } from '../src/site/page-variants';
import { defaultLocale, localeCandidatePaths, localeMetadata, localePaths, localizedPath, parseLocalePath } from '../src/i18n/locale';
import { getPageLocalePreview } from '../src/config/locale-preview';
import { getCatalogEntries } from '../src/site/catalog';
import { publicPages } from '../src/site/discovery';
import { fixtureTool } from './fixtures/tools';

const registry = [fixtureTool('shared'), fixtureTool('cn-only', { regions: ['cn'] }), fixtureTool('draft', { status: 'draft' })];
const publicPaths = [...Object.values(staticPages), '/tools/shared/'];
const globalLocales = ['zh', 'en', 'zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr', 'ru', 'it', 'nl', 'pl', 'tr', 'id'] as const;
const finalLocales = ['ru', 'it', 'nl', 'pl', 'tr', 'id'] as const;
describe.each(['cn', 'global'] as const)('independent locale in %s', region => {
  const visibleLocales = region === 'cn' ? (['zh', 'en'] as const) : globalLocales;
  it('generates one path per published language and omits the default prefix', () => {
    expect(localePaths(region).map(entry => entry.props.locale)).toEqual(visibleLocales);
    expect(localePaths(region).map(entry => entry.params.locale)).toEqual(
      region === 'cn' ? [undefined, 'en'] : ['zh', undefined, 'zh-hant', 'ja', 'ko', 'es', 'pt', 'de', 'fr', ...finalLocales],
    );
  });
  it.each(['zh', 'en'] as const)('keeps %s navigation local and registry visibility regional', locale => {
    const other = locale === 'zh' ? 'en' : 'zh';
    for (const path of publicPaths) {
      const current = localizedPath(path, region, locale);
      const menu = getLanguageMenu(current, region, registry);
      expect(menu.options.map(({ locale }) => locale)).toEqual(visibleLocales);
      expect(menu.options.find(option => option.locale === other)?.href).toBe(localizedPath(path, region, other));
      expect(menu.options.filter(option => option.current).map(option => option.href)).toEqual([current]);
      expect(menu.currentLocale).toBe(locale);
      expect(menu.abbreviation).toBe(locale === 'zh' ? '中' : 'EN');
      expect(parseLocalePath(current, region)).toEqual({ path, locale, valid: true });
    }
    const draft = localizedPath('/tools/draft/', region, locale);
    expect(getLanguageMenu(draft, region, registry).options.find(option => option.locale === other)?.href)
      .toBe(localizedPath('/tools/', region, other));
    expect(getLanguageMenu(draft, region, registry, true).options.find(option => option.locale === other)?.href)
      .toBe(localizedPath('/tools/draft/', region, other));
    const entries = getCatalogEntries(region, registry, false, locale);
    expect(entries.map(entry => entry.id)).toEqual(region === 'cn' ? ['shared', 'cn-only'] : ['shared']);
    expect(entries[0].title).toBe(registry[0].copy[locale]?.title);
    expect(entries[0].href).toBe(localizedPath('/tools/shared/', region, locale));
  });
  it('falls back safely for unavailable and non-public paths', () => {
    const other = defaultLocale(region) === 'zh' ? 'en' : 'zh';
    for (const path of ['', '/lab/canvas', '/404', '/unknown/', '//evil.test/', '/tools/../', '/about/extra/'])
      expect(getLanguageMenu(path, region, registry, true).options.find(option => option.locale === other)?.href)
        .toBe(localizedPath('/tools/', region, other));
    expect(getLanguageMenu('/tools/cn-only/', 'global', registry, true).options.find(option => option.locale === 'zh')?.href).toBe('/zh/tools/');
  });
  it.each(['zh', 'en'] as const)('preserves %s and the public page without query or fragment', locale => {
    const target = region === 'cn' ? 'global' : 'cn';
    const origin = target === 'cn' ? 'https://tool4furry.cn' : 'https://tool4furry.com';
    for (const path of publicPaths) {
      const current = localizedPath(path, region, locale) + '?q=do-not-transfer#private';
      const menu = getLanguageMenu(current, region, registry);
      expect(menu.options.map(option => option.href)).toEqual(visibleLocales.map(id => localizedPath(path, region, id)));
      expect(menu.region).toMatchObject({ locale, href: origin + localizedPath(path, target, locale), languageFallback: false, pageFallback: false });
    }
    for (const path of ['/tools/draft/', '/tools/cn-only/', '/lab/ui', '/unknown/'])
      expect(regionLink(localizedPath(path, region, locale), region, registry, true))
        .toBe(`http://127.0.0.1:${target === 'cn' ? 4321 : 4322}` + localizedPath('/tools/', target, locale));
  });
});

it('separates locale IDs, prefixes, HTML, Intl, Open Graph and regional search tags', () => {
  expect(localeMetadata('cn', 'zh')).toMatchObject({ prefix: 'zh', htmlLang: 'zh-CN', hreflang: 'zh-CN', ogLocale: 'zh_CN' });
  expect(localeMetadata('cn', 'en')).toMatchObject({ htmlLang: 'en', hreflang: 'en-CN' });
  expect(localeMetadata('global', 'zh')).toMatchObject({ htmlLang: 'zh-Hans', hreflang: 'zh-Hans', intlLocale: 'zh-CN' });
  expect(localeMetadata('global', 'pt-BR')).toMatchObject({ prefix: 'pt', htmlLang: 'pt-BR', intlLocale: 'pt-BR', ogLocale: 'pt_BR' });
  expect(assertLocaleConfiguration).not.toThrow();
  expect(() => assertLocaleConfiguration({ ...regions, global: { ...regions.global, publishedLocales: ['zh'] } })).toThrow('qualification');
  expect(() => assertLocaleConfiguration({ ...regions, cn: { ...regions.cn, publishedLocales: ['zh', 'en', 'ja'] } })).toThrow('qualification');
  expect(() => assertLocaleConfiguration({ ...regions, global: { ...regions.global, origin: 'https://tool4furry.com:4322' } })).toThrow('origin');
});

it('accepts only published regional prefixes, rejects aliases and prevents doubled locales', () => {
  for (const pathname of ['/en/', '/EN/', '/RU/', '/unknown/', '/zh/pt/', '/zh//tools/', '/pt-br/', '/%7Ah/'])
    expect(parseLocalePath(pathname, 'global')).toMatchObject({ locale: null, valid: false });
  expect(parseLocalePath('/zh/tools/', 'cn')).toMatchObject({ locale: null, valid: false });
  expect(parseLocalePath('/pt/tools/', 'cn')).toMatchObject({ locale: null, valid: false });
  expect(parseLocalePath('/pt/tools/', 'global')).toEqual({ locale: 'pt-BR', path: '/tools/', valid: true });
  expect(parseLocalePath('/zh-hant/tools/', 'global')).toEqual({ locale: 'zh-Hant', path: '/tools/', valid: true });
  for (const locale of finalLocales) {
    const path = `/${locale}/tools/`;
    expect(parseLocalePath(path, 'global')).toEqual({ locale, path: '/tools/', valid: true });
    expect(parseLocalePath(path, 'cn').valid).toBe(false);
  }
});

it('offers all fifteen Global languages on public pages and the DEV-only draft workspace', () => {
  for (const page of ['/', '/tools/shared/', '/tools/draft/']) {
    for (const locale of globalLocales) {
      const currentPath = localizedPath(page, 'global', locale);
      const menu = getLanguageMenu(currentPath, 'global', registry, page === '/tools/draft/');
      expect(menu.options.map(option => option.locale)).toEqual(globalLocales);
      expect(menu.options.map(option => option.href)).toEqual(
        globalLocales.map(id => localizedPath(page, 'global', id)),
      );
      expect(menu.options.filter(option => option.current).map(option => option.href)).toEqual([currentPath]);
    }
  }
  const japanese = getLanguageMenu('/ja/tools/shared/?q=private#private', 'global', registry, true);
  expect(japanese.options.find(({ current }) => current)?.href).toBe('/ja/tools/shared/');
  expect(japanese.options.find(({ locale }) => locale === 'ko')?.href).toBe('/ko/tools/shared/');
  expect(japanese.region).toMatchObject({ locale: 'zh', languageFallback: true, href: 'http://127.0.0.1:4321/tools/shared/' });
  expect(japanese.labels.regionFallback).toContain('简体中文');
});

it('derives DEV candidates, keeping targeted unpublished locales out of normal routes', () => {
  expect(getDevCandidateLocales('cn')).toEqual([]);
  expect(getDevCandidateLocales('global')).toEqual([]);
  expect(getPageLocalePreview('global', true)).toBeUndefined();
  expect(() => getPageLocalePreview('global', false, 'ja')).toThrow('Unsupported');
  expect(() => getPageLocalePreview('global', false, 'all')).toThrow('Unsupported');
  expect(() => getPageLocalePreview('cn', true, 'ja')).toThrow('Unsupported');

  const spec = getRegion('global');
  const original = spec.publishedLocales;
  spec.publishedLocales = original.filter(locale => locale !== 'ja' && locale !== 'pt-BR');
  try {
    expect(getDevCandidateLocales('global')).toEqual(['ja', 'pt-BR']);
    expect(localeCandidatePaths('global', false)).toEqual([]);
    expect(localeCandidatePaths('global', true).map(({ params }) => params.prefix)).toEqual(['ja', 'pt']);
    expect(parseLocalePath('/pt/tools/shared/', 'global').valid).toBe(false);
    const published = publicPages('global', registry);
    expect(published.every(({ locale }) => locale !== 'ja' && locale !== 'pt-BR')).toBe(true);
    const englishTool = published.find(({ url }) => url === 'https://tool4furry.com/tools/shared/');
    expect(englishTool?.alternates.map(({ lang }) => lang)).toEqual(['zh-Hans', 'en', 'zh-Hant', 'ko', 'es', 'de', 'fr', ...finalLocales, 'x-default']);
    const isolated = getPageLocalePreview('global', false, 'pt-BR');
    expect(localePaths('global', isolated).map(entry => entry.props.locale)).toEqual(globalLocales.filter(locale => locale !== 'ja'));
    expect(getLanguageMenu('/', 'global', registry, false, isolated).options.map(({ locale }) => locale))
      .toEqual(globalLocales.filter(locale => locale !== 'ja' && locale !== 'pt-BR'));
    expect(getLanguageMenu('/pt/', 'global', registry, false, isolated).options.map(({ locale }) => locale))
      .toEqual(globalLocales.filter(locale => locale !== 'ja'));
    const joint = getPageLocalePreview('global', false, 'all');
    expect(localePaths('global', joint).map(entry => entry.props.locale)).toEqual(globalLocales);
    expect(localePaths('cn', joint)).toEqual(localePaths('cn'));
    expect(getLanguageMenu('/', 'global', registry, false, joint).options.map(({ locale }) => locale)).toEqual(globalLocales);
  } finally {
    spec.publishedLocales = original;
  }
});
