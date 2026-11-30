import type { Region } from '../config/region';
import { localizedPath, type Locale } from '../i18n/locale';
import { getSiteMessages } from '../i18n/messages';
import { getLocalized } from '../i18n/localized';
import { tools } from '../tools/registry';
import { getNavigationEntries } from './catalog';
import { getRoleShowcases } from './homepage-showcase';
import { roleLabel } from './role-labels';

// Both navigation renderers share editorial IDs and the Registry projection.
export function getToolboxGroups(region: Region, locale: Locale, dev = false, registry = tools) {
  const { toolboxFeatured } = getSiteMessages(locale);
  return [
    { id: 'featured' as const, label: toolboxFeatured, entries: getNavigationEntries(region, registry, dev, locale) },
    ...getRoleShowcases(region, locale, dev, registry).map(role => ({
      id: role.id, label: getLocalized(roleLabel(role.id), locale), entries: role.entries.slice(0, 9),
    })),
  ];
}

export function getToolboxDisclosureData(region: Region, locale: Locale, dev = false) {
  const { featuredTools, featuredToolsShort, browseAll, toolboxFilters, toolboxEmpty } = getSiteMessages(locale);
  return {
    labels: { featuredTools, featuredToolsShort, browseAll, filters: toolboxFilters, empty: toolboxEmpty },
    toolsUrl: localizedPath('/tools/', region, locale),
    groups: getToolboxGroups(region, locale, dev).map(group => ({
      id: group.id, label: group.label,
      entries: group.entries.map(({ id, href, title, summary, description }) => ({
        id, href, title, description: summary ?? description,
      })),
    })),
  };
}

export type ToolboxDisclosureData = ReturnType<typeof getToolboxDisclosureData>;
