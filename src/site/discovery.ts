import { regions, type Region } from '../config/region';
import { defaultLocale, locales, localePaths, localizedPath } from '../i18n/locale';
import { getLocalized } from '../i18n/localized';
import { getSiteMessages } from '../i18n/messages';
import type { ToolDefinition } from '../tools/types';
import { getCatalogSections } from './catalog';
import { sourceRepositoryUrl } from './information-content';
import { createPageGraph, publicPageGraph, staticPages } from './page-variants';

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
const llmsCopy = {
  en: {
    intro: 'Tool4Furry is a browser-based toolbox for furry creators, with thoughtful tools for image processing, asset conversion, creative work and everyday productivity.',
    processing: 'The tools process files locally in your browser.',
    directories: 'Tool directories by language',
  },
  zh: {
    intro: 'Tool4Furry 是面向 Furry 创作者的浏览器工具箱，围绕图片处理、素材转换、创作辅助与日常效率，持续打磨轻巧实用的工具。',
    processing: '工具在你的浏览器中本地处理文件。',
    directories: '各语言工具目录',
  },
};

const markdownLine = (value: string) => value.trim().replace(/\s*[\r\n]+\s*/g, ' ');
const markdownLink = (label: string, url: string) =>
  `- [${markdownLine(label).replace(/[\\[\]]/g, '\\$&')}](${url})`;
const markdownSection = (title: string, lines: readonly string[]) => `## ${title}\n\n${lines.join('\n')}`;

export function llmsText(region: Region, registry?: readonly ToolDefinition[]) {
  const locale = defaultLocale(region);
  const { origin } = regions[region];
  const t = getSiteMessages(locale);
  const copy = getLocalized(llmsCopy, locale);
  const tools = getCatalogSections(region, registry).map(({ label, groups }) =>
    markdownSection(label, groups.flatMap(({ entries }) =>
      entries.map(({ href, title, summary, description }) =>
        `${markdownLink(title, origin + href)}: ${markdownLine(summary?.trim() || description)}`,
      ),
    )),
  );
  const directories = localePaths(region).map(({ props: { locale: language } }) => markdownLink(
    locales[language].nativeName, origin + localizedPath(staticPages.catalog, region, language),
  ));
  const project = [
    ...(['about', 'privacy', 'terms'] as const).map(key =>
      markdownLink(t[key], origin + localizedPath(staticPages[key], region, locale)),
    ),
    markdownLink(`${t.source} (GitHub)`, sourceRepositoryUrl),
  ];
  return [
    '# Tool4Furry', `> ${copy.intro}`, copy.processing, ...tools,
    markdownSection(copy.directories, directories), markdownSection(t.footerProject, project),
  ].join('\n\n') + '\n';
}
