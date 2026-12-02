import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { staticData, unpackAstroObject } from './static-data.mjs';
import { localeFontFamilies, localeFontStylesheet } from './locale-fonts.mjs';

const selection = process.argv[2];
const [{ getPageLocalePreview }, { locales, localeMetadata }, { createPageGraph, publicPageGraph },
  { getToolPageContent }, { projectToolMessages }, { getSiteMessages }, { getInformationContent },
  { getCatalogMessages }, { regions }, { sitemapIndex, robotsText, llmsText }] = await Promise.all([
  'src/config/locale-preview.ts', 'src/i18n/locale.ts', 'src/site/page-variants.ts',
  'src/site/tool-content.ts', 'src/i18n/tool-messages.ts', 'src/i18n/messages.ts', 'src/site/information-content.ts',
  'src/site/catalog-copy.ts', 'src/config/region.ts', 'src/site/discovery.ts',
].map(staticData));
assert(selection, 'Specify the locale or all used in SITE_LOCALE_PREVIEW');
const preview = getPageLocalePreview('global', false, selection);
assert(preview, 'No available candidate locales');
const root = resolve('.local/i18n-preview', selection);
const files = (await readdir(root, { recursive: true })).map(path => path.replaceAll('\\', '/'));
const graph = createPageGraph(undefined, undefined, preview);
const published = publicPageGraph.pages('global');
const pages = graph.pages('global');
const candidates = pages.filter(page => preview.locales.includes(page.locale));
const candidate404s = preview.locales.map(locale => [locale, `${locales[locale].prefix}/404/index.html`]);
const htmlPath = ({ url }) => new URL(url).pathname.slice(1) + 'index.html';
const publicHTMLFiles = (await readdir('public', { withFileTypes: true }))
  .filter(file => file.isFile() && file.name.endsWith('.html')).map(file => file.name);
assert.deepEqual(files.filter(path => path.endsWith('.html')).sort(),
  ['404.html', ...publicHTMLFiles, ...pages.map(htmlPath), ...candidate404s.map(([, path]) => path)].sort());
const profileOf = locale => localeMetadata('global', locale).fontProfile;
const supplementalProfiles = [...new Set(pages.map(page => profileOf(page.locale)))].filter(profile => Object.hasOwn(localeFontFamilies, profile));
const fontRoots = files.filter(path => /^_fonts\/[^/]+$/.test(path)).map(path => path.split('/')[1]);
assert.deepEqual(fontRoots.sort(), supplementalProfiles.sort());
assert(!files.some(path => /(?:^|\/)lab\/|LabRuntime\./.test(path)), 'DEV Lab resources in the candidate build');
if (!published.some(page => page.tool?.id === 'qr-code-generator'))
  assert(!files.some(path => /(?:^|\/)qr-code-generator\/|(?:QrStudio|qr-scan\.worker)\./.test(path)), 'Draft QR resources in the candidate build');
const read = path => readFile(resolve(root, path), 'utf8');
const text = (document, selector) => document.querySelector(selector)?.textContent.trim();
const meta = (document, selector) => document.querySelector(selector)?.content;
const plain = value => value.replaceAll('**', '').trim();
const listText = (document, selector) => [...document.querySelectorAll(selector)].map(node => node.textContent.trim());

for (const page of pages) {
  const { window } = new JSDOM(await read(htmlPath(page)));
  const document = window.document;
  const { locale, key } = page;
  const { htmlLang, direction, fontProfile, ogLocale } = localeMetadata('global', locale);
  const candidate = preview.locales.includes(locale);
  const copy = getSiteMessages(locale);
  assert.equal(document.documentElement.lang, htmlLang);
  assert.equal(document.documentElement.dir, direction);
  assert.equal(document.documentElement.dataset.fontProfile, fontProfile);
  assert.equal(document.querySelectorAll('h1').length, 1);
  assert.equal(document.querySelector('link[rel="canonical"]').href, page.url);
  assert.deepEqual(
    [...document.querySelectorAll('meta[name="robots"]')].map(tag => tag.content),
    [candidate ? 'noindex, nofollow' : 'index, follow'],
  );
  assert.equal(meta(document, 'meta[property="og:locale"]'), ogLocale);
  const links = [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(link => ({ lang: link.hreflang, url: link.href }));
  const actual = publicPageGraph.find(new URL(page.url).pathname, 'global');
  assert.deepEqual(links, candidate ? [] : publicPageGraph.getSeo(actual).alternates);
  const supplemental = supplementalProfiles.includes(fontProfile) ? [`/_fonts/${fontProfile}/wght.css`] : [];
  assert.deepEqual([...document.querySelectorAll('link[rel="stylesheet"][href^="/_fonts/"]')].map(link => link.getAttribute('href')), supplemental);
  const menu = document.querySelector('[data-language-menu]');
  const options = [...menu.querySelectorAll('a[data-language-link]')];
  const menuVariants = (selection === 'all' || candidate ? pages : published).filter(item => item.key === key);
  assert.deepEqual(options.map(link => [link.getAttribute('href'), link.textContent.trim(), link.hreflang]),
    menuVariants.map(item => [new URL(item.url).pathname, locales[item.locale].nativeName, localeMetadata('global', item.locale).hreflang]));
  assert.deepEqual(options.filter(link => link.getAttribute('aria-current') === 'true').map(link => link.getAttribute('href')),
    [new URL(page.url).pathname]);
  if (!candidate) {
    assert.equal(meta(document, 'meta[property="og:title"]'), document.title);
    assert.equal(meta(document, 'meta[property="og:url"]'), page.url);
    assert.equal(meta(document, 'meta[name="twitter:card"]'), 'summary_large_image');
    assert.equal(meta(document, 'meta[name="twitter:description"]'), meta(document, 'meta[name="description"]'));
  }
  const schema = document.querySelector('#t4f-website');
  if (key === 'home' && locale === regions.global.defaultLocale) {
    assert.deepEqual(JSON.parse(schema.textContent), {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Tool4Furry',
      url: page.url,
      publisher: {
        '@type': 'Organization',
        '@id': 'https://librecosta.com/#organization',
        name: 'LibreCosta',
        url: 'https://librecosta.com/',
      },
    });
  } else assert.equal(schema, null);
  if (page.tool) {
    const tool = page.tool;
    const content = getToolPageContent(tool, 'global', undefined, false, locale);
    assert.equal(document.title, content.title);
    assert.equal(meta(document, 'meta[name="description"]'), content.description);
    assert.equal(text(document, 'h1'), content.h1);
    assert.equal(text(document, '[data-tool-intro] > p'), content.intro);
    const sections = [['steps', 'li', content.headings?.steps ?? copy.toolSteps],
      ['limitations', 'li', content.headings?.limitations ?? copy.toolLimitations]];
    for (const [field, selector, heading] of sections) {
      if (content[field]?.length) assert.equal(text(document, `#tool-${field}`), heading);
      assert.deepEqual(listText(document, `[aria-labelledby="tool-${field}"] ${selector}`), (content[field] ?? []).map(plain));
    }
    if (content.faq?.length) assert.equal(text(document, '#tool-faq'), content.headings?.faq ?? copy.toolFaq);
    assert.deepEqual(listText(document, '[aria-labelledby="tool-faq"] summary > span'), (content.faq ?? []).map(item => item.question));
    assert.deepEqual(listText(document, '[aria-labelledby="tool-faq"] details > p'), (content.faq ?? []).map(item => item.answer));
    assert.deepEqual(listText(document, '[data-tool-guide] > details > ul li'), (content.features ?? []).map(plain));
    const props = JSON.parse(document.querySelector('astro-island[props]').getAttribute('props'));
    assert.equal(props.locale[1], locale);
    const [kind, projectedMessages] = props.messageProjection;
    assert.equal(kind, 0);
    assert.deepEqual(unpackAstroObject(projectedMessages), projectToolMessages(tool.id, locale));
  } else if (key === 'home' || key === 'catalog') {
    assert.equal(document.title, key === 'home' ? copy.homeTitle : copy.catalogTitle);
    assert.equal(meta(document, 'meta[name="description"]'), key === 'home' ? copy.homeDescription : copy.catalogDescription);
    if (key === 'catalog') {
      const catalog = document.querySelector('[data-tools-catalog]');
      assert.equal(catalog.dataset.locale, localeMetadata('global', locale).intlLocale);
      assert.deepEqual(JSON.parse(catalog.dataset.catalogMessages), getCatalogMessages(locale).interactive);
    }
  } else {
    const content = getInformationContent('global', locale, key);
    assert.equal(document.title, content.title);
    assert.equal(meta(document, 'meta[name="description"]'), content.description);
    assert.equal(text(document, 'h1'), content.h1);
    assert.deepEqual(listText(document, 'main h2'), content.sections.map(section => section.heading));
    assert.deepEqual(listText(document, 'main section > p'), content.sections.flatMap(section => section.paragraphs));
    assert.deepEqual(listText(document, 'main section a'), content.sections.flatMap(section => (section.links ?? []).map(link => link.label)));
  }
  window.close();
}
for (const [locale, path] of candidate404s) {
  const { window } = new JSDOM(await read(path));
  assert.equal(window.document.documentElement.lang, locales[locale].htmlLang);
  assert.equal(meta(window.document, 'meta[name="robots"]'), 'noindex, nofollow');
  assert(!window.document.querySelector('link[rel="canonical"], link[rel="alternate"][hreflang]'));
  window.close();
}

const sitemap = new JSDOM(await read('sitemap-0.xml'), { contentType: 'application/xml' });
const entries = [...sitemap.window.document.querySelectorAll('url')];
assert.deepEqual(entries.map(entry => text(entry, 'loc')), published.map(page => page.url));
for (const [index, entry] of entries.entries()) {
  const links = [...entry.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')];
  assert.deepEqual(links.map(link => ({ lang: link.getAttribute('hreflang'), url: link.getAttribute('href') })),
    publicPageGraph.getSeo(published[index]).alternates);
}
sitemap.window.close();
assert.equal(await read('sitemap-index.xml'), sitemapIndex('global'));
assert.equal(await read('robots.txt'), robotsText('global'));
assert.match(await read('.well-known/security.txt'), /^Preferred-Languages: zh, en$/m);
const llms = await read('llms.txt');
assert.equal(llms, llmsText('global'), 'Locale preview leaves the published llms.txt unchanged');

const variantsByUrl = new Map([...graph.pages('cn'), ...pages].map(page => [page.url, page]));
for (const page of pages) {
  const { alternates } = graph.getSeo(page);
  assert(alternates.some(alternate => alternate.url === page.url && alternate.lang === locales[page.locale].hreflang));
  assert.equal(new Set(alternates.map(link => link.lang)).size, alternates.length);
  for (const alternate of alternates) {
    const target = variantsByUrl.get(alternate.url);
    assert(target?.key === page.key);
    assert.deepEqual(graph.getSeo(target).alternates, alternates);
  }
}

const fontStats = {};
for (const profile of supplementalProfiles) {
  const base = `_fonts/${profile}/`;
  const fonts = files.filter(path => path.startsWith(base) && path.endsWith('.woff2'));
  const css = await read(base + 'wght.css');
  const declarations = [...css.matchAll(/url\(\.\/([^)]*)\)/g)].map(([, file]) => base + file);
  assert.deepEqual(declarations.sort(), fonts.sort());
  assert.match(css, /font-display: swap/);
  assert.match(css, /unicode-range:/);
  const upstream = resolve('node_modules', '@fontsource-variable', localeFontFamilies[profile]);
  assert.equal(css, localeFontStylesheet(profile, await readFile(resolve(upstream, 'wght.css'), 'utf8')));
  assert.deepEqual(await read(base + 'OFL.txt'), await readFile(resolve(upstream, 'LICENSE'), 'utf8'));
  fontStats[profile] = await fontSize(fonts, css);
}
if (selection === 'all' || !supplementalProfiles.length) {
  const fonts = files.filter(path => /^_astro\/dm-sans-latin(?:-ext)?-wght-normal[.-].*\.woff2$/.test(path));
  assert.equal(fonts.length, 2, 'Expected DM Sans Latin and Latin Extended WOFF2');
  const sheets = await Promise.all(files.filter(path => path.endsWith('.css')).map(read));
  const fontNames = fonts.map(file => file.slice('_astro/'.length));
  const css = sheets.find(sheet => fontNames.every(name => sheet.includes(name))) ?? '';
  for (const file of fonts) {
    const declaration = css.split('}').find(rule => rule.includes(file.slice('_astro/'.length)));
    assert(declaration?.includes('unicode-range:'), file);
    assert.match(declaration, /font-display:\s*swap/);
  }
  fontStats.latin = await fontSize(fonts, css);
}

async function fontSize(fonts, css) {
  const sizes = await Promise.all(fonts.map(path => stat(resolve(root, path))));
  return { fontFiles: fonts.length, fontBytes: sizes.reduce((sum, item) => sum + item.size, 0), cssBytes: Buffer.byteLength(css) };
}

const report = selection === 'all'
  ? { locales: [...new Set(pages.map(page => page.locale))], pages: pages.length,
    toolPages: pages.filter(page => page.tool).length, candidates: candidates.length,
    localized404s: candidate404s.length, discoveryURLs: published.length, fonts: fontStats }
  : { locale: selection, ...Object.fromEntries(['prefix', 'htmlLang', 'ogLocale', 'fontProfile'].map(key => [key, locales[selection][key]])),
    candidates: candidates.length, localized404: true, discoveryURLs: published.length, ...fontStats[profileOf(selection)] };
console.log(JSON.stringify(report));
