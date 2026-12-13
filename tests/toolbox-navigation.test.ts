import { describe, expect, it } from 'vitest';
import { localizedPath, publishedLocales } from '../src/i18n/locale';
import { getLocalized } from '../src/i18n/localized';
import { getSiteMessages } from '../src/i18n/messages';
import { getHomepageEntries, getNavigationEntries } from '../src/site/catalog';
import { roleShowcases } from '../src/site/homepage-showcase';
import { roleLabel } from '../src/site/role-labels';
import { getToolboxDisclosureData } from '../src/site/toolbox-navigation';
import { tools } from '../src/tools/registry';
import { fixtureTools } from './fixtures/tools';

describe('native toolbox selections', () => {
  it.each(['cn', 'global'] as const)('projects independent editorial picks for %s in each published language and both environments', region => {
    for (const locale of publishedLocales(region)) for (const dev of [false, true]) {
      const navigation = getToolboxDisclosureData(region, locale, dev);
      const [featured, ...roleGroups] = navigation.groups;
      expect(navigation.groups.map(group => group.id)).toEqual(['featured', 'painter', 'composer', 'developer', 'animator', 'operations', 'studio']);
      expect(featured.label).toBe(getSiteMessages(locale).toolboxFeatured);
      expect(navigation.groups.map(group => group.entries.map(entry => entry.id))).toEqual([
        ['qr-code-generator', 'background-remover', 'telegram-sticker-maker', 'fursona-color-advisor', 'fursona-badge-workshop'],
        ['background-remover', 'telegram-sticker-maker', 'fursona-color-advisor', 'fursona-badge-workshop'],
        [], [], ['telegram-sticker-maker', 'fursona-color-advisor'],
        ['qr-code-generator', 'background-remover', 'telegram-sticker-maker', 'fursona-badge-workshop'], ['fursona-badge-workshop'],
      ]);
      expect(navigation.toolsUrl).toBe(localizedPath('/tools/', region, locale));
      for (const group of roleGroups) {
        if (group.id === 'featured') throw new Error('Duplicate featured group');
        expect(group.label).toBe(getLocalized(roleLabel(group.id), locale));
      }
      for (const entry of navigation.groups.flatMap(group => group.entries)) {
        const tool = tools.find(tool => tool.id === entry.id)!;
        const { title, description, summary } = getLocalized(tool.copy, locale);
        expect(tool.regions).toContain(region);
        expect(tool.status === 'published' || (dev && tool.status === 'draft')).toBe(true);
        expect(entry).toEqual({
          id: tool.id,
          href: localizedPath(`/tools/${tool.slug}/`, region, locale),
          title,
          description: summary ?? description,
        });
      }
      expect(getHomepageEntries(region, undefined, undefined, dev, locale).map(entry => entry.id))
        .toEqual(['image-converter', 'qr-code-generator', 'background-remover', 'telegram-sticker-maker', 'fursona-color-advisor', 'fursona-badge-workshop']);
    }
  });

  it('places Avatar Cropper and Background Remover after Image Resize & Crop for both creator roles', () => {
    const tool = tools.find(entry => entry.id === 'background-remover')!;
    expect(tool.roles).toEqual(['painter', 'operations']);
    for (const role of roleShowcases.filter(role => tool.roles?.includes(role.id))) {
      expect(role.toolIds.slice(0, 4)).toEqual([
        'image-converter', 'image-resize-crop', 'avatar-cropper', 'background-remover',
      ]);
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
