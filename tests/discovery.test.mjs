import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { regions } from '../src/config/region';
import { publicPages, robotsText, sitemapIndex, sitemapXML, securityText, llmsText } from '../src/site/discovery';
import { createPageGraph } from '../src/site/page-variants';
import { getPageLocalePreview } from '../src/config/locale-preview';
import { fixtureTool } from './fixtures/tools';

const registry = [
  fixtureTool('shared'), fixtureTool('cn-only', { regions: ['cn'] }),
  fixtureTool('global-only', { regions: ['global'] }), fixtureTool('draft', { status: 'draft' }),
];
const parseXML = (text) => new JSDOM(text, { contentType: 'application/xml' }).window.document;

describe.each(['cn', 'global'])('%s discovery', region => {
  it('indexes both actual locales and only regional published tools', () => {
    const pages = publicPages(region, registry);
    const origin = regions[region].origin;
    const secondary = region === 'cn' ? 'en' : 'zh';
    const local = region === 'cn' ? 'cn-only' : 'global-only';
    const expected = ['', `${secondary}/`].flatMap(prefix =>
      ['', 'tools/', 'about/', 'privacy/', 'terms/', 'tools/shared/', `tools/${local}/`]
        .map(path => `${origin}/${prefix}${path}`));
    expect(new Set(pages.map(page => page.url))).toEqual(new Set(expected));
    expect(pages).toHaveLength(14);
    for (const page of pages) {
      expect(page.label.trim()).not.toBe('');
      expect(page.alternates.map(link => link.lang)).toEqual(region === 'cn' ? ['zh-CN', 'en-CN'] : ['zh-Hans', 'en', 'x-default']);
      for (const alternate of page.alternates)
        expect(pages.find(other => other.url === alternate.url)?.alternates).toEqual(page.alternates);
    }
    const changed = registry.map(tool => tool.id === 'shared' ? { ...tool, status: 'draft' } : tool);
    expect(publicPages(region, changed).map(page => page.url)).not.toContain(`${origin}/tools/shared/`);
    const actualPages = publicPages(region);
    expect(actualPages).toHaveLength(66);
    expect(actualPages.filter(page => new URL(page.url).pathname.match(/\/tools\/[^/]+\/$/))).toHaveLength(56);
    for (const slug of ['image-converter', 'image-resize-crop', 'palette-extractor', 'image-compressor', 'comic-page-organizer', 'image-watermark', 'exif-metadata', 'pdf-merge', 'pdf-split', 'images-to-pdf', 'zip-manager', 'batch-file-renamer', 'file-hash', 'text-cleaner', 'text-diff', 'subtitle-tools', 'json-formatter', 'url-base64', 'timestamp-converter', 'color-contrast', 'audio-trimmer', 'markdown-editor', 'video-frame-extractor', 'csv-json-converter', 'code-image-generator', 'svg-converter', 'regex-tester', 'uuid-generator']) {
      const toolURLs = [`${origin}/${region === 'cn' ? '' : 'zh/'}tools/${slug}/`, `${origin}/${region === 'cn' ? 'en/' : ''}tools/${slug}/`];
      expect(actualPages.filter(page => page.url.includes(`/tools/${slug}/`)).map(page => page.url)).toEqual(toolURLs);
      const sitemapURLs = [...parseXML(sitemapXML(region)).querySelectorAll('url > loc')].map(node => node.textContent);
      for (const url of toolURLs) {
        expect(sitemapURLs).toContain(url);
        expect(llmsText(region)).toContain(`](${url})`);
      }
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
    expect(map.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')).toHaveLength(region === 'cn' ? 28 : 42);
    expect(map.querySelector('lastmod')).toBeNull();
    expect(robotsText(region)).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${regions[region].origin}/sitemap-index.xml\n`);
  });
  it('uses a single RFC 9116 contact template and a build-relative UTC expiry', () => {
    const text = securityText(region, new Date('2026-01-01T00:00:00Z'));
    expect(text).toBe(`Contact: mailto:contact@librecosta.com\nExpires: 2026-06-30T00:00:00.000Z\nPreferred-Languages: zh, en\nCanonical: ${regions[region].origin}/.well-known/security.txt\n`);
    expect(securityText(region, new Date('2026-01-02T00:00:00Z'))).toContain('2026-07-01T00:00:00.000Z');
    expect(text).not.toMatch(/Policy:|Encryption:|Acknowledgments:|Hiring:/);
  });
  it('provides only real local content links in the optional Markdown index', () => {
    const text = llmsText(region, registry);
    expect(text).toContain('## 简体中文');
    expect(text).toContain('## English');
    const urls = [...text.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(match => match[1]);
    expect(urls).toEqual(publicPages(region, registry).map(page => page.url));
    expect(text).not.toMatch(/\/lab\/|\/preview\/|\/404|\/docs\/|\/blog\/|\/tools\/draft\/|undefined/);
  });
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
    expect(cnAlternates.alternates).toEqual([
      { lang: 'zh-CN', url: 'https://tool4furry.cn/tools/shared/' },
      { lang: 'en-CN', url: 'https://tool4furry.cn/en/tools/shared/' },
      { lang: 'zh-Hans', url: 'https://tool4furry.com/zh/tools/shared/' },
      { lang: 'en', url: 'https://tool4furry.com/tools/shared/' },
      { lang: 'x-default', url: 'https://tool4furry.com/tools/shared/' },
    ]);
    expect(cnAlternates.ogAlternates).toEqual(['en_US']);
    expect(graph.find('/tools/cn-only/', 'global')).toBeUndefined();
    expect(graph.find('/tools/draft/', 'cn')).toBeUndefined();
    expect(graph.find('/ja/tools/shared/', 'global')).toBeUndefined();
    expect(graph.find('/404.html', 'cn')).toBeUndefined();
    expect(graph.find('/lab/hero/', 'cn')).toBeUndefined();
    expect(graph.getSeo(graph.find('/tools/cn-only/', 'cn')).alternates.map(link => link.lang)).toEqual(['zh-CN', 'en-CN']);
    expect(graph.getSeo(graph.find('/tools/global-only/', 'global')).alternates.map(link => link.lang)).toEqual(['zh-Hans', 'en', 'x-default']);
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
    expect(reviewed.getSeo(reviewed.find('/privacy/', 'cn')).alternates).toHaveLength(5);
    expect(() => createPageGraph(registry, snapshot(['https://tool4furry.cn/?private=data']))).toThrow('unknown canonical URL');
    expect(() => createPageGraph(registry, snapshot(['https://tool4furry.com/ja/']))).toThrow('unknown canonical URL');
    expect(() => createPageGraph(registry, snapshot(['https://tool4furry.cn/tools/draft/']))).toThrow('unknown canonical URL');
  });

  it('models all nine local and eleven cross-region variants without activating candidate discovery', () => {
    const preview = getPageLocalePreview('global', false, 'all');
    const local = createPageGraph(registry, undefined, preview);
    const verified = ['cn', 'global'].flatMap(region => local.pages(region).map(page => page.url));
    const simulated = createPageGraph(registry, snapshot(verified), preview);
    const global = ['zh-Hans', 'en', 'zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr', 'x-default'];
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
    const legalFixture = createPageGraph(registry, snapshot(verified, ['privacy']), preview);
    expect(legalFixture.getSeo(legalFixture.find('/pt/privacy/', 'global')).alternates.map(link => link.lang)).toEqual(linked);
    expect(legalFixture.getSeo(legalFixture.find('/pt/terms/', 'global')).alternates.map(link => link.lang)).toEqual(global);
    for (const path of ['/en/', '/pt-br/', '/pt/404/', '/pt/tools/draft/', '/lab/canvas/'])
      expect(simulated.find(path, 'global')).toBeUndefined();
    expect(sitemapXML('global', registry)).not.toContain('/pt/');
    expect(llmsText('global', registry)).not.toContain('/pt/');
  });
});
