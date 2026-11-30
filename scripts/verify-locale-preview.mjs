import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { staticData, unpackAstroObject } from './static-data.mjs';

const locale = process.argv[2];
const [{ getPageLocalePreview }, { locales }, { createPageGraph, publicPageGraph },
  { getToolPageContent }, { projectToolMessages }] = await Promise.all([
  'src/config/locale-preview.ts', 'src/i18n/locale-registry.ts', 'src/site/page-variants.ts',
  'src/site/tool-content.ts', 'src/i18n/tool-messages.ts',
].map(staticData));
assert(locale, 'Specify the locale used in SITE_LOCALE_PREVIEW');
const preview = getPageLocalePreview('global', false, locale);
const { prefix, fontProfile, htmlLang, ogLocale } = locales[locale];
const supplementalFont = fontProfile !== 'latin';
const supplementalFontBase = `_fonts/${fontProfile}/`;
const root = resolve('.local/i18n-preview', locale);
const files = (await readdir(root, { recursive: true })).map(path => path.replaceAll('\\', '/'));
const graph = createPageGraph(undefined, undefined, preview);
const pages = graph.pages('global').filter(page => page.locale === locale);
const candidate404 = `${prefix}/404/index.html`;
const htmlPath = ({ url }) => new URL(url).pathname.slice(1) + 'index.html';
assert.deepEqual(files.filter(path => path.startsWith(prefix + '/') && path.endsWith('.html')).sort(),
  [...pages.map(htmlPath), candidate404].sort());
assert.deepEqual(files.filter(path => path.startsWith('_fonts/') && path.endsWith('/wght.css')),
  supplementalFont ? [supplementalFontBase + 'wght.css'] : []);
if (!supplementalFont) assert(!files.some(path => path.startsWith('_fonts/')));
for (const [id, metadata] of Object.entries(locales)) {
  if (id === 'en' || id === 'zh' || id === locale) continue;
  assert(!files.some(path => path.startsWith(metadata.prefix + '/')), 'Candidate leakage: ' + id);
}
const read = path => readFile(resolve(root, path), 'utf8');

for (const page of pages) {
  const { window } = new JSDOM(await read(htmlPath(page)));
  const document = window.document;
  assert.equal(document.documentElement.lang, htmlLang);
  assert.equal(document.documentElement.dataset.fontProfile, fontProfile);
  assert.equal(document.querySelectorAll('h1').length, 1);
  assert.equal(document.querySelector('link[rel="canonical"]').href, page.url);
  assert.equal(document.querySelector('meta[name="robots"]').content, 'noindex, nofollow');
  assert.equal(document.querySelector('meta[property="og:locale"]').content, ogLocale);
  assert.equal(document.querySelectorAll('link[rel="alternate"][hreflang]').length, 0);
  assert.equal(Boolean(document.querySelector(`link[rel="stylesheet"][href="/${supplementalFontBase}wght.css"]`)), supplementalFont);
  if (page.tool) {
    const tool = page.tool;
    const copy = getToolPageContent(tool, 'global', undefined, false, locale);
    assert.equal(document.title, copy.title);
    assert.equal(document.querySelector('meta[name="description"]').content, copy.description);
    assert.equal(document.querySelector('h1').textContent, copy.h1);
    const props = JSON.parse(document.querySelector('astro-island[props]').getAttribute('props'));
    assert.equal(props.locale[1], locale);
    const [kind, projectedMessages] = props.messageProjection;
    assert.equal(kind, 0);
    assert.deepEqual(unpackAstroObject(projectedMessages), projectToolMessages(tool.id, locale));
  }
  window.close();
}
const { window } = new JSDOM(await read(candidate404));
assert.equal(window.document.documentElement.lang, htmlLang);
assert.equal(window.document.querySelector('meta[name="robots"]').content, 'noindex, nofollow');
assert(!window.document.querySelector('link[rel="canonical"]'));
window.close();

const sitemap = await read('sitemap-0.xml');
const llms = await read('llms.txt');
const published = publicPageGraph.pages('global');
assert.equal([...sitemap.matchAll(/<loc>/g)].length, published.length);
assert(!sitemap.includes(`/${prefix}/`) && !llms.includes(`/${prefix}/`));
assert(!files.some(file => file.includes('/qr-code-generator/') || /^lab\//.test(file)));

for (const page of pages) {
  const { alternates } = graph.getSeo(page);
  assert(alternates.some(alternate => alternate.url === page.url && alternate.lang === locales[locale].hreflang));
  for (const alternate of alternates) {
    const target = graph.find(new URL(alternate.url).pathname, 'global');
    assert(target?.key === page.key);
    assert.deepEqual(graph.getSeo(target).alternates, alternates);
  }
}

let fonts;
let css;
if (supplementalFont) {
  fonts = files.filter(path => path.startsWith(supplementalFontBase) && path.endsWith('.woff2'));
  css = await read(supplementalFontBase + 'wght.css');
  const declarations = [...css.matchAll(/url\(\.\/([^)]*)\)/g)].map(([, file]) => supplementalFontBase + file);
  assert.deepEqual(declarations.sort(), fonts.sort());
  assert.match(css, /font-display: swap/);
  const upstream = resolve('node_modules', '@fontsource-variable', 'noto-sans-' + fontProfile, 'LICENSE');
  assert.deepEqual(await read(supplementalFontBase + 'OFL.txt'), await readFile(upstream, 'utf8'));
} else {
  fonts = files.filter(path => /^_astro\/dm-sans-latin(?:-ext)?-wght-normal[.-].*\.woff2$/.test(path));
  assert.equal(fonts.length, 2, 'Expected DM Sans Latin and Latin Extended WOFF2');
  const sheets = await Promise.all(files.filter(path => path.endsWith('.css')).map(read));
  const fontNames = fonts.map(file => file.slice('_astro/'.length));
  css = sheets.find(sheet => fontNames.every(name => sheet.includes(name))) ?? '';
  for (const file of fonts) {
    const declaration = css.split('}').find(rule => rule.includes(file.slice('_astro/'.length)));
    assert(declaration?.includes('unicode-range:'), file);
    assert.match(declaration, /font-display:\s*swap/);
  }
}
assert.match(css, /unicode-range:/);
const bytes = (await Promise.all(fonts.map(path => stat(resolve(root, path))))).reduce((sum, item) => sum + item.size, 0);
console.log(JSON.stringify({ locale, prefix, htmlLang, ogLocale, candidates: pages.length, localized404: true,
  discoveryURLs: published.length, fontProfile, fontFiles: fonts.length, fontBytes: bytes, cssBytes: Buffer.byteLength(css) }));
