import { defaultLocale, localizedPath, type Locale } from '../i18n/locale';
import { getLocalized } from '../i18n/localized';
import type { Region } from '../config/region';
import { getAvailableTools, tools } from '../tools/registry';
import { domains, groups } from './taxonomy';

// Editorial order. Registry availability filters both selections.
export const featuredToolIds = [
  'image-converter',
  'qr-code-generator',
  'background-remover',
  'telegram-sticker-maker',
  'fursona-color-advisor',
  'fursona-badge-workshop',
] as const;

export const navigationToolIds = [
  'qr-code-generator',
  'background-remover',
  'telegram-sticker-maker',
  'fursona-color-advisor',
  'fursona-badge-workshop',
] as const;

export function getNavigationEntries(
  region: Region, registry = tools, dev = false, locale: Locale = defaultLocale(region),
  selected: readonly string[] = navigationToolIds,
) {
  return selectEntries(getCatalogEntries(region, registry, dev, locale), selected);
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

function selectEntries(entries: readonly CatalogEntry[], selected: readonly string[]) {
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  return [...new Set(selected)].flatMap(id => {
    const entry = byId.get(id);
    return entry ? [entry] : [];
  });
}

export function getHomepageEntries(
  region: Region,
  registry = tools,
  featured: readonly string[] = featuredToolIds,
  dev = false,
  locale: Locale = defaultLocale(region),
) {
  return selectEntries(getCatalogEntries(region, registry, dev, locale), featured);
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
