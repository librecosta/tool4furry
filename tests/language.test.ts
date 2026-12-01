import { describe, expect, it } from 'vitest';
import { assertLocaleConfiguration, regions } from '../src/config/region';
import { getLanguageMenu, regionLink } from '../src/site/language';
import { staticPages } from '../src/site/page-variants';
import { defaultLocale, localeCandidatePaths, localeMetadata, localePaths, localizedPath, parseLocalePath } from '../src/i18n/locale';
import { getPageLocalePreview } from '../src/config/locale-preview';
import { getCatalogEntries } from '../src/site/catalog';
import { fixtureTool } from './fixtures/tools';

const registry = [fixtureTool('shared'), fixtureTool('cn-only', { regions: ['cn'] }), fixtureTool('draft', { status: 'draft' })];
const publicPaths = [...Object.values(staticPages), '/tools/shared/'];
describe.each(['cn', 'global'] as const)('independent locale in %s', region => {
  it('generates exactly the default and secondary static paths', () => {
    expect(localePaths(region)).toEqual([
      { params: { locale: region === 'cn' ? undefined : 'zh' }, props: { locale: 'zh' } },
      { params: { locale: region === 'global' ? undefined : 'en' }, props: { locale: 'en' } },
    ]);
  });
  it.each(['zh', 'en'] as const)('keeps %s navigation local and registry visibility regional', locale => {
    const other = locale === 'zh' ? 'en' : 'zh';
    for (const path of publicPaths) {
      const current = localizedPath(path, region, locale);
      const menu = getLanguageMenu(current, region, registry);
      expect(menu.options.map(({ locale }) => locale)).toEqual(['zh', 'en']);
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
      expect(menu.options.map(option => option.href)).toEqual((['zh', 'en'] as const).map(id => localizedPath(path, region, id)));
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
  expect(() => assertLocaleConfiguration({ ...regions, global: { ...regions.global, reviewedLocales: ['zh'] } })).toThrow('qualification');
  expect(() => assertLocaleConfiguration({ ...regions, global: { ...regions.global, origin: 'https://tool4furry.com:4322' } })).toThrow('origin');
});

it('rejects invalid and duplicate prefixes and restricts candidate parsing to explicit DEV previews', () => {
  for (const pathname of ['/en/', '/de/', '/EN/', '/fr/', '/unknown/', '/zh/pt/', '/zh//tools/', '/pt-br/', '/%7Ah/'])
    expect(parseLocalePath(pathname, 'global')).toMatchObject({ locale: null, valid: false });
  expect(parseLocalePath('/zh/tools/', 'cn')).toMatchObject({ locale: null, valid: false });
  const preview = { dev: true, locales: ['pt-BR', 'zh-Hant', 'ja'] as const };
  expect(localePaths('global', preview).map(entry => entry.params.locale)).toEqual(['zh', undefined, 'zh-hant', 'ja', 'pt']);
  expect(localePaths('cn', preview)).toEqual(localePaths('cn'));
  expect(localePaths('global', { ...preview, dev: false })).toEqual(localePaths('global'));
  expect(parseLocalePath('/pt/tools/', 'global', preview)).toEqual({ locale: 'pt-BR', path: '/tools/', valid: true });
  expect(parseLocalePath('/zh-hant/tools/', 'global', preview)).toEqual({ locale: 'zh-Hant', path: '/tools/', valid: true });
  const menu = getLanguageMenu('/ja/tools/shared/', 'global', registry, true, preview);
  expect(menu.currentLocale).toBe('ja');
  expect(menu.options.map(option => option.locale)).toEqual(['zh', 'en']);
  expect(menu.region).toMatchObject({ id: 'cn', href: 'http://127.0.0.1:4321/tools/shared/', locale: 'zh', languageFallback: true, pageFallback: false });
});

it('only generates explicit Global DEV candidate paths', () => {
  expect(localeCandidatePaths('cn', true)).toEqual([]);
  expect(localeCandidatePaths('global', false)).toEqual([]);
  expect(localeCandidatePaths('global', true).map(({ params, props }) => [params.prefix, props.locale])).toEqual([
    ['zh-hant', 'zh-Hant'], ['ja', 'ja'], ['ko', 'ko'], ['es', 'es'], ['pt', 'pt-BR'], ['de', 'de'], ['fr', 'fr'],
  ]);
});

it('routes only enabled full candidates and keeps published language menus intact', () => {
  const dev = getPageLocalePreview('global', true);
  expect(dev?.locales).toEqual(['zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr']);
  expect(getPageLocalePreview('global', false)).toBeUndefined();
  expect(getPageLocalePreview('cn', true)).toBeUndefined();
  expect(getPageLocalePreview('global', false, 'ja')?.locales).toEqual(['ja']);
  expect(() => getPageLocalePreview('cn', false, 'ja')).toThrow();
  expect(() => getPageLocalePreview('global', false, 'pt')).toThrow();
  expect(() => getPageLocalePreview('global', false, 'unknown')).toThrow();
  const visibleLocales = ['zh', 'en', 'zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr'] as const;
  for (const page of ['/', '/tools/shared/', '/tools/draft/']) {
    for (const locale of visibleLocales) {
      const currentPath = localizedPath(page, 'global', locale);
      const menu = getLanguageMenu(currentPath, 'global', registry, true, dev);
      expect(menu.options.map(option => option.locale)).toEqual(visibleLocales);
      expect(menu.options.map(option => option.href)).toEqual(
        visibleLocales.map(id => localizedPath(page, 'global', id)),
      );
      expect(menu.options.filter(option => option.current).map(option => option.href)).toEqual([currentPath]);
    }
  }
  const isolated = getPageLocalePreview('global', false, 'pt-BR');
  expect(getLanguageMenu('/', 'global', registry, false, isolated).options.map(({ locale }) => locale))
    .toEqual(['zh', 'en']);
  expect(getLanguageMenu('/pt/', 'global', registry, false, isolated).options.map(({ locale }) => locale))
    .toEqual(['zh', 'en', 'pt-BR']);
  expect(parseLocalePath('/pt-br/', 'global', isolated)).toMatchObject({ locale: null, valid: false });
  const japanese = getLanguageMenu('/ja/tools/shared/?q=private#private', 'global', registry, true, dev);
  expect(japanese.options.find(({ current }) => current)?.href).toBe('/ja/tools/shared/');
  expect(japanese.options.find(({ locale }) => locale === 'ko')?.href).toBe('/ko/tools/shared/');
  expect(japanese.region).toMatchObject({ locale: 'zh', languageFallback: true, href: 'http://127.0.0.1:4321/tools/shared/' });
  expect(japanese.labels.regionFallback).toContain('简体中文');
});

it('shows all isolated candidate languages from every Global locale without granting public routes', () => {
  const joint = getPageLocalePreview('global', false, 'all');
  const variants = localePaths('global', joint).map(({ props }) => props.locale);
  expect(variants).toEqual(['zh', 'en', 'zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr']);
  expect(() => getPageLocalePreview('cn', false, 'all')).toThrow('Unsupported');
  for (const locale of variants) {
    const path = localizedPath('/tools/shared/', 'global', locale);
    const menu = getLanguageMenu(path, 'global', registry, false, joint);
    expect(menu.options.map(option => option.locale)).toEqual(variants);
    expect(menu.options.find(option => option.current)?.href).toBe(path);
    expect(menu.options.every(option => option.href === localizedPath('/tools/shared/', 'global', option.locale))).toBe(true);
  }
  expect(parseLocalePath('/pt/tools/shared/', 'global').valid).toBe(false);
  expect(parseLocalePath('/pt-br/tools/shared/', 'global', joint).valid).toBe(false);
  expect(localePaths('cn', joint)).toEqual(localePaths('cn'));
});
