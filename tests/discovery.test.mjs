import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { regions } from '../src/config/region';
import { region as siteRegion } from '../src/config/site';
import { locales, localePaths, localizedPath } from '../src/i18n/locale';
import { GET as getLlms } from '../src/pages/llms.txt';
import { publicPages, robotsText, sitemapIndex, sitemapXML, securityText, llmsText } from '../src/site/discovery';
import { createPageGraph, staticPages } from '../src/site/page-variants';
import { getPublishedTools } from '../src/tools/registry';
import { fixtureTool } from './fixtures/tools';

const registry = [
  fixtureTool('shared'), fixtureTool('cn-only', { regions: ['cn'], category: 'files', group: 'file-operations' }),
  fixtureTool('global-only', { regions: ['global'], category: 'development', group: 'developer-utilities' }),
  fixtureTool('draft', { status: 'draft' }),
];
const parseXML = (text) => new JSDOM(text, { contentType: 'application/xml' }).window.document;
const localTags = {
  cn: ['zh-CN', 'en-CN'],
  global: ['zh-Hans', 'en', 'zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr', 'ru', 'it', 'nl', 'pl', 'tr', 'id', 'x-default'],
};

describe.each(['cn', 'global'])('%s discovery', region => {
  it('indexes the region’s published locales and tools', () => {
    const pages = publicPages(region, registry);
    const origin = regions[region].origin;
    const published = localePaths(region).map(entry => entry.props.locale);
    const local = region === 'cn' ? 'cn-only' : 'global-only';
    const expected = published.flatMap(locale =>
      ['/', '/tools/', '/about/', '/privacy/', '/terms/', '/tools/shared/', `/tools/${local}/`]
        .map(path => origin + localizedPath(path, region, locale)));
    expect(new Set(pages.map(page => page.url))).toEqual(new Set(expected));
    expect(pages).toHaveLength(expected.length);
    for (const page of pages) {
      expect(page.label.trim()).not.toBe('');
      expect(page.alternates.map(link => link.lang)).toEqual(localTags[region]);
      for (const alternate of page.alternates)
        expect(pages.find(other => other.url === alternate.url)?.alternates).toEqual(page.alternates);
    }
    const changed = registry.map(tool => tool.id === 'shared' ? { ...tool, status: 'draft' } : tool);
    expect(publicPages(region, changed).map(page => page.url)).not.toContain(`${origin}/tools/shared/`);
    const actualPages = publicPages(region);
    const realTools = getPublishedTools(region);
    expect(actualPages).toHaveLength((realTools.length + Object.keys(staticPages).length) * published.length);
    expect(actualPages.filter(page => new URL(page.url).pathname.match(/\/tools\/[^/]+\/$/))).toHaveLength(realTools.length * published.length);
    expect(realTools.map(tool => tool.slug)).toContain('qr-code-generator');
    const sitemapURLs = [...parseXML(sitemapXML(region)).querySelectorAll('url > loc')].map(node => node.textContent);
    for (const { slug } of realTools) {
      const toolURLs = published.map(locale => origin + localizedPath(`/tools/${slug}/`, region, locale));
      expect(actualPages.filter(page => page.url.includes(`/tools/${slug}/`)).map(page => page.url)).toEqual(toolURLs);
      for (const url of toolURLs) expect(sitemapURLs).toContain(url);
    }
  });
  it('generates parseable Sitemap XML and reciprocal local alternates without invented dates', () => {
    const index = parseXML(sitemapIndex(region));
    expect(index.documentElement.localName).toBe('sitemapindex');
    expect(index.querySelector('loc')?.textContent).toBe(`${regions[region].origin}/sitemap-0.xml`);
    const map = parseXML(sitemapXML(region, registry));
    expect(map.documentElement.namespaceURI).toBe('http://www.sitemaps.org/schemas/sitemap/0.9');
    expect([...map.querySelectorAll('url > loc')].map(node => node.textContent))
      .toEqual(publicPages(region, registry).map(page => page.url));
    expect(map.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')).toHaveLength(
      publicPages(region, registry).length * localTags[region].length,
    );
    expect(map.querySelector('lastmod')).toBeNull();
    expect(robotsText(region)).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${regions[region].origin}/sitemap-index.xml\n`);
  });
  it('uses a single RFC 9116 contact template and a build-relative UTC expiry', () => {
    const text = securityText(region, new Date('2026-01-01T00:00:00Z'));
    expect(text).toBe(`Contact: mailto:contact@librecosta.com\nExpires: 2026-06-30T00:00:00.000Z\nPreferred-Languages: zh, en\nCanonical: ${regions[region].origin}/.well-known/security.txt\n`);
    expect(securityText(region, new Date('2026-01-02T00:00:00Z'))).toContain('2026-07-01T00:00:00.000Z');
    expect(text).not.toMatch(/Policy:|Encryption:|Acknowledgments:|Hiring:/);
  });
  it('lists default-language tools by category and links to each published language directory', () => {
    const isCN = region === 'cn';
    const { origin, defaultLocale } = regions[region];
    const [shared] = registry;
    const copy = { ...shared.copy[defaultLocale], summary: isCN ? '简短摘要' : 'Short summary' };
    const text = llmsText(region, [{ ...shared, copy: { ...shared.copy, [defaultLocale]: copy } }, ...registry.slice(1)]);
    const local = isCN ? 'cn-only' : 'global-only';
    const directories = localePaths(region).map(({ props: { locale } }) =>
      `- [${locales[locale].nativeName}](${origin}${localizedPath('/tools/', region, locale)})`,
    );
    const repository = 'https://github.com/librecosta/tool4furry';
    expect(text).toMatch(/^# Tool4Furry\n\n> \S/);
    expect(text).toContain(isCN ? '工具在你的浏览器中本地处理文件。' : 'The tools process files locally in your browser.');
    expect(text.split(/^## /m).slice(1).map(section => section.trim())).toEqual([
      [
        isCN ? '图像与素材' : 'Images & Assets', '',
        `- [${copy.title}](${origin}/tools/shared/): ${copy.summary}`,
      ].join('\n'),
      [
        isCN ? '文件与效率' : 'Development & Data', '',
        isCN
          ? `- [cn-only 中文](${origin}/tools/${local}/): 仅用于测试的说明`
          : `- [global-only English](${origin}/tools/${local}/): Test-only description`,
      ].join('\n'),
      [isCN ? '各语言工具目录' : 'Tool directories by language', '', ...directories].join('\n'),
      [
        isCN ? '项目' : 'Project', '',
        `- [${isCN ? '关于' : 'About'}](${origin}/about/)`,
        `- [${isCN ? '隐私说明' : 'Privacy'}](${origin}/privacy/)`,
        `- [${isCN ? '使用条款' : 'Terms'}](${origin}/terms/)`,
        `- [${isCN ? '源代码' : 'Source code'} (GitHub)](${repository})`,
      ].join('\n'),
    ]);
    const realLinks = llmsText(region).matchAll(/\]\((https:\/\/[^)]+\/tools\/[^/]+\/)\): \S/g);
    expect([...realLinks].map(([, url]) => url).sort()).toEqual(
      getPublishedTools(region).map(({ slug }) => `${origin}/tools/${slug}/`).sort(),
    );
  });
});

it('serves llms.txt as UTF-8 Markdown text', async () => {
  const response = getLlms();
  expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(await response.arrayBuffer());
  expect(text).toBe(llmsText(siteRegion));
});

describe('cross-region SEO graph', () => {
  const builtGraph = createPageGraph(registry);
  const urls = key => ['cn', 'global'].flatMap(region => builtGraph.pages(region).filter(page => page.key === key).map(page => page.url));
  const snapshot = (verified, equivalentLegalPages = []) => ({
    schemaVersion: 1,
    deployment: { revision: 'offline-test', checkedAt: '2026-11-30T00:00:00Z', urls: verified, equivalentLegalPages },
  });

  it('publishes self-referencing canonicals and reciprocal exact-page alternates when both origins have been verified', () => {
    const graph = createPageGraph(registry, snapshot(urls('tool:shared')));
    const cnZh = graph.find('/tools/shared/', 'cn');
    const globalEn = graph.find('/tools/shared/', 'global');
    const cnAlternates = graph.getSeo(cnZh);
    const globalAlternates = graph.getSeo(globalEn);
    expect(cnAlternates.canonical).toBe('https://tool4furry.cn/tools/shared/');
    expect(globalAlternates.canonical).toBe('https://tool4furry.com/tools/shared/');
    expect(cnAlternates.alternates).toEqual(globalAlternates.alternates);
    expect(cnAlternates.alternates.map(link => link.lang)).toEqual([...localTags.cn, ...localTags.global]);
    expect(cnAlternates.alternates.map(link => link.url)).toEqual([...urls('tool:shared'), globalEn.url]);
    expect(cnAlternates.ogAlternates).toEqual(['en_US', 'zh_TW', 'ja_JP', 'ko_KR', 'es_ES', 'pt_BR', 'de_DE', 'fr_FR',
      'ru_RU', 'it_IT', 'nl_NL', 'pl_PL', 'tr_TR', 'id_ID']);
    expect(graph.find('/tools/cn-only/', 'global')).toBeUndefined();
    expect(graph.find('/tools/draft/', 'cn')).toBeUndefined();
    expect(graph.find('/ja/tools/shared/', 'global')?.locale).toBe('ja');
    expect(graph.find('/ja/tools/shared/', 'cn')).toBeUndefined();
    expect(graph.find('/404.html', 'cn')).toBeUndefined();
    expect(graph.find('/lab/hero/', 'cn')).toBeUndefined();
    expect(graph.getSeo(graph.find('/tools/cn-only/', 'cn')).alternates.map(link => link.lang)).toEqual(['zh-CN', 'en-CN']);
    expect(graph.getSeo(graph.find('/tools/global-only/', 'global')).alternates.map(link => link.lang)).toEqual(localTags.global);
  });

  it('keeps not-yet-verified variants independent and adds x-default only when the cluster contains Global English', () => {
    const verified = ['https://tool4furry.cn/tools/shared/', 'https://tool4furry.com/zh/tools/shared/'];
    const graph = createPageGraph(registry, snapshot(verified));
    const cnZh = graph.find('/tools/shared/', 'cn');
    const globalZh = graph.find('/zh/tools/shared/', 'global');
    const cnEn = graph.find('/en/tools/shared/', 'cn');
    expect(graph.getSeo(cnZh).alternates.map(link => link.lang)).toEqual(['zh-CN', 'zh-Hans']);
    expect(graph.getSeo(cnZh).alternates).toEqual(graph.getSeo(globalZh).alternates);
    expect(graph.getSeo(cnEn).alternates).toEqual([{ lang: 'en-CN', url: cnEn.url }]);
    const onlyOneRegion = createPageGraph(registry, snapshot(verified.slice(0, 1)));
    expect(onlyOneRegion.getSeo(onlyOneRegion.find('/tools/shared/', 'cn')).alternates.map(link => link.lang)).toEqual(['zh-CN', 'en-CN']);
  });

  it('requires explicit legal equivalence and fails on bad snapshot URLs', () => {
    const verified = urls('privacy');
    const unreviewed = createPageGraph(registry, snapshot(verified));
    expect(unreviewed.getSeo(unreviewed.find('/privacy/', 'cn')).alternates.map(link => link.lang)).toEqual(['zh-CN', 'en-CN']);
    const reviewed = createPageGraph(registry, snapshot(verified, ['privacy']));
    expect(reviewed.getSeo(reviewed.find('/privacy/', 'cn')).alternates).toHaveLength(localTags.cn.length + localTags.global.length);
    expect(() => createPageGraph(registry, snapshot(['https://tool4furry.cn/?private=data']))).toThrow('unknown canonical URL');
    expect(() => createPageGraph(registry, snapshot(['https://tool4furry.cn/ja/']))).toThrow('unknown canonical URL');
    expect(() => createPageGraph(registry, snapshot(['https://tool4furry.cn/tools/draft/']))).toThrow('unknown canonical URL');
  });

  it('indexes all fifteen Global locales independently from cross-region verification', () => {
    const local = createPageGraph(registry);
    const verified = ['cn', 'global'].flatMap(region => local.pages(region).map(page => page.url));
    const simulated = createPageGraph(registry, snapshot(verified));
    const global = localTags.global;
    const linked = ['zh-CN', 'en-CN', ...global];
    const tool = simulated.find('/pt/tools/shared/', 'global');
    const expected = simulated.getSeo(tool).alternates;
    expect(expected.map(link => link.lang)).toEqual(linked);
    expect(expected.at(-1)).toEqual({ lang: 'x-default', url: 'https://tool4furry.com/tools/shared/' });
    for (const link of expected) {
      const url = new URL(link.url);
      const region = url.origin === regions.cn.origin ? 'cn' : 'global';
      const page = simulated.find(url.pathname, region);
      expect(page?.key).toBe('tool:shared');
      expect(simulated.getSeo(page)).toMatchObject({ canonical: link.url, alternates: expected });
    }
    expect(local.getSeo(local.find('/pt/tools/shared/', 'global')).alternates.map(link => link.lang)).toEqual(global);
    expect(simulated.getSeo(simulated.find('/pt/tools/global-only/', 'global')).alternates.map(link => link.lang)).toEqual(global);
    expect(simulated.getSeo(simulated.find('/tools/cn-only/', 'cn')).alternates.map(link => link.lang)).toEqual(['zh-CN', 'en-CN']);
    expect(simulated.getSeo(simulated.find('/pt/privacy/', 'global')).alternates.map(link => link.lang)).toEqual(global);
    const legalFixture = createPageGraph(registry, snapshot(verified, ['privacy']));
    expect(legalFixture.getSeo(legalFixture.find('/pt/privacy/', 'global')).alternates.map(link => link.lang)).toEqual(linked);
    expect(legalFixture.getSeo(legalFixture.find('/pt/terms/', 'global')).alternates.map(link => link.lang)).toEqual(global);
    for (const path of ['/en/', '/pt-br/', '/pt/404/', '/pt/tools/draft/', '/lab/canvas/'])
      expect(simulated.find(path, 'global')).toBeUndefined();
    expect(sitemapXML('global', registry)).toContain('/pt/tools/shared/');
    expect(llmsText('global', registry)).toContain('/pt/tools/)');
    expect(llmsText('global', registry)).not.toContain('/pt/tools/shared/');
    expect(sitemapXML('cn', registry)).not.toContain('/pt/');
    expect(llmsText('cn', registry)).not.toContain('/pt/');
  });
});
