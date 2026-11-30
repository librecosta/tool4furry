import { defaultLocale, localizedPath, type Locale } from '../i18n/locale';
import { getLocalized } from '../i18n/localized';
import type { Region } from '../config/region';
import { getAvailableTools, tools } from '../tools/registry';
import { domains, groups } from './taxonomy';

// Editorial order, not another publication list. Unknown/unavailable IDs are ignored.
export const featuredToolIds: readonly string[] = [];
export const HOME_TOOL_LIMIT = 9;

// Navigation picks are independent of the homepage's four presentation slots.
export const navigationToolIds: readonly string[] = [
  'image-converter', 'image-resize-crop', 'image-compressor', 'comic-page-organizer',
  'pdf-merge', 'zip-manager', 'json-formatter', 'qr-code-generator', 'audio-trimmer',
];

export function getNavigationEntries(
  region: Region, registry = tools, dev = false, locale: Locale = defaultLocale(region),
  selected = navigationToolIds,
) {
  const entries = new Map(getCatalogEntries(region, registry, dev, locale).map(entry => [entry.id, entry]));
  return [...new Set(selected)].flatMap(id => entries.has(id) ? [entries.get(id)!] : []).slice(0, 9);
}

// Presentation metadata only. The existing registry remains the publication gate.
export function getCatalogEntries(region: Region, registry = tools, dev = false, locale: Locale = defaultLocale(region)) {
  return getAvailableTools(region, dev, registry).map((tool) => ({
    id: tool.id,
    href: localizedPath(`/tools/${tool.slug}/`, region, locale),
    ...getLocalized(tool.copy, locale),
    category: Object.hasOwn(domains, tool.category)
      ? getLocalized(domains[tool.category], locale)
      : undefined,
    categoryId: tool.category,
    groupId: tool.group,
    group: getLocalized(groups[tool.group], locale),
    roles: tool.roles ?? [],
    status: tool.status,
  }));
}
export type CatalogEntry = ReturnType<typeof getCatalogEntries>[number];

export function getHomepageEntries(
  region: Region,
  registry = tools,
  featured = featuredToolIds,
  dev = false,
  locale: Locale = defaultLocale(region),
) {
  const entries = getCatalogEntries(region, registry, dev, locale);
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const ordered = [
    ...new Set([...featured, ...entries.map((entry) => entry.id)]),
  ];
  return ordered
    .flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []))
    .slice(0, HOME_TOOL_LIMIT);
}

export function getCatalogSections(region: Region, registry = tools, dev = false, locale: Locale = defaultLocale(region)) {
  const entries = getCatalogEntries(region, registry, dev, locale);
  return Object.entries(domains)
    .map(([id, label]) => ({
      id,
      label: getLocalized(label, locale),
      groups: Object.entries(groups)
        .filter(([, group]) => group.category === id)
        .map(([groupId, group]) => ({
          id: groupId,
          label: getLocalized(group, locale),
          entries: entries.filter(
            (entry) => entry.groupId === groupId && entry.categoryId === id,
          ),
        }))
        .filter((group) => group.entries.length > 0),
    }))
    .filter((domain) => domain.groups.length > 0);
}
