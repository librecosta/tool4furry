import { describe, expect, it } from 'vitest';
import { defaultLocale, localizedPath, publishedLocales } from '../src/i18n/locale';
import { auditScopeMessages, projectToolMessages } from '../src/i18n/tool-messages';
import { getHomepageEntries, getNavigationEntries } from '../src/site/catalog';
import { llmsText, sitemapXML } from '../src/site/discovery';
import { discordStickerExportStep } from '../src/site/localized/discord-sticker-guide';
import { telegramPublishingGuide } from '../src/site/localized/telegram-publishing-guide';
import { createPageGraph, publicPageGraph } from '../src/site/page-variants';
import { getRelatedCatalogEntries, getToolPageContent } from '../src/site/tool-content';
import { toolAvailabilityConstant, toolBuildDefines } from '../src/tools/build-availability';
import { discordStickerDefinition as discord } from '../src/tools/discord-to-telegram-sticker/definition';
import { tools } from '../src/tools/registry';
import { telegramStickerMakerDefinition as telegram } from '../src/tools/telegram-sticker-maker/definition';

const path = '/tools/discord-to-telegram-sticker/';
const draft = { ...discord, status: 'draft' as const };
const draftRegistry = tools.map(tool => tool.id === discord.id ? draft : tool);

describe.each(['cn', 'global'] as const)('Discord sticker publication in %s', region => {
  it('publishes localized discovery and reciprocal links without adding a featured slot', () => {
    expect(toolBuildDefines(tools, region)[toolAvailabilityConstant(discord.id)]).toBe('true');
    expect(getHomepageEntries(region).map(entry => entry.id)).not.toContain(discord.id);
    expect(getNavigationEntries(region).map(entry => entry.id)).not.toContain(discord.id);
    const sitemap = sitemapXML(region);
    const llms = llmsText(region);

    for (const locale of publishedLocales(region)) {
      const href = localizedPath(path, region, locale);
      const page = publicPageGraph.find(href, region)!;
      expect(page.key).toBe('tool:discord-to-telegram-sticker');
      expect(publicPageGraph.getSeo(page).canonical).toBe(page.url);
      expect(sitemap).toContain(`<loc>${page.url}</loc>`);
      if (locale === defaultLocale(region)) expect(llms).toContain(page.url);
      expect(getToolPageContent(discord, region, undefined, false, locale)).toMatchObject({
        h1: discord.copy[locale]!.title, description: discord.copy[locale]!.description,
      });
      expect(getRelatedCatalogEntries(discord, region, tools, false, locale)[0].id).toBe(telegram.id);
      expect(getRelatedCatalogEntries(telegram, region, tools, false, locale)[0]).toMatchObject({ id: discord.id, href });
    }
  });

  it('keeps a Draft version out of production discovery and related links', () => {
    expect(toolBuildDefines(draftRegistry, region)[toolAvailabilityConstant(discord.id)]).toBe('false');
    expect(sitemapXML(region, draftRegistry)).not.toContain(path);
    expect(llmsText(region, draftRegistry)).not.toContain(path);
    expect(createPageGraph(draftRegistry).find(path, region)).toBeUndefined();
    expect(getRelatedCatalogEntries(telegram, region, draftRegistry).map(entry => entry.id)).not.toContain(discord.id);
    expect(getRelatedCatalogEntries(telegram, region, draftRegistry, true)[0].id).toBe(discord.id);
  });
});

it.each(publishedLocales('global'))('projects complete Discord and shared Telegram workbench messages in %s', locale => {
  const messages = auditScopeMessages('discord-to-telegram-sticker', locale);
  expect(messages.diagnostics).toEqual([]);
  expect(messages.counts).toMatchObject({ fallback: 0, missingSource: 0, intentionalEnglish: 0 });
  const projected = projectToolMessages(discord.id, locale);
  expect(projected['discord-to-telegram-sticker.convert']).toBeTruthy();
  expect(projected['telegram-sticker-maker.export']).toEqual(projectToolMessages(telegram.id, locale)['telegram-sticker-maker.export']);
  expect(discordStickerExportStep[locale]).toHaveLength(3);
  expect(discordStickerExportStep[locale]).not.toEqual(telegramPublishingGuide[locale].steps[0]);
});
