import { describe, expect, it } from 'vitest';
import { localizedPath, publishedLocales } from '../src/i18n/locale';
import { auditScopeMessages } from '../src/i18n/tool-messages';
import { telegramPublishingGuide } from '../src/site/localized/telegram-publishing-guide';
import { getCatalogEntries, getHomepageEntries, getNavigationEntries } from '../src/site/catalog';
import { llmsText, sitemapXML } from '../src/site/discovery';
import { createPageGraph, publicPageGraph, resolvePage } from '../src/site/page-variants';
import { assertPublishedContent, getToolPageContent, getRelatedCatalogEntries } from '../src/site/tool-content';
import { toolAvailabilityConstant, toolBuildDefines } from '../src/tools/build-availability';
import { tools } from '../src/tools/registry';
import { telegramStickerMakerDefinition as sticker } from '../src/tools/telegram-sticker-maker/definition';

const path = '/tools/telegram-sticker-maker/';
const key = 'tool:telegram-sticker-maker';
const draftSticker = { ...sticker, status: 'draft' as const };
const draftRegistry = tools.map(tool => tool.id === sticker.id ? draftSticker : tool);

describe.each(['cn', 'global'] as const)('Telegram Sticker Maker publication in %s', region => {
  it('publishes the real tool with localized pages and canonical discovery', () => {
    expect(sticker.status).toBe('published');
    assertPublishedContent();
    expect(toolBuildDefines(tools, region)[toolAvailabilityConstant(sticker.id)]).toBe('true');
    expect(llmsText(region)).toContain(path);
    const sitemap = sitemapXML(region);
    const locales = publishedLocales(region);
    for (const locale of locales) {
      const href = localizedPath(path, region, locale);
      const page = publicPageGraph.find(href, region)!;
      const markup = publicPageGraph.getSeo(page);
      expect(page.key).toBe(key);
      expect(markup.canonical).toBe(page.url);
      expect(markup.alternates).toHaveLength(locales.length + (region === 'global' ? 1 : 0));
      expect(markup.alternates).toContainEqual({ lang: expect.any(String), url: page.url });
      expect(sitemap).toContain(`<loc>${page.url}</loc>`);
      expect(getCatalogEntries(region, tools, false, locale).find(entry => entry.id === sticker.id)).toMatchObject({
        ...sticker.copy[locale], href, status: 'published', roles: ['painter', 'animator', 'operations'],
      });
      expect(getRelatedCatalogEntries(sticker, region, tools, false, locale)).toHaveLength(3);
      const content = getToolPageContent(sticker, region, undefined, false, locale);
      expect(content).toMatchObject({
        title: expect.stringContaining('Tool4Furry'), h1: sticker.copy[locale]!.title,
        description: sticker.copy[locale]!.description,
      });
      expect(content.faq).toHaveLength(8);
    }
  });

  it('serves localized Draft content only in DEV when the registry status is changed', () => {
    const draftGraph = createPageGraph(draftRegistry);
    expect(toolBuildDefines(draftRegistry, region)[toolAvailabilityConstant(sticker.id)]).toBe('false');
    expect(sitemapXML(region, draftRegistry)).not.toContain(path);
    expect(llmsText(region, draftRegistry)).not.toContain(path);
    for (const locale of publishedLocales(region)) {
      const href = localizedPath(path, region, locale);
      expect(draftGraph.find(href, region)).toBeUndefined();
      expect(getCatalogEntries(region, draftRegistry, false, locale).some(entry => entry.id === sticker.id)).toBe(false);
      expect(getCatalogEntries(region, draftRegistry, true, locale).find(entry => entry.id === sticker.id)).toMatchObject({
        ...sticker.copy[locale], href, status: 'draft',
      });
      const homepageIds = getHomepageEntries(region, draftRegistry, undefined, false, locale).map(entry => entry.id);
      const navigationIds = getNavigationEntries(region, draftRegistry, false, locale).map(entry => entry.id);
      expect(homepageIds).not.toContain(sticker.id);
      expect(navigationIds).not.toContain(sticker.id);
      expect(resolvePage(href, region, draftRegistry, true).page?.key).toBe(key);
      expect(getToolPageContent(draftSticker, region, undefined, true, locale).faq).toHaveLength(8);
      expect(() => getToolPageContent(draftSticker, region, undefined, false, locale)).toThrow('Unpublished');
    }
  });
});

it.each(publishedLocales('global'))('has complete workbench and publishing instructions in %s', locale => {
  const toolMessages = auditScopeMessages('telegram-sticker-maker', locale);
  const maskMessages = auditScopeMessages('image-mask', locale);
  for (const messages of [toolMessages, maskMessages]) {
    expect(messages.diagnostics).toEqual([]);
    expect(messages.counts).toMatchObject({ fallback: 0, missingSource: 0, intentionalEnglish: 0 });
  }
  const guide = telegramPublishingGuide[locale];
  expect(guide.steps).toHaveLength(6);
  expect(guide.notes).toHaveLength(3);
  expect(guide.enlarge).toContain('{step}');
  expect(guide.steps[1][2]).toContain('Create Sticker Pack');
  expect(guide.steps[2][2]).toContain('Add Stickers');
  expect(guide.steps[4][2]).toContain('Publish Sticker Pack');
  if (locale !== 'en') {
    expect(guide.title).not.toBe(telegramPublishingGuide.en.title);
    expect(sticker.copy[locale]?.description).not.toBe(sticker.copy.en.description);
  }
});
