import { describe, expect, it } from 'vitest';
import { localizedPath, publishedLocales } from '../src/i18n/locale';
import { getLocalized } from '../src/i18n/localized';
import { getHomepageEntries, getNavigationEntries } from '../src/site/catalog';
import { getToolboxDisclosureData } from '../src/site/toolbox-navigation';
import { tools } from '../src/tools/registry';
import { fixtureTools } from './fixtures/tools';

describe('native toolbox selections', () => {
  it.each(['cn', 'global'] as const)('projects independent editorial picks for %s in each published language and both environments', region => {
    for (const locale of publishedLocales(region)) for (const dev of [false, true]) {
      const navigation = getToolboxDisclosureData(region, locale, dev);
      expect(navigation.entries.map(entry => entry.id)).toEqual(['qr-code-generator', 'code-image-generator']);
      expect(navigation.toolsUrl).toBe(localizedPath('/tools/', region, locale));
      for (const entry of navigation.entries) {
        const tool = tools.find(tool => tool.id === entry.id)!;
        const { title, description, summary } = getLocalized(tool.copy, locale);
        expect(tool.regions).toContain(region);
        expect(tool.status).toBe('published');
        expect(entry).toEqual({
          id: tool.id,
          href: localizedPath(`/tools/${tool.slug}/`, region, locale),
          title,
          description: summary ?? description,
        });
      }
      expect(getHomepageEntries(region, undefined, undefined, dev, locale).map(entry => entry.id))
        .toEqual(['image-converter', 'image-resize-crop', 'qr-code-generator', 'image-compressor']);
    }
  });

  it('uses only explicitly selected available links in editorial order', () => {
    const fixtures = fixtureTools(12);
    const registry = [
      ...fixtures,
      { ...fixtures[0], id: 'other', regions: ['global' as const] },
      { ...fixtures[0], id: 'draft', status: 'draft' as const },
    ];
    const selection = ['unknown', 'other', 'draft', 'fixture-12', 'fixture-2', 'fixture-12'];
    expect(getNavigationEntries('cn', registry, true)).toEqual([]);
    expect(getNavigationEntries('cn', registry, false, 'en', selection).map(entry => entry.id)).toEqual(['fixture-12', 'fixture-2']);
    expect(getNavigationEntries('cn', registry, true, 'en', selection).map(entry => entry.id)).toEqual(['draft', 'fixture-12', 'fixture-2']);
  });
});
