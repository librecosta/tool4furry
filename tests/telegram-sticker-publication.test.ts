import { describe, expect, it } from 'vitest';
import { localizedPath, publishedLocales } from '../src/i18n/locale';
import { auditScopeMessages } from '../src/i18n/tool-messages';
import { telegramPublishingGuide } from '../src/site/localized/telegram-publishing-guide';
import { getCatalogEntries, getHomepageEntries } from '../src/site/catalog';
import { llmsText, sitemapXML } from '../src/site/discovery';
import { createPageGraph, publicPageGraph, resolvePage } from '../src/site/page-variants';
import { assertPublishedContent, getToolPageContent, getRelatedCatalogEntries } from '../src/site/tool-content';
import { toolAvailabilityConstant, toolBuildDefines } from '../src/tools/build-availability';
import { tools } from '../src/tools/registry';
import { telegramStickerMakerDefinition as sticker } from '../src/tools/telegram-sticker-maker/definition';

const path = '/tools/telegram-sticker-maker/';
const key = 'tool:telegram-sticker-maker';
const publishedRegistry = tools.map(tool => tool.id === sticker.id ? { ...tool, status: 'published' as const } : tool);
const publishedSticker = { ...sticker, status: 'published' as const };

describe.each(['cn', 'global'] as const)('Telegram Sticker Maker publication in %s', region => {
  it('serves localized Draft content in DEV and keeps it outside production discovery', () => {
    expect(sticker.status).toBe('draft');
    expect(toolBuildDefines(tools, region)[toolAvailabilityConstant(sticker.id)]).toBe('false');
    expect(sitemapXML(region)).not.toContain(path);
    expect(llmsText(region)).not.toContain(path);
    for (const locale of publishedLocales(region)) {
      const href = localizedPath(path, region, locale);
      expect(getCatalogEntries(region, tools, false, locale).some(entry => entry.id === sticker.id)).toBe(false);
      expect(getCatalogEntries(region, tools, true, locale).find(entry => entry.id === sticker.id)).toMatchObject({
        ...sticker.copy[locale], href, status: 'draft', roles: ['painter', 'animator', 'operations'],
      });
      expect(getHomepageEntries(region, tools, undefined, true, locale)).toHaveLength(5);
      expect(getRelatedCatalogEntries(sticker, region, tools, true, locale)).toHaveLength(3);
      expect(resolvePage(href, region, tools, true).page?.key).toBe(key);
      expect(publicPageGraph.find(href, region)).toBeUndefined();
      expect(getToolPageContent(sticker, region, undefined, true, locale)).toMatchObject({
        title: expect.stringContaining('Tool4Furry'), h1: sticker.copy[locale]!.title,
        description: sticker.copy[locale]!.description, faq: expect.any(Array),
      });
      expect(() => getToolPageContent(sticker, region, undefined, false, locale)).toThrow('Unpublished');
    }
  });

  it('generates canonical discovery through the existing graph when made Published', () => {
    assertPublishedContent(publishedRegistry);
    expect(toolBuildDefines(publishedRegistry, region)[toolAvailabilityConstant(sticker.id)]).toBe('true');
    expect(llmsText(region, publishedRegistry)).toContain(path);
    const sitemap = sitemapXML(region, publishedRegistry);
    const graph = createPageGraph(publishedRegistry);
    const locales = publishedLocales(region);
    for (const locale of locales) {
      const href = localizedPath(path, region, locale);
      const page = graph.find(href, region)!;
      const markup = graph.getSeo(page);
      expect(page.key).toBe(key);
      expect(markup.canonical).toBe(page.url);
      expect(markup.alternates).toHaveLength(locales.length + (region === 'global' ? 1 : 0));
      expect(markup.alternates).toContainEqual({ lang: expect.any(String), url: page.url });
      expect(sitemap).toContain(`<loc>${page.url}</loc>`);
      expect(getToolPageContent(publishedSticker, region, undefined, false, locale).faq).toHaveLength(8);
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
