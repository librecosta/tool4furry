import { activeSnapshot, type AlternatePublicationSnapshot } from '../config/alternate-publication';
import { regionIds, regions, type Region } from '../config/region';
import { localeMetadata, localePaths, localizedPath, parseLocalePath, type Locale, type LocalePreview } from '../i18n/locale';
import { getAvailableTools, tools } from '../tools/registry';
import type { ToolDefinition } from '../tools/types';

export const staticPages = {
  home: '/',
  catalog: '/tools/',
  about: '/about/',
  privacy: '/privacy/',
  terms: '/terms/',
} as const;

export type StaticPageKey = keyof typeof staticPages;
export type PageKey = StaticPageKey | `tool:${string}`;

type PageDefinition =
  | { key: StaticPageKey; path: string; tool?: undefined }
  | { key: `tool:${string}`; path: string; tool: ToolDefinition };

export type PageVariant = PageDefinition & { region: Region; locale: Locale; url: string };

function pageDefinitions(region: Region, registry: readonly ToolDefinition[], dev = false): PageDefinition[] {
  const sitePages = (Object.entries(staticPages) as [StaticPageKey, string][]).map(([key, path]) => ({ key, path }));
  const toolPages = getAvailableTools(region, dev, registry).map(tool => ({
    key: `tool:${tool.id}` as const, path: `/tools/${tool.slug}/`, tool,
  }));
  return [...sitePages, ...toolPages];
}

export function resolvePage(pathname: string, region: Region, registry: readonly ToolDefinition[], dev = false, preview?: LocalePreview) {
  const parsed = parseLocalePath(pathname, region, preview);
  if (!parsed.valid) return { locale: null, page: undefined };
  const path = parsed.path.endsWith('/') ? parsed.path : `${parsed.path}/`;
  return { locale: parsed.locale, page: pageDefinitions(region, registry, dev).find(page => page.path === path) };
}

export function pagePath(key: PageKey, region: Region, registry: readonly ToolDefinition[], dev = false) {
  return pageDefinitions(region, registry, dev).find(page => page.key === key)?.path;
}

function assertSnapshot(snapshot: AlternatePublicationSnapshot, variants: readonly PageVariant[]) {
  if (snapshot.schemaVersion !== 1) throw new Error('Unknown alternate publication snapshot version');
  const deployment = snapshot.deployment;
  if (!deployment) return;
  const knownURLs = new Set(variants.map(page => page.url));
  if (!deployment.revision.trim() || !Number.isFinite(Date.parse(deployment.checkedAt)) ||
      new Set(deployment.urls).size !== deployment.urls.length ||
      deployment.urls.some(url => !knownURLs.has(url)))
    throw new Error('Invalid alternate publication snapshot or unknown canonical URL');
  if (new Set(deployment.equivalentLegalPages).size !== deployment.equivalentLegalPages.length ||
      deployment.equivalentLegalPages.some(key => key !== 'privacy' && key !== 'terms'))
    throw new Error('Invalid legal equivalence in alternate publication snapshot');
}

export function createPageGraph(
  registry: readonly ToolDefinition[] = tools,
  snapshot: AlternatePublicationSnapshot = registry === tools ? activeSnapshot : { schemaVersion: 1, deployment: null },
  preview?: LocalePreview,
) {
  const variants = regionIds.flatMap(region => {
    const pages = pageDefinitions(region, registry);
    return localePaths(region, preview).flatMap(({ props: { locale } }) => pages.map((page): PageVariant => ({
      ...page, region, locale, url: new URL(localizedPath(page.path, region, locale), regions[region].origin).href,
    })));
  });
  assertSnapshot(snapshot, variants);
  const byUrl = new Map(variants.map(page => [page.url, page]));
  const byKey = new Map<PageKey, PageVariant[]>();
  for (const page of variants) {
    const cluster = byKey.get(page.key);
    if (cluster) cluster.push(page);
    else byKey.set(page.key, [page]);
  }
  const deployment = snapshot.deployment;
  const verifiedURLs = new Set(deployment?.urls);

  function getSeo(page: PageVariant) {
    if (byUrl.get(page.url) !== page) throw new Error('SEO requires a published page variant from this graph');
    const cluster = byKey.get(page.key) ?? [];
    const local = cluster.filter(candidate => candidate.region === page.region);
    const key = page.key;
    const reviewed = key !== 'privacy' && key !== 'terms' || deployment?.equivalentLegalPages.includes(key);
    const verified = reviewed ? cluster.filter(candidate => verifiedURLs.has(candidate.url)) : [];
    const crossRegion = new Set(verified.map(candidate => candidate.region)).size > 1;
    const members = crossRegion
      ? (verifiedURLs.has(page.url) ? verified : local.filter(candidate => !verifiedURLs.has(candidate.url)))
      : local;
    const alternates = members.map(candidate => ({ lang: localeMetadata(candidate.region, candidate.locale).hreflang, url: candidate.url }));
    const globalEnglish = members.find(candidate => candidate.region === 'global' && candidate.locale === 'en');
    if (globalEnglish) alternates.push({ lang: 'x-default', url: globalEnglish.url });
    const currentOgLocale = localeMetadata(page.region, page.locale).ogLocale;
    const ogAlternates = [...new Set(members.map(candidate => localeMetadata(candidate.region, candidate.locale).ogLocale))]
      .filter(value => value !== currentOgLocale);
    return { canonical: page.url, alternates, ogLocale: currentOgLocale, ogAlternates };
  }

  return {
    pages(region: Region) {
      return variants.filter(page => page.region === region);
    },
    find(pathname: string, region: Region) {
      const { locale, page } = resolvePage(pathname, region, registry, false, preview);
      if (locale && page) return byUrl.get(new URL(localizedPath(page.path, region, locale), regions[region].origin).href);
    },
    getSeo,
  };
}

export const publicPageGraph = createPageGraph();
