import { regions, type Region } from '../config/region';
import { locales, localePaths } from '../i18n/locale';
import { getSiteMessages } from '../i18n/messages';
import type { ToolDefinition } from '../tools/types';
import { createPageGraph, publicPageGraph } from './page-variants';

// Astro/build only. The shared page graph supplies real canonical variants and alternates.
export function publicPages(region: Region, registry?: readonly ToolDefinition[]) {
  const graph = registry ? createPageGraph(registry) : publicPageGraph;
  return graph.pages(region).map(page => {
    const t = getSiteMessages(page.locale);
    const labels = { home: t.home, catalog: t.tools, about: t.about, privacy: t.privacy, terms: t.terms };
    const label = page.tool ? (page.tool.copy[page.locale] ?? page.tool.copy.en).title : labels[page.key];
    return { locale: page.locale, label, url: page.url, alternates: graph.getSeo(page).alternates };
  });
}
const xml = (value: string) => value.replace(/[<>&"']/g, character => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
})[character]!);
const declaration = '<?xml version="1.0" encoding="UTF-8"?>\n';

export function robotsText(region: Region) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${regions[region].origin}/sitemap-index.xml\n`;
}
export function sitemapIndex(region: Region) {
  return declaration + `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${xml(regions[region].origin)}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`;
}
export function sitemapXML(region: Region, registry?: readonly ToolDefinition[]) {
  const entries = publicPages(region, registry).map(page =>
    `<url><loc>${xml(page.url)}</loc>${page.alternates.map(alternate =>
      `<xhtml:link rel="alternate" hreflang="${alternate.lang}" href="${xml(alternate.url)}"/>`,
    ).join('')}</url>`,
  ).join('\n');
  return declaration + `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`;
}
export function securityText(region: Region, now = new Date()) {
  const expires = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000).toISOString();
  return `Contact: mailto:contact@librecosta.com\nExpires: ${expires}\nPreferred-Languages: zh, en\nCanonical: ${regions[region].origin}/.well-known/security.txt\n`;
}
export function llmsText(region: Region, registry?: readonly ToolDefinition[]) {
  const pages = publicPages(region, registry);
  const sections = localePaths(region).map(({ props: { locale } }) =>
    `## ${locales[locale].nativeName}\n\n` + pages.filter(page => page.locale === locale)
      .map(page => `- [${page.label.replace(/[\\[\]]/g, '\\$&').replace(/[\r\n]/g, ' ')}](${page.url})`).join('\n'),
  );
  return '# Tool4Furry\n\n> Browser-based tools for furry creators. The catalog lists currently published tools.\n\n' + sections.join('\n\n') + '\n';
}
