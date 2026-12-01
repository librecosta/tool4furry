import type { Region } from '../config/region';
import { localizedPath, type Locale } from '../i18n/locale';
import { getSiteMessages } from '../i18n/messages';
import { getNavigationEntries } from './catalog';

export function getToolboxDisclosureData(region: Region, locale: Locale, dev = false) {
  const { featuredTools, featuredToolsShort, browseAll } = getSiteMessages(locale);
  return {
    labels: { featuredTools, featuredToolsShort, browseAll },
    toolsUrl: localizedPath('/tools/', region, locale),
    entries: getNavigationEntries(region, undefined, dev, locale).map(({ id, href, title, summary, description }) => ({
      id, href, title, description: summary ?? description,
    })),
  };
}

export type ToolboxDisclosureData = ReturnType<typeof getToolboxDisclosureData>;
