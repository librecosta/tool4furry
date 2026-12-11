import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';
import ts from 'typescript';
import { staticData, unpackAstroObject } from './static-data.mjs';
import { localeFontFamilies, localeFontStylesheet } from './locale-fonts.mjs';
import { scopedToolStyles, toolStyleOwners } from './tool-style-scope.mjs';
import { maxFileBytes, removalAssetPrefix, verifyRemovalAssets } from './background-remover-package.mjs';

const { imageConverterContent } = await staticData('src/site/image-converter-content.ts');
const { defaultTheme } = await staticData('src/styles/theme.ts');
const { imageResizeCropContent } = await staticData('src/site/image-resize-crop-content.ts');
const { paletteExtractorContent } = await staticData('src/site/palette-extractor-content.ts');
const { imageCompressorContent, comicPageOrganizerContent, imageWatermarkContent, exifMetadataContent } = await staticData('src/site/image-basics-content.ts');
const { generalToolboxContent } = await staticData('src/site/general-toolbox-content.ts');
const { tools } = await staticData('src/tools/registry.ts');
const { getToolIcon } = await staticData('src/site/tool-icons.ts');
const { getCatalogEntries, getHomepageEntries } = await staticData('src/site/catalog.ts');
const { getRelatedCatalogEntries, toolPageContents } = await staticData('src/site/tool-content.ts');
const { getInformationContent, sourceRepositoryUrl } = await staticData('src/site/information-content.ts');
const { getCommunityCards } = await staticData('src/site/home-community.ts');
const { homepageCopy, homepagePillars, homepageStories, roleShowcases, getRoleShowcases } = await staticData('src/site/homepage-showcase.ts');
const { getToolboxDisclosureData } = await staticData('src/site/toolbox-navigation.ts');
const { getLanguageMenu } = await staticData('src/site/language.ts');
const { getComplianceEntries } = await staticData('src/config/compliance.ts');
const { defaultLocale, locales, localeMetadata, localePaths, localizedPath, publishedLocales } = await staticData('src/i18n/locale.ts');
const { publicPageGraph, staticPages } = await staticData('src/site/page-variants.ts');
const { getPageKeywords } = await staticData('src/site/localized/metadata-keywords.ts');
const { llmsText } = await staticData('src/site/discovery.ts');
const { telegramPublishingGuide } = await staticData('src/site/localized/telegram-publishing-guide.ts');
const { discordStickerExportStep } = await staticData('src/site/localized/discord-sticker-guide.ts');
const { getCatalogMessages } = await staticData('src/site/catalog-copy.ts');
const { projectToolMessages } = await staticData('src/i18n/tool-messages.ts');
const { getSiteMessages, getToolChromeMessages } = await staticData('src/i18n/messages.ts');
const tabularWorkerMessages = /csv-json-converter\.(theConvertedOutputExceeds64Mib|couldNotDetermineTheCsvDelimiterChoose)/;
const verifiedAssets = new Map();
async function assertImportedAsset(url, source) {
  assert(source.startsWith('src/assets/'), 'Only component-owned sources are audited as imported assets');
  assert(/^\/_astro\/[^/?#]+\.(?:png|avif|svg|webp|jpe?g|ico)$/.test(url), `Local emitted asset URL: ${url}`);
  assert(!url.includes('..') && files.includes(url.slice(1)), `Asset exists in this regional output: ${url}`);
  assert.notEqual(url.slice(url.lastIndexOf('/') + 1), source.slice(source.lastIndexOf('/') + 1), 'Imported assets carry a build hash');
  const key = `${url}\0${source}`;
  if (!verifiedAssets.has(key)) {
    const bytes = await readFile(resolve(root, url.slice(1)));
    assert.deepEqual(bytes, await readFile(resolve(source)), `Approved source bytes unchanged: ${source}`);
    verifiedAssets.set(key, bytes);
  }
  return verifiedAssets.get(key);
}
async function assertToolIcon(container, id, size) {
  const paths = getToolIcon(id);
  const icon = container.querySelector(paths ? 'img[data-tool-icon]' : 'svg[data-tool-icon-fallback]');
  assert(icon, `Tool icon is present for ${id}`);
  assert.equal(icon.getAttribute('width'), String(size), 'Tool icon reserves its display width');
  assert.equal(icon.getAttribute('height'), String(size), 'Tool icon reserves its display height');
  if (paths) {
    assert.equal(icon.dataset.toolIcon, id, 'Pixel icon matches the adjacent tool');
    await assertImportedAsset(icon.getAttribute('src'), paths[size <= 32 ? 32 : 128]);
    const candidates = icon.getAttribute('srcset')?.split(',').map(value => value.trim().split(/\s+/));
    assert.deepEqual(candidates?.map(([, width]) => width), ['32w', '128w']);
    for (const [url, width] of candidates) await assertImportedAsset(url, paths[Number.parseInt(width)]);
    assert.equal(icon.getAttribute('sizes'), `${size}px`);
    assert.equal(icon.getAttribute('alt'), '', 'Decorative icon does not repeat the tool name');
  } else {
    assert.equal(icon.getAttribute('aria-hidden'), 'true', 'Unknown tool retains a decorative fallback');
  }
}

const plain = text => text.replaceAll('**', '').replace(/\s+/g, ' ').trim();
const toolLongCopy = Object.values(toolPageContents).flatMap(contents => Object.values(contents)).flatMap(content => [
  ...(content.steps ?? []), ...(content.limitations ?? []),
  ...(content.faq ?? []).flatMap(item => [item.question, item.answer]), ...(content.features ?? []),
]);
function assertToolContent(dom, locale, contents, faqCount = 6, instructionCount = 4, limitationCount = instructionCount) {
  const toolId = dom.querySelector('main[data-tool-id]')?.dataset.toolId;
  const expected = contents[locale] ?? toolPageContents[toolId]?.[locale];
  assert(expected, `Missing published guide source: ${locale}/${toolId}`);
  assert.equal(dom.title, expected.title);
  assert.equal(dom.querySelector('meta[name="description"]')?.content, expected.description);
  assert.deepEqual([...dom.querySelectorAll('h1')].map(node => node.textContent), [expected.h1]);
  assert.equal(dom.querySelector('[data-tool-intro] p')?.textContent, expected.intro);
  const guide = dom.querySelector('[data-tool-guide]');
  assert(guide && !guide.closest('astro-island'), 'The full guide is static Astro HTML outside hydration');
  for (const [key, heading] of Object.entries(expected.headings ?? {}))
    assert.equal(guide.querySelector(`#tool-${key}`)?.textContent, heading);
  assert.equal(guide.querySelectorAll(':scope > details').length, expected.features?.length ? 1 : 0,
    'Only tools with optional feature content receive a feature overview');
  assert.deepEqual([...guide.querySelectorAll(':scope > details > ul > li')].map(node => plain(node.textContent)),
    (expected.features ?? []).map(plain), 'Features use the current localized guide source');
  for (const [key, selector] of [['steps', '#tool-steps + ol > li'], ['limitations', '#tool-limitations + ul > li']]) {
    assert.equal(expected[key].length, key === 'steps' ? instructionCount : limitationCount);
    assert.deepEqual([...guide.querySelectorAll(selector)].map(node => plain(node.textContent)), expected[key].map(plain));
    assert.deepEqual([...guide.querySelectorAll(`${selector} strong`)].map(node => node.textContent),
      expected[key].flatMap(text => [...text.matchAll(/\*\*([^*]+)\*\*/g)].map(match => match[1])), 'Limited Markdown emphasis stays semantic HTML');
  }
  assert.equal(expected.faq.length, faqCount);
  const faq = [...guide.querySelectorAll('[aria-labelledby="tool-faq"] > details')];
  assert.equal(faq.length, faqCount);
  for (const [index, item] of faq.entries()) {
    assert.equal(item.firstElementChild.tagName, 'SUMMARY');
    assert.equal(item.querySelector('summary span')?.textContent, expected.faq[index].question);
    assert.equal(item.querySelector('summary svg')?.getAttribute('aria-hidden'), 'true');
    assert.equal(item.querySelector('p')?.textContent, expected.faq[index].answer);
  }
}

// The translation payload uses Astro's serialized plain strings and records.
const appearanceSource = (await readFile('src/styles/appearance-controller.js', 'utf8')).replace(/\r\n?/g, '\n');
const navigationSource = (await readFile('src/styles/navigation-disclosure.js', 'utf8')).replace(/\r\n?/g, '\n');
const pillarsSource = (await readFile('src/styles/pillars-reveal.js', 'utf8')).replace(/\r\n?/g, '\n');
const storiesSource = (await readFile('src/styles/stories-reveal.js', 'utf8')).replace(/\r\n?/g, '\n');
const principlesSource = (await readFile('src/styles/principles-reveal.js', 'utf8')).replace(/\r\n?/g, '\n');
const scrollMetrics = (await readFile('src/ui/scroll-metrics.js', 'utf8')).replace(/\r\n?/g, '\n');
const scrollSource = (await readFile('src/styles/document-scroll.js', 'utf8')).replace(/\r\n?/g, '\n');
const documentScrollSource = `(() => {\n${scrollMetrics.replace('export function ', 'function ')}\n${scrollSource}\n})();`;
function assertDocumentScroll(dom, enabled = !dom.querySelector('[data-workbench="canvas"], [data-tools-catalog]')) {
  const scripts = dom.querySelectorAll('script#t4f-document-scroll');
  const docks = dom.querySelectorAll('[data-document-dock]');
  if (!enabled) {
    assert.equal(scripts.length, 0, 'Canvas/catalog never receives the document dock script');
    assert.equal(docks.length, 0, 'Canvas/catalog never receives a document dock');
    return;
  }
  assert.equal(scripts.length, 1, 'One audited document-scroll enhancement');
  assert.equal(scripts[0].parentElement, dom.body);
  assert.deepEqual([...scripts[0].attributes].map(attribute => attribute.name), ['id']);
  assert.equal(scripts[0].textContent.trim(), documentScrollSource.trim());
  assert.equal(docks.length, 1);
  assert(docks[0].hidden && docks[0].hasAttribute('inert') && docks[0].getAttribute('aria-hidden') === 'true');
  const orb = docks[0].querySelector('svg');
  assert.equal(orb?.getAttribute('viewBox'), '0 0 56 56');
  assert.equal(orb.getAttribute('shape-rendering'), 'crispEdges');
  assert.equal(orb.querySelectorAll('[data-scroll-segment]').length, 24, 'Discrete pixel progress segments');
  assert.equal(orb.querySelectorAll('defs > g').length, 10, 'Ten locally drawn pixel numeral glyphs');
  assert.equal(orb.querySelectorAll('[data-scroll-digit]').length, 3, 'Pixel slots accommodate 00–100');
  assert.equal(orb.querySelectorAll('[data-scroll-particle]').length, 7, 'TuneShape hover pixels');
  assert(!orb.querySelector('text, image, circle, [rx], [stroke-dasharray]'), 'No font, image, smooth ring or rounded-card fallback');
}
function assertNavigationScript(dom) {
  const scripts = dom.querySelectorAll('script#t4f-navigation');
  assert.equal(scripts.length, 1, 'Exactly one independent navigation enhancement');
  const script = scripts[0];
  assert.equal(script.parentElement, dom.body, 'Navigation enhancement runs after static content');
  assert.deepEqual([...script.attributes].map(attribute => attribute.name), ['id']);
  assert.equal(script.textContent.trim(), navigationSource.trim(), 'Only the audited disclosure script is allowed');
}
function assertAppearanceScript(dom) {
  const scripts = dom.querySelectorAll('script#t4f-appearance');
  assert.equal(scripts.length, 1, 'Exactly one shared appearance initializer');
  const script = scripts[0];
  assert.equal(script.parentElement, dom.head, 'Theme restores synchronously in head');
  assert(!script.hasAttribute('src') && !script.hasAttribute('type') && !script.hasAttribute('defer') && !script.hasAttribute('async'));
  assert.equal(script.textContent.trim(), appearanceSource.trim(), 'Only the audited theme controller is allowed');
  assert.equal(script.dataset.default, 'dark');
  assert.deepEqual(JSON.parse(script.dataset.regionOrigins), ['https://tool4furry.cn', 'https://tool4furry.com']);
  assert.deepEqual([...script.attributes].map(attribute => attribute.name), ['id', 'data-default', 'data-region-origins'],
    'Appearance needs no legacy theme-class payload');
  return script;
}
function assertStaticNavigation(dom, homepage = false) {
  const workbench = dom.documentElement.hasAttribute('data-catalog-workbench');
  assert.equal(dom.querySelectorAll('[data-site-background]').length, 1, 'One shared page canvas');
  const dots = dom.querySelectorAll('[data-page-dots]');
  assert.equal(dots.length, 1, 'One shared fixed CSS dot field on every static page');
  assert.equal(dots[0].getAttribute('aria-hidden'), 'true');
  assert.deepEqual([...dots[0].children].map(side => side.dataset.pageDotSide), ['left', 'right']);
  assert.equal(dots[0].querySelectorAll('img, svg, canvas').length, 0, 'Dot pattern is CSS only');
  assertAppearanceScript(dom);
  assertNavigationScript(dom);
  assertDocumentScroll(dom);
  assert.equal(dom.querySelectorAll('astro-island').length, 0);
  const scripts = [...dom.querySelectorAll('script')].filter(script => script.type !== 'application/ld+json');
  assert.deepEqual(scripts.filter(script => !script.hasAttribute('src')).map(script => script.id),
    homepage ? ['t4f-appearance', 't4f-home-pillars', 't4f-home-stories', 't4f-home-principles', 't4f-navigation', 't4f-document-scroll'] : workbench ? ['t4f-appearance', 't4f-navigation'] : ['t4f-appearance', 't4f-navigation', 't4f-document-scroll'], 'Audited inline scripts retain their content and order');
  assert.equal(scripts.length, homepage ? 7 : 3, 'Only explicitly owned route enhancements are allowed');
  if (homepage) {
    const pillars = dom.querySelector('script#t4f-home-pillars');
    assert.deepEqual([...pillars.attributes].map(attribute => attribute.name), ['id']);
    assert.equal(pillars.textContent.trim(), pillarsSource.trim());
    assert(pillars.previousElementSibling.matches('[data-home-pillars]'));
    const stories = dom.querySelector('script#t4f-home-stories');
    assert.deepEqual([...stories.attributes].map(attribute => attribute.name), ['id']);
    assert.equal(stories.textContent.trim(), storiesSource.trim());
    assert(stories.previousElementSibling.matches('[data-home-stories]'));
    const principles = dom.querySelector('script#t4f-home-principles');
    assert.deepEqual([...principles.attributes].map(attribute => attribute.name), ['id']);
    assert.equal(principles.textContent.trim(), principlesSource.trim());
    assert(principles.previousElementSibling.matches('section[data-home-section="principles"]'));
    const external = scripts.filter(script => script.hasAttribute('src'));
    assert.equal(external.length, 1);
    assert.deepEqual([...external[0].attributes].map(a => a.name).sort(), ['src', 'type']);
    assert.equal(external[0].type, 'module');
    assert.equal(external[0].getAttribute('src'), waveEntry, 'Only the identified homepage enhancement entry');
  } else if (workbench) {
    const external = scripts.filter(script => script.hasAttribute('src'));
    assert.equal(external.length, 1, 'Catalog owns exactly one module');
    assert.deepEqual([...external[0].attributes].map(a => a.name).sort(), ['src', 'type']);
    assert.equal(external[0].type, 'module');
    assert.equal(external[0].getAttribute('src'), catalogEntry, 'Only the identified catalog enhancement');
  }
  assert.equal(dom.querySelectorAll('link[rel="modulepreload"], link[as="script"]').length, 0);
}
function englishPageCopy(dom) {
  const body = dom.body.cloneNode(true);
  // Navigation has its own structural, locale and URL checks below. Its
  // destination region label intentionally differs between regional builds.
  for (const menu of body.querySelectorAll('[data-language-menu]')) menu.remove();
  const icpLink = body.querySelector('[data-site-footer] [data-footer-compliance-slot] [data-compliance-kind="icp"] > a');
  if (configuredIcp && icpLink?.textContent.trim() === configuredIcp.label
      && icpLink.getAttribute('href') === configuredIcp.href) icpLink.remove();
  return body.textContent;
}

const region = process.argv[2];
assert(['cn', 'global'].includes(region), 'Specify cn or global');
const configuredIcp = getComplianceEntries(region).find(entry => entry.kind === 'icp');
const root = process.argv[3]
  ? resolve(process.argv[3])
  : resolve('dist', region);
const fixtureMode = process.argv[4] === '--fixture';
if (fixtureMode)
  assert.equal(
    root,
    resolve('../.validation/platform-v04a', region),
    'Fixture guards require the isolated output directory',
  );
const paths = await readdir(root, { recursive: true, withFileTypes: true });
const files = paths.map(entry => resolve(entry.parentPath, entry.name).slice(root.length + 1).replaceAll('\\', '/'));
const published = tools.filter(tool => tool.status === 'published' && tool.regions.includes(region));
let totalBytes = 0;
let fileCount = 0;
for (const entry of paths) {
  if (!entry.isFile()) continue;
  const path = resolve(entry.parentPath, entry.name);
  const { size } = await stat(path);
  assert(size < maxFileBytes, 'Static file reaches the host limit: ' + path);
  totalBytes += size;
  fileCount += 1;
}
const removalAssets = files.filter(file => file === removalAssetPrefix || file.startsWith(removalAssetPrefix + '/'));
const removalBinary = /(?:^|\/)(?:ort-wasm-simd|ort\.(?:wasm|webgpu)\.min)|\.onnx(?:$|\.part-)/;
assert(!files.some(file => removalBinary.test(file) && !file.startsWith(removalAssetPrefix + '/')),
  'Inference binaries belong to the Background Remover static asset root');
const stickerTools = [
  ['telegram-sticker-maker', 'TelegramStickerMaker', 'data-telegram-sticker-maker'],
  ['discord-to-telegram-sticker', 'DiscordToTelegramSticker', 'data-discord-sticker'],
].filter(([id]) => published.some(tool => tool.id === id));
const removalModelsAvailable = published.some(tool =>
  ['background-remover', 'telegram-sticker-maker', 'fursona-badge-workshop'].includes(tool.id));
if (removalModelsAvailable) await verifyRemovalAssets(resolve(root, removalAssetPrefix));
else assert.deepEqual(removalAssets, [], 'Model assets require a published tool with background removal');
if (!removalModelsAvailable && !stickerTools.length)
  assert(!files.some(file => /(?:color|inference)\.worker/.test(file)),
    'Shared Workers require a published consumer');
console.log(`${region}: ${fileCount} static files, ${totalBytes} bytes`);
assert(!files.includes('edgeone.json'), 'EdgeOne project configuration stays outside both public outputs');
assert.equal(files.includes('_headers'), region === 'global', 'Cloudflare Static Assets headers must be exclusive to the Global build');
if (region === 'global') {
  const staticHeaders = await readFile(new URL('../deploy/cloudflare/_headers', import.meta.url), 'utf8');
  assert.equal(await readFile(resolve(root, '_headers'), 'utf8'), staticHeaders);
  // The Workers Static Assets cache rule covers the whole Astro asset directory.
  const assets = await readdir(resolve(root, '_astro'), { recursive: true, withFileTypes: true });
  for (const asset of assets)
    if (asset.isFile()) assert.match(asset.name, /[.-][A-Za-z0-9_-]{8}\.[^.]+$/, 'Immutable assets need a fingerprinted URL');
}
assert(!files.some(file => /^(?:assets\/tool-icons\/|community\/|visuals\/home\/|visuals\/wavefield\/wavefield\.avif$|brand\/creative-fragments\.svg$)/.test(file)), 'Migrated/unused component assets are not duplicated at old public URLs');
const qrThumbnailFiles = files.filter(path => path.startsWith('qr-style/')).sort();
if (published.some(tool => tool.id === 'qr-code-generator')) {
  assert(qrThumbnailFiles.length, 'Published QR has static preset thumbnails');
  for (const path of qrThumbnailFiles) {
    assert.match(path, /^qr-style\/[\w-]+\.svg$/);
    assert.match(await readFile(resolve(root, path), 'utf8'), /^<svg\b/);
  }
} else {
  assert.deepEqual(qrThumbnailFiles, [], 'Only published QR ships these static thumbnails');
}
const publishedLocalePaths = localePaths(region);
const publishedFontProfiles = new Set(publishedLocalePaths
  .map(({ props }) => localeMetadata(region, props.locale).fontProfile)
  .filter(profile => Object.hasOwn(localeFontFamilies, profile)));
for (const path of files) {
  const family = /^_fonts\/([^/]+)/.exec(path)?.[1];
  if (family) assert(publishedFontProfiles.has(family), `Unpublished font profile: ${path}`);
}
assert(!files.some(path => /noto-sans-(?:tc|jp|kr|cyrillic)[^/]*\.(?:woff2?|css)$/i.test(path) && !path.startsWith('_fonts/')),
  'Supplemental font subsets are delivered only through page-scoped font profiles');
for (const profile of publishedFontProfiles) {
  const prefix = `_fonts/${profile}/`;
  const upstream = resolve('node_modules', '@fontsource-variable', localeFontFamilies[profile]);
  const stylesheet = await readFile(resolve(root, prefix, 'wght.css'), 'utf8');
  assert.equal(stylesheet, localeFontStylesheet(profile, await readFile(resolve(upstream, 'wght.css'), 'utf8')));
  assert.match(stylesheet, /font-display: swap/);
  assert.match(stylesheet, /unicode-range:/);
  assert.equal(await readFile(resolve(root, prefix, 'OFL.txt'), 'utf8'), await readFile(resolve(upstream, 'LICENSE'), 'utf8'));
  const subsets = [...stylesheet.matchAll(/url\(\.\/(files\/[\w-]+\.woff2)\)/g)].map(([, file]) => prefix + file);
  assert(subsets.length, `Missing WOFF2 subsets for the published ${profile} font profile`);
  if (profile === 'cyrillic') assert.deepEqual(subsets, [prefix + 'files/noto-sans-cyrillic-wght-normal.woff2']);
  assert.deepEqual(files.filter(path => path.startsWith(prefix) && path.endsWith('.woff2')).sort(), [...new Set(subsets)].sort());
  for (const subset of new Set(subsets))
    assert.equal((await readFile(resolve(root, subset))).toString('ascii', 0, 4), 'wOF2', subset);
}
for (const { params: { locale: directory } } of publishedLocalePaths) {
  const prefix = directory ? `${directory}/` : '';
  assert.deepEqual(
    files.filter(file => new RegExp(`^${prefix}tools/[^/]+/index\\.html$`).test(file)).sort(),
    published.map(tool => `${prefix}tools/${tool.slug}/index.html`).sort(),
    'Tool and locale registries determine exactly the regional published routes',
  );
}
// No unavailable tool entry, local worker or private notice may be emitted.
// Tool-owned notices for shared dependencies follow their actual consumers.
const sharedNoticeConsumers = {
  'pdf-lib.NOTICE.txt': ['comic-page-organizer', 'pdf-merge', 'pdf-split', 'images-to-pdf'],
  'mediabunny.NOTICE.txt': ['video-frame-extractor', 'telegram-sticker-maker', 'discord-to-telegram-sticker'],
  'animation.NOTICE.txt': ['telegram-sticker-maker', 'discord-to-telegram-sticker'],
};
const colorPickerNoticePath = 'src/ui/color-picker/react-colorful.NOTICE.txt';
for (const tool of tools.filter(tool => !published.includes(tool))) {
  const iconPaths = Object.values(getToolIcon(tool.id) ?? {});
  for (const path of iconPaths) {
    const stem = path.split('/').at(-1).replace(/\.png$/, '');
    assert(!files.some(file => file.split('/').at(-1).startsWith(stem + '.')),
      `Unavailable tool icon leaked: ${tool.id}/${stem}`);
  }
  const owned = await readdir(resolve('src/tools', tool.id)).catch(error => {
    // Platform fixtures may intentionally share an implementation outside a tool directory.
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const source of owned.filter(name => /^[A-Z].*\.tsx$|\.worker\.ts$|NOTICE\.txt$/.test(name))) {
    if (sharedNoticeConsumers[source]?.some(id => published.some(tool => tool.id === id))) continue;
    const stem = source.replace(/\.(?:tsx?|txt)$/, '');
    assert(!files.some(file => file.split('/').at(-1).startsWith(stem + '.') || file.split('/').at(-1).startsWith(stem + '-')),
      `Unavailable tool private resource leaked: ${tool.id}/${source}`);
  }
}
const avifWasm = files.filter(file => /avif_(?:enc|dec).*\.wasm$/.test(file));
if (['image-converter', 'image-compressor', 'comic-page-organizer', 'image-watermark'].some(id => files.includes(`tools/${id}/index.html`))) {
  assert.equal(avifWasm.length, 1, 'Exactly one ST AVIF encoder, no decoder/threaded binary');
  assert(/avif_enc-[\w-]+\.wasm$/.test(avifWasm[0]), 'AVIF resource has a build content hash');
  const binary = await readFile(resolve(root, avifWasm[0]));
  assert.equal(binary.length, 3485872);
  assert.equal(createHash('sha256').update(binary).digest('hex'), 'd9f2a95164362af48558d176e619becfd49dd97b50b86c679b47100860522b3d');
  const notices = files.filter(file => /avif\.NOTICE-[\w-]+\.txt$/.test(file));
  assert.equal(notices.length, 1, 'Optional encoder ships its third-party notices');
  assert((await readFile(resolve(root, notices[0]), 'utf8')).includes('libaom v3.7.0'));
} else {
  assert.equal(avifWasm.length, 0, 'Unavailable AVIF output consumers must not bring encoder resources into the public site');
  assert(!files.some(file => /avif\.worker|avif\.NOTICE/.test(file)), 'Unavailable worker/notices must not leak');
}
const catalogModules = files.filter(file => /^_astro\/ToolsCatalog\.astro_astro_type_script_index_0_lang\.[\w-]+\.js$/.test(file));
assert.equal(catalogModules.length, 1, 'One traceable catalog module');
const catalogEntry = '/' + catalogModules[0];
const catalogCode = await readFile(resolve(root, catalogModules[0]), 'utf8');
assert(catalogCode.length < 40000 && catalogCode.includes('[data-tools-catalog]') && catalogCode.includes('popstate') && catalogCode.includes('replaceState'));
assert(!/astro-island|react-dom|fetch\(|XMLHttpRequest|localStorage|ConverterSession|createShaderModule/.test(catalogCode), 'Catalog enhancement has no app root, persistence, network or tool core');
assert(!catalogCode.includes('Jump to later pages') && !catalogCode.includes('跳转到后段页码'), 'Catalog translations are per-page data, not an all-language bundle');
// Identify the owned Astro entry and inspect its actual emitted dependency;
// never allow arbitrary external scripts or an eager WebGPU dependency.
const waveEntries = [];
for (const file of files.filter(file => /^_astro\/HomeHero\.astro_astro_type_script_index_0_lang\.[\w-]+\.js$/.test(file))) {
  const code = await readFile(resolve(root, file), 'utf8');
  waveEntries.push({ file, code });
}
assert.equal(waveEntries.length, 1, 'One traceable Wavefield startup entry');
assert(/^_astro\/HomeHero\.astro_astro_type_script_index_0_lang\.[\w-]+\.js$/.test(waveEntries[0].file));
const waveEntry = '/' + waveEntries[0].file, waveCode = waveEntries[0].code;
assert(waveCode.length < 6000 && waveCode.includes('[data-wavefield]') && waveCode.includes('import(') && waveCode.includes('IntersectionObserver'));
assert(!/GPUBufferUsage|createShaderModule|@vertex|sampleNodes/.test(waveCode), 'No eager GPU/shader core in the startup chunk');
assert(!/waveSeed|waveStatic|waveFail|waveDpr|waveReference/.test(waveCode), 'DEV QA is stripped from production startup');
const runtimeImport = waveCode.match(/import\((['"\x60])\.\/(runtime\.[\w-]+\.js)\1\)/);
assert(runtimeImport && files.includes('_astro/' + runtimeImport[2]), 'GPU runtime is a real separate dynamic chunk');
const waveRuntime = await readFile(resolve(root, '_astro', runtimeImport[2]), 'utf8');
assert(waveRuntime.includes('createShaderModule') && waveRuntime.includes('sampleNodes') && waveRuntime.includes('premultiplied'));
assert(!/waveReference|waveSeed|waveFail|waveDpr|3592\.922|react-particle-orb/.test(waveRuntime), 'No article reference/DEV controls in production GPU core');
assert(files.includes('visuals/wavefield/NOTICE.txt'), 'Redistributed core retains its license and reference notices');
const publicHTMLFiles = (await readdir('public', { withFileTypes: true }))
  .filter(file => file.isFile() && file.name.endsWith('.html')).map(file => file.name);
const htmlOutputs = files.filter(file => file.endsWith('.html'));
const allHTMLFiles = htmlOutputs.filter(file => !publicHTMLFiles.includes(file));
if (!fixtureMode)
  assert(
    !files.some((file) =>
      /FixtureTool|(^|\/)(fixtures|spikes)(\/|$)/.test(file),
    ),
    'Test-only assets leaked into production',
  );
assert(
  !files.some((file) => /(^|\/)lab(\/|$)/i.test(file)),
  'Lab paths leaked into production',
);
assert(
  !files.some((file) => /(^|\/)preview(\/|$)/i.test(file)),
  'Obsolete separate tool route emitted',
);
assert(
  !files.some((file) =>
    /LabRuntime|WorkbenchLab|LabMenu|CanvasDemo|FormDemo|BatchDemo|UILab|FilesLab|HeroEffectsLab|FlowFieldWaves|waves-renderer|scene-runtime|ImageFusionLab|image-fusion|fusion\.worker|source_(chromatic|graphic)/i.test(
      file,
    ),
  ),
  'Lab entry assets leaked into production',
);
assert(allHTMLFiles.includes('404.html'), 'Missing static 404');
assert.deepEqual(htmlOutputs.sort(), [
  '404.html',
  ...publicHTMLFiles,
  ...publicPageGraph.pages(region).map(page => `${new URL(page.url).pathname.slice(1)}index.html`),
].sort(), 'Formal HTML matches the publishable page graph and public HTML assets');
const origin = region === 'cn' ? 'https://tool4furry.cn' : 'https://tool4furry.com';
const socialImagePath = '/brand/tool4furry-og.png';
const socialImageURL = origin + socialImagePath;
const socialImage = await readFile(resolve(root, socialImagePath.slice(1)));
assert.equal(socialImage.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Social cover must be a real PNG');
assert.equal(socialImage.toString('ascii', 12, 16), 'IHDR');
assert.equal(socialImage.readUInt32BE(16), 1200);
assert.equal(socialImage.readUInt32BE(20), 630);
assert(socialImage.length > 33, 'Social cover must include image data');
assert.deepEqual(socialImage, await readFile(resolve('public', socialImagePath.slice(1))), 'Static social cover is copied without modification');
const targetRegion = region === 'cn' ? 'global' : 'cn';
const localePrefixes = new Set(Object.values(locales).map(value => value.prefix));
for (const { params: { locale: directory }, props: { locale } } of publishedLocalePaths) {
const prefix = directory ? `${directory}/` : '';
const language = localeMetadata(region, locale);
const targetLocale = publishedLocales(targetRegion).includes(locale) ? locale : defaultLocale(targetRegion);
const htmlFiles = allHTMLFiles.filter(page => prefix ? page.startsWith(prefix) : !localePrefixes.has(page.split('/')[0])).map(page => prefix ? page.slice(prefix.length) : page);
const localPath = path => '/' + prefix + path.slice(1);
const readHTML = page => readFile(resolve(root, prefix + page), 'utf8');
const siteCopy = getSiteMessages(locale);
const siteCopyFor = (zh, en, localized) => locale === 'zh' ? zh : locale === 'en' ? en : localized;
const editorial = homepageCopy[locale];
const communityCopy = getCommunityCards(region, locale);

const informationPages = {
  about: [['关于 Tool4Furry', '关于 Tool4Furry'], ['About Tool4Furry', 'About Tool4Furry']],
  privacy: [['隐私说明', '隐私说明 · Tool4Furry'], ['Privacy', 'Privacy · Tool4Furry']],
  terms: [['使用条款', '使用条款 · Tool4Furry'], ['Terms', 'Terms · Tool4Furry']],
};
for (const kind of Object.keys(informationPages))
  assert(htmlFiles.includes(`${kind}/index.html`), `Missing static information page: ${kind}`);
const home = await readHTML('index.html');
const document = new JSDOM(home).window.document;
const wavePosterURL = document.querySelector('[data-wavefield] img')?.getAttribute('src');
const wavePoster = await assertImportedAsset(wavePosterURL, 'src/assets/visuals/wavefield.avif');
assert.equal(wavePoster.length, 16651);
assert.equal(createHash('sha256').update(wavePoster).digest('hex'), '27593852d0a627510e4fe304f63ffdec91707bf26692f5cb567f9d8bd09a72e7');
assert.equal(wavePoster.toString('ascii', 4, 8), 'ftyp');
assert(wavePoster.subarray(8, 32).toString('ascii').includes('avif'), 'Real AVIF poster');
const ispe = wavePoster.indexOf('ispe');
assert(ispe > 0);
assert.equal(wavePoster.readUInt32BE(ispe + 8), 1440);
assert.equal(wavePoster.readUInt32BE(ispe + 12), 576);
const site = origin + '/' + prefix;
assert.equal(document.documentElement.lang, language.htmlLang);
assert.equal(
  document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
  site,
);
const expectedTitle = siteCopyFor(
  'Tool4Furry — Furry 创作者的浏览器工具箱', 'Tool4Furry — Browser Tools for Furry Creators', siteCopy.homeTitle,
);
const expectedDescription = siteCopyFor(
  'Tool4Furry 是面向 Furry 创作者的浏览器工具箱，围绕图片处理、素材转换、创作辅助与日常效率，持续打磨轻巧实用的工具。',
  'Free online tools for furry creators. Convert images, generate QR codes, edit media and process files locally in your browser.',
  siteCopy.homeDescription,
);
assert.equal(
  document.title,
  expectedTitle,
  'Homepage title must not repeat the brand',
);
assert.equal(
  document.querySelector('meta[name="description"]')?.content,
  expectedDescription,
);
for (const [property, expected] of Object.entries({
  'og:title': expectedTitle,
  'og:description': expectedDescription,
  'og:url': site,
  'og:type': 'website',
  'og:site_name': 'Tool4Furry',
})) {
  const tags = document.querySelectorAll(`meta[property="${property}"]`);
  assert.equal(tags.length, 1, `Exactly one ${property}`);
  assert.equal(tags[0].content, expected);
}
assert.equal(document.querySelectorAll('h1').length, 1);
const principles = document.querySelector('section[data-home-section="principles"]');
assert(principles && principles === document.querySelector('main > section:last-of-type'), 'The editorial finale is the last semantic homepage section');
assert.equal(principles.getAttribute('aria-labelledby'), 'principles-heading');
assert.equal(principles.querySelectorAll('h2').length, 1);
assert.equal(principles.querySelector('h2').textContent, siteCopyFor('技术与工程', 'Technology & Engineering', editorial.principlesTitle));
assert.deepEqual([...principles.querySelectorAll('p')].map(p => p.textContent), siteCopyFor([
  'Tool4Furry 基于 Astro、React 与 SCSS Modules 构建，面向 Furry 创作者开发实用的浏览器工具。我们从浏览器原生图像处理起步，逐步拓展至创作流程中的更多任务。',
  '在技术实现上，我们也将按需探索 WebAssembly、WebGL、WebGPU 与 Three.js，以支持更复杂的图像计算、实时渲染和交互式创作。',
], [
  'Tool4Furry is built with Astro, React, and SCSS Modules to develop practical browser-based tools for furry creators. Starting with native browser image processing, we aim to support more tasks across the creative workflow.',
  "On the technical side, we'll explore WebAssembly, WebGL, WebGPU, and Three.js as needed to support more advanced image computation, real-time rendering, and interactive creation.",
], [editorial.principlesIntro, editorial.principlesDetail]));
assert.equal(principles.querySelectorAll('a').length, 1);
const sourceLink = principles.querySelector('a');
assert.equal(sourceLink.textContent, siteCopyFor('查看源代码', 'View source code', editorial.principlesSource));
assert.equal(sourceLink.getAttribute('href'), 'https://github.com/librecosta/tool4furry');
assert.equal(sourceLink.target, '_blank'); assert.equal(sourceLink.rel, 'noopener noreferrer');
assert.equal(principles.querySelectorAll('[data-principles-part]').length, 4);
assert(!principles.hasAttribute('data-principles-reveal'), 'The static finale is readable without JavaScript');
assert(!principles.querySelector('img, picture, svg, canvas, video, button, script, astro-island, [aria-hidden]'), 'The finale is text only, with no old media placeholder or hidden duplicate copy');
const pillars = document.querySelector('[data-home-section="workflow"] [data-home-pillars]');
assert(pillars, 'Three static pillars precede the editorial stories');
const stories = [...document.querySelectorAll('[data-home-story]')];
assert.deepEqual(stories.map(story => story.dataset.homeStory), ['feedback', 'collaboration']);
assert(!document.querySelector('#workflow-heading, [data-home-dev-preview]'), 'Obsolete workflow content and preview link are removed');
const storyAssets = [
  ['luminous-blue.avif', 'e4ec08ff7285dd922a23dee64f47da03510f0658fa256d3b744c77fc1d1225ec'],
  ['luminous-purple.avif', 'c9222193d9103b54a0eeede5dd460d14c41a796ec8f101a4d112ae42b82c99a2'],
];
for (const [index, story] of stories.entries()) {
  const heading = story.querySelector('h2');
  assert.equal(story.getAttribute('aria-labelledby'), heading?.id);
  assert.equal(heading.textContent, siteCopyFor(['反馈与改进', '交流与合作'], ['Feedback & Improvements', 'Contact & Collaboration'],
    homepageStories[locale].map(item => item.title))[index]);
  assert.equal(story.querySelector('a')?.textContent, siteCopyFor(['提交反馈', '联系我们'], ['Submit feedback', 'Contact us'],
    homepageStories[locale].map(item => item.link.label))[index]);
  assert.equal(story.querySelector('p')?.textContent, homepageStories[locale][index].body);
  assert.equal(story.querySelector('a')?.getAttribute('href'), ['https://github.com/librecosta/tool4furry/issues', 'mailto:contact@librecosta.com'][index]);
  const img = story.querySelector('img');
  const source = `src/assets/illustrations/${storyAssets[index][0]}`;
  const bytes = await assertImportedAsset(img?.getAttribute('src'), source);
  assert.equal(img.width, 500); assert.equal(img.height, 400);
  assert.equal(img.alt, ''); assert.equal(img.getAttribute('loading'), 'lazy'); assert.equal(img.getAttribute('decoding'), 'async');
  assert.equal(img.getAttribute('draggable'), 'false', 'Only these decorative images explicitly disable native dragging');
  assert.equal(story.querySelectorAll('[data-story-part]').length, 4);
  assert(!story.hasAttribute('data-story-reveal'), 'Static stories remain visible without JavaScript');
  assert(!(story.querySelector('script, astro-island, canvas, video, button')));
  assert(story.firstElementChild.contains(heading) && !story.firstElementChild.contains(img), 'Reading order is text before decorative artwork');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), storyAssets[index][1], 'Approved AVIF is copied without re-encoding');
}
assert.equal(stories[0].querySelector('a').target, '_blank');
assert.equal(stories[0].querySelector('a').rel, 'noopener noreferrer');
assert(!stories[1].querySelector('a').hasAttribute('target'));
const community = document.querySelector('[data-home-community]');
assert.equal(community?.nextElementSibling, pillars, 'Community cards immediately precede the existing pillars');
const communityCards = [...community.querySelectorAll('[data-community-card]')];
assert.deepEqual(communityCards.map(card => card.dataset.communityCard), region === 'cn' ? ['qq', 'telegram', 'gofurry'] : ['discord', 'telegram', 'gofurry']);
const gofurryUrl = siteCopyFor('https://go-furry.com/zh', 'https://go-furry.com/', communityCopy[2].href);
assert.deepEqual([...community.querySelectorAll('h3')].map(h => h.textContent), siteCopyFor(
  [region === 'cn' ? 'QQ 交流群' : 'Discord 社群', 'Telegram 群组', '发现精彩的兽圈网站'],
  [region === 'cn' ? 'QQ Group' : 'Discord Community', 'Telegram Group', 'Discover the furry web'],
  communityCopy.map(card => card.title),
));
const communityLinks = [...community.querySelectorAll('a')];
assert.deepEqual(communityLinks.map(a => a.getAttribute('href')), region === 'cn'
  ? ['https://qm.qq.com/q/EBtWC3DH5C', 'https://t.me/+-Fn3F3hprS8wY2M9', gofurryUrl]
  : ['https://discord.gg/gEEgV8pkS', 'https://t.me/+-Fn3F3hprS8wY2M9', gofurryUrl]);
assert(communityLinks.every(a => a.target === '_blank' && a.rel === 'noopener noreferrer'), 'Community destinations are native external links');
const communitySources = region === 'cn' ? ['telegram.png', 'gofurry-favicon.png'] : ['discord.png', 'telegram.png', 'gofurry-favicon.png'];
const communityLogoLinks = region === 'cn' ? communityLinks.slice(1) : communityLinks;
const communityLogos = communityLogoLinks.map(a => a.querySelector('img')?.getAttribute('src'));
for (const [index, url] of communityLogos.entries()) await assertImportedAsset(url, `src/assets/community/${communitySources[index]}`);
assert(communityLogoLinks.every(a => a.querySelector('img')?.getAttribute('alt') === '' && a.querySelector('img')?.getAttribute('aria-hidden') === 'true'), 'Link text owns the accessible name');
assert.equal(community.querySelectorAll('button, script, astro-island').length, 0, 'Community cards add no scripts or fake actions');
assert.equal(communityCards[2].querySelector('a').textContent.trim(), siteCopyFor('探索 GoFurry', 'Explore GoFurry', communityCopy[2].action));
if (region === 'cn') {
  const qr = community.querySelector('img');
  assert.equal(qr.width, 128); assert.equal(qr.height, 128);
  assert(communityCards[0].querySelector('a')?.getAttribute('aria-label'), 'QQ QR link has a group name');
  const qrBytes = await assertImportedAsset(qr?.getAttribute('src'), 'src/assets/community/QQ-Group.avif');
  assert.equal(createHash('sha256').update(qrBytes).digest('hex'), '3cd0e1d70b2a0153024d13212cce2844bc0ff5ed00b6b634e4b57ad9748fc3b4', 'Approved QR bytes remain unchanged');
} else {
  assert.equal(community.querySelectorAll('[data-community-card="qq"]').length, 0, 'Global pages never request the CN QR image');
}
assert.equal(pillars.nextElementSibling?.id, 't4f-home-pillars');
assert.equal(pillars.querySelectorAll('h2').length, 1);
assert.equal(pillars.querySelector('h2')?.textContent.trim(), siteCopyFor('关于 Tool4Furry', 'About Tool4Furry', siteCopy.pillarsAbout));
assert.deepEqual([...pillars.querySelectorAll('[data-pillar]')].map(item => item.dataset.pillar), ['experience', 'safety', 'privacy']);
assert.deepEqual([...pillars.querySelectorAll('h3')].map(item => item.textContent), siteCopyFor(
  ['体验优先', '安全优先', '隐私优先'], ['Experience First', 'Security First', 'Privacy First'], homepagePillars[locale].map(item => item.title),
));
assert.deepEqual([...pillars.querySelectorAll('[data-pillar-part="number"]')].map(item => item.textContent), ['01', '02', '03']);
assert.equal(pillars.querySelectorAll('[data-pillar-part="cap"]').length, 2, 'Two shared cap segments leave room for the visible H2');
assert.equal(pillars.querySelectorAll('[data-pillar-separator]').length, 2);
assert.equal(pillars.querySelectorAll('[data-pillar-artwork] svg').length, 3);
assert.equal(new Set([...pillars.querySelectorAll('[data-pillar-artwork] svg')].map(item => item.innerHTML)).size, 3, 'Distinct experience, security and privacy icons');
assert.equal(pillars.querySelectorAll('[data-pillar-reveal], [data-pillars-enhanced]').length, 0, 'Static HTML is fully visible without enhancement');
assert(!pillars.hasAttribute('data-pillars-enhanced'), 'The static root is not pre-armed');
assert(!pillars.hasAttribute('data-pillar-reveal'), 'The group is fully visible without JavaScript');
const pillarLinks = [...pillars.querySelectorAll('a')];
assert.deepEqual(pillarLinks.map(link => link.getAttribute('href')), [localPath('/tools/'), localPath('/about/'), 'https://github.com/librecosta/tool4furry/issues', 'mailto:contact@librecosta.com', localPath('/privacy/'), localPath('/terms/')]);
assert.equal(pillarLinks[2].target, '_blank');
assert.equal(pillarLinks[2].rel, 'noopener noreferrer');
const heroHeading = document.querySelector('h1');
assert.deepEqual(
  [...heroHeading.querySelectorAll(':scope > span')].map(part => part.textContent),
  [siteCopy.homeHeroLead, siteCopy.homeHeroClose],
);
if (locale === 'zh' || locale === 'en')
  assert.equal(heroHeading.textContent.trim().replace(/\s+/g, ' '),
    locale === 'zh' ? '那些梦幻中的世界，等你创造。' : "Worlds you've dreamed of. Yours to bring to life.");
const hero = document.querySelector('[data-home-section="hero"]');
assert.deepEqual(
  [...hero.querySelectorAll('p')].map(p => p.textContent.trim()),
  siteCopyFor(
    ['从一个角色的诞生，到一件作品的完成。', '我们打磨工具，也珍惜创作中的每一份热爱。'],
    ["From a character's first spark to the finishing touch on a creation.", 'We craft tools with care, knowing how much heart goes into everything you make.'],
    [siteCopy.homeHeroIntroLead, siteCopy.homeHeroIntroDetail],
  ),
  'Hero has exactly the two frozen introduction paragraphs, without a status tail',
);
assert(document.querySelector('main#main-content'), 'Missing skip-link target');
assert.equal(
  document.querySelector('a[href="#main-content"]')?.textContent.trim(),
  siteCopyFor('跳到主要内容', 'Skip to content', siteCopy.skip),
);
const catalog = document.querySelector(
  'section#tools[aria-labelledby="tools-heading"]',
);
assert(
  catalog?.querySelector('h2#tools-heading'),
  'The toolbox anchor and heading must always exist',
);
assert.equal(
  document.querySelectorAll('input[type="search"], [role="search"]').length,
  0,
  'No empty search UI',
);
const github = 'https://github.com/librecosta/tool4furry';
const symbol = '/brand/tool4furry-symbol.svg';
const horizontal = '/brand/tool4furry-horizontal.svg';
function assertFavicon(dom) {
  assert.equal(dom.querySelectorAll('link[rel="icon"]').length, 2);
  assert.equal(dom.querySelector('link[rel="icon"][type="image/vnd.microsoft.icon"]')?.getAttribute('href'), '/favicon.ico');
  assert.equal(dom.querySelector('link[rel="icon"][type="image/png"][sizes="96x96"]')?.getAttribute('href'), '/brand/tool4furry-favicon.png');
  assert.equal(dom.querySelector('link[rel="icon"][type="image/svg+xml"]'), null);
}
for (const tag of ['header', 'footer']) {
  const shell = document.querySelector(tag);
  assert(
    shell?.querySelector(`a[href="${localPath('/tools/')}"]`),
    `${tag}: missing cross-page toolbox link`,
  );
  if (tag === 'footer')
    assert(
      shell.querySelector(`a[href="${github}"]`),
      'Footer: missing real GitHub link',
    );
  else {
    assert(shell.querySelector(`a[href="${github}"][rel="noopener noreferrer"]`), 'Header: missing GitHub entry');
    assert(shell.querySelector('details[data-tool-disclosure] > summary'), 'Native no-JS toolbox required');
    assert.equal(shell.querySelectorAll('[role="menu"], [role="menuitem"]').length, 0, 'Toolbox contains ordinary navigation links');
  }
  const brand = shell.querySelector(`a[href="${localPath('/')}"]`);
  assert.equal(brand?.getAttribute('aria-label'), 'Tool4Furry');
  assert.equal(brand.querySelectorAll('[data-brand-symbol][aria-hidden="true"]').length, 1);
  assert.equal(brand.querySelectorAll('[data-brand-wordmark]').length, 1);
  assert.equal(brand.querySelector('[data-brand-wordmark]')?.textContent.trim(), 'Tool4Furry');
  assert.equal(brand.querySelectorAll('img').length, 0, 'The monochrome symbol inherits the brand color through a CSS mask');
}
assert(
  document.querySelector(`footer a[href="${github}/blob/master/LICENSE"]`),
  'Missing real license link',
);
assert(
  document
    .querySelector('footer')
    ?.textContent.includes('by LibreCosta') === false,
  'Footer brand does not repeat the copyright attribution',
);
assertFavicon(document);
const ico = await readFile(resolve(root, 'favicon.ico'));
assert.deepEqual([...ico.subarray(0, 6)], [0, 0, 1, 0, 7, 0], 'Real multi-size ICO');
const png = await readFile(resolve(root, 'brand/tool4furry-favicon.png'));
assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Real PNG favicon');
assert.equal(png.readUInt32BE(16), 96);
assert.equal(png.readUInt32BE(20), 96);
for (const path of [symbol, horizontal, '/brand/tool4furry-og-master.svg']) {
  const svg = await readFile(resolve(root, path.slice(1)), 'utf8');
  const asset = new JSDOM(svg, { contentType: 'image/svg+xml' }).window
    .document;
  assert(
    asset.documentElement.hasAttribute('viewBox'),
    `${path}: missing viewBox`,
  );
  assert.equal(
    asset.querySelectorAll(
      'script, foreignObject, image, animate, animateTransform',
    ).length,
    0,
    `${path}: must be a static local vector`,
  );
  assert(
    !/\son\w+\s*=|(?:href|url)\s*[(=]/i.test(svg),
    `${path}: external resources or event handlers`,
  );
  assert.equal(asset.querySelectorAll('text, filter, use, style').length, 0, 'Brand vectors use actual paths, without fonts or effects');
  assert.equal(svg.replace(/\r\n?/g, '\n'), (await readFile(resolve('public', path.slice(1)), 'utf8')).replace(/\r\n?/g, '\n'), 'Approved brand assets copied without transformation');
}
const rolePortraits = new Set();
const roleArticles = [...document.querySelectorAll('[data-home-role]')];
assert.deepEqual(roleArticles.map(role => role.dataset.homeRole), roleShowcases.map(role => role.id));
for (const [index, role] of roleArticles.entries()) {
  const media = roleShowcases[index].media;
  assert(media, 'Each creator role has its delivered portrait');
  assert.equal(media.width, 1086); assert.equal(media.height, 1448);
  assert.deepEqual(media.alt, { zh: '', en: '' });
  const portraits = role.querySelectorAll('[data-role-artwork] [data-home-media="portrait"] img');
  assert.equal(portraits.length, 1, 'Exactly one portrait per role, including roles without tools');
  const image = portraits[0];
  await assertImportedAsset(image.getAttribute('src'), media.src);
  assert.equal(image.getAttribute('width'), '1086'); assert.equal(image.getAttribute('height'), '1448');
  assert.equal(image.getAttribute('alt'), '');
  assert.equal(image.getAttribute('loading'), 'lazy'); assert.equal(image.getAttribute('decoding'), 'async');
  rolePortraits.add(image);
}
for (const image of document.querySelectorAll('img')) {
  const src = image.getAttribute('src');
  const communityQR = region === 'cn' && src === communityCards[0].querySelector('img')?.getAttribute('src')
    && image.closest('[data-home-community] [data-community-card="qq"]');
  const communityLogo = communityLogos.includes(src) && image.closest('[data-home-community] a');
  const editorialArtwork = stories.some(story => story.querySelector('img')?.getAttribute('src') === src) && image.closest('[data-home-story]');
  const owner = image.closest('[data-home-tool], [data-home-role-tool]');
  const navigationTool = image.closest('[data-tool-group] > a');
  const navigationId = tools.find(tool => tool.status === 'published' && tool.regions.includes(region)
    && navigationTool?.getAttribute('href') === localPath(`/tools/${tool.slug}/`))?.id;
  const id = owner?.dataset.homeTool ?? owner?.dataset.homeRoleTool ?? navigationId;
  const toolIcon = id && image.dataset.toolIcon === id && getToolIcon(id);
  if (toolIcon) await assertImportedAsset(src, toolIcon[Number(image.getAttribute('width')) <= 32 ? 32 : 128]);
  assert(
    image.closest('[data-site-compliance]')
      ? src?.startsWith('/') && !src.startsWith('//')
      : communityQR || communityLogo || editorialArtwork || rolePortraits.has(image) || toolIcon || src?.startsWith('/brand/') || (src === wavePosterURL && image.closest('[data-wavefield]')),
    'Homepage images are approved brand/compliance, Wavefield, regional community, exact editorial/role assets or mapped pixel tool icons',
  );
  assert.equal(
    image.getAttribute('alt'),
    communityQR ? siteCopyFor('QQ 交流群二维码', 'QQ Group QR code', communityCopy[0].qr?.alt) : '',
    'The community QR has descriptive alt; decorative art retains empty alt',
  );
  assert(
    image.hasAttribute('width') && image.hasAttribute('height'),
    'Reserve image geometry',
  );
}
assertStaticNavigation(document, true);
const waveRoot = document.querySelector('[data-home-section="hero"] [data-wavefield="static"]');
assert(waveRoot, 'Hero enhancement starts as complete static content');
const poster = waveRoot.querySelector('img'), waveCanvas = waveRoot.querySelector('canvas');
assert.equal(poster?.getAttribute('src'), wavePosterURL);
assert.equal(poster.getAttribute('width'), '1440'); assert.equal(poster.getAttribute('height'), '576');
assert.equal(poster.getAttribute('aria-hidden'), 'true'); assert.equal(waveCanvas?.getAttribute('aria-hidden'), 'true');
assert.equal(waveRoot.querySelectorAll('img, canvas').length, 2, 'One decorative poster and one visible-size enhancement canvas');
assert(!home.includes('/lab/'), 'Lab navigation leaked into homepage');
assert.equal(
  document.querySelectorAll('link[rel="modulepreload"], link[as="script"]')
    .length,
  0,
  'Homepage must not preload JavaScript',
);
if (locale === 'en')
  assert(
    !/[\u4e00-\u9fff]/u.test(englishPageCopy(document)),
    'Chinese copy in English homepage',
  );
const fullHTML = await readHTML('tools/index.html');
const fullCatalog = new JSDOM(fullHTML).window.document;
assert.equal(fullCatalog.querySelector('meta[name="description"]')?.content, siteCopyFor(
  '浏览 Tool4Furry 的创作工具，按功能分类或创作身份查找适合自己的浏览器工具，探索图片处理、素材转换与更多创作能力。',
  "Explore Tool4Furry's browser-based creative tools. Browse by function or creator role to find tools for image processing, asset conversion and more.",
  siteCopy.catalogDescription,
));
assert.equal(
  fullCatalog.title,
  siteCopyFor('工具箱 — Tool4Furry', 'Toolbox — Tool4Furry', siteCopy.catalogTitle),
);
assert.equal(fullCatalog.querySelectorAll('h1').length, 1);
assert.equal(fullCatalog.querySelector('h1').textContent, siteCopy.tools);
assert.equal(
  fullCatalog.querySelector('link[rel="canonical"]')?.getAttribute('href'),
  `${site}tools/`,
);
assertStaticNavigation(fullCatalog);
const catalogData = fullCatalog.querySelector('[data-tools-catalog]');
assert.equal(catalogData.dataset.locale, language.intlLocale);
assert.deepEqual(JSON.parse(catalogData.dataset.catalogMessages), getCatalogMessages(locale).interactive, 'Catalog gets only its current language interaction messages');
assert(!fullHTML.includes('/lab/'), 'Lab links leaked into full catalog');
if (locale === 'en')
  assert(
    !/[\u4e00-\u9fff]/u.test(englishPageCopy(fullCatalog)),
    'Chinese copy in English catalog',
  );
const cards = [...catalog.querySelectorAll('[data-home-tool]')];
assert.deepEqual([...document.querySelectorAll('[data-home-section]')].map(section => section.dataset.homeSection),
  ['hero', 'featured', 'roles', 'workflow', 'principles'], 'The five homepage blocks are statically rendered');
assert.deepEqual([...document.querySelectorAll('[data-home-role]')].map(role => role.dataset.homeRole),
  ['painter', 'composer', 'developer', 'animator', 'operations', 'studio']);
assert.deepEqual([...catalog.children].map(block => block.dataset.homeSection), ['featured', 'roles'], 'One continuous discovery section');
assert.equal(catalog.querySelectorAll('h2').length, 1, 'One visible discovery heading');
assert.equal(catalog.querySelectorAll('#roles-heading').length, 0, 'No duplicate role section header');
for (const artwork of catalog.querySelectorAll('[data-role-artwork]'))
  assert(artwork.querySelector('img'), 'Production role artwork requires a real asset');
assert.equal(document.querySelectorAll('[data-home-demo], [data-home-dev-preview]').length, 0, 'No development demonstration slots in production');
assert.equal(document.querySelectorAll('[data-home-dots]').length, 0, 'No obsolete document-scrolling homepage dots');
const featuredLayout = catalog.querySelector('[data-featured-layout]');
assert.equal(featuredLayout.querySelector('[data-featured-content]').parentElement, featuredLayout);
for (const decor of document.querySelectorAll('[data-home-decor]')) {
  assert.equal(decor.parentElement, featuredLayout, 'Artwork is the first normal Grid child');
  assert.equal(featuredLayout.firstElementChild, decor);
  assert.equal(decor.closest('[data-home-section]'), catalog.querySelector('[data-home-section="featured"]'), 'Artwork belongs only to the featured block');
  assert.equal(decor.querySelectorAll('img').length, 1, 'Production artwork requires a supplied asset');
  assert.equal(decor.querySelector('img').getAttribute('alt'), '');
  assert.equal(decor.querySelector('img').getAttribute('loading'), 'lazy');
}
assert(!/开发演示|封面占位|工具展示位|Development demo|Cover placeholder|Tool display slot/.test(document.body.textContent), 'No demo copy in production');
assert.equal(document.querySelectorAll('main img[src*="tool4furry-og"], main img[src*="creative-fragments"]').length, 0, 'Do not substitute OG or the old illustration for the selected Hero');
for (const image of document.querySelectorAll('main img')) {
  const src = image.getAttribute('src');
  assert(src?.startsWith('/') && files.includes(src.slice(1)), `Homepage media must exist: ${src}`);
  assert(Number(image.getAttribute('width')) > 0 && Number(image.getAttribute('height')) > 0, 'Reserve media geometry');
}
for (const source of document.querySelectorAll('main picture source')) {
  for (const candidate of source.getAttribute('srcset').split(',')) {
    const src = candidate.trim().split(/\s+/)[0];
    assert(src.startsWith('/') && files.includes(src.slice(1)), `Responsive homepage media must exist: ${src}`);
  }
}
const allCards = [
  ...fullCatalog.querySelectorAll('ul > li > a[data-tool-card]'),
];
assert.deepEqual(allCards.map(card => card.dataset.toolCard).sort(), published.map(tool => tool.id).sort(), 'Catalog IDs match the actual regional Registry');
const catalogEntries = new Map(getCatalogEntries(region, tools, false, locale).map(entry => [entry.id, entry]));
for (const card of allCards) {
  const entry = catalogEntries.get(card.dataset.toolCard);
  assert.equal(card.querySelector('h3').textContent, entry.title);
  assert.equal(card.querySelector('p').textContent, entry.summary ?? entry.description);
}
const toolLinks = new Set(allCards.map((card) => card.getAttribute('href')));
for (const link of document.querySelectorAll(`main a[href^="${localPath('/tools/')}"]`)) {
  const href = link.getAttribute('href');
  assert(href === localPath('/tools/') || toolLinks.has(href), `Homepage links only to the regional published catalog: ${href}`);
}
const toolPages = htmlFiles.filter((file) =>
  /^tools\/[^/]+\/index\.html$/.test(file),
);
const stylesByPath = await scopedToolStyles(new URL('./', pathToFileURL(resolve(root, 'index.html'))));
const emittedToolStyles = new Set(stylesByPath.values());
// Vite can merge a shared module into its lone available consumer's stylesheet.
const sharedToolStyles = new Set(['image-workbench', 'SegmentedControl', 'TimePickerField', 'react-colorful', 'TextEditor', 'TextWorkbench', 'CropEditor']);
const featuredEntries = getHomepageEntries(region, tools, undefined, false, locale);
assert.deepEqual(cards.map(card => [card.dataset.toolCard, card.getAttribute('href')]),
  featuredEntries.map(entry => [entry.id, entry.href]), 'Homepage shows the exact regional editorial picks in order');
assert.equal(catalog.querySelectorAll('[data-home-film], [data-home-featured] img:not([data-tool-icon]), [data-home-featured] picture').length, 0, 'Featured grid has no filmstrip or cover images');
assert.equal(catalog.querySelectorAll('[tabindex]').length, 0, 'No obsolete focusable filmstrip');
for (const [index, card] of cards.entries()) {
  assert.equal(card.querySelector('h3').textContent, featuredEntries[index].title);
  assert.equal(card.querySelector('p').textContent, featuredEntries[index].summary ?? featuredEntries[index].description);
  await assertToolIcon(card, card.dataset.toolCard, 48);
}
for (const card of allCards) await assertToolIcon(card, card.dataset.toolCard, 40);
assert.equal(allCards.length, toolLinks.size, 'Duplicate full catalog URLs');
assert.equal(
  allCards.length,
  toolPages.length,
  'Full catalog must cover all real tool pages',
);
for (const [dom, list] of [
  [document, cards],
  [fullCatalog, allCards],
]) {
  assert.equal(
    new Set(list.map((card) => card.dataset.toolCard)).size,
    list.length,
    'Duplicate catalog tool IDs',
  );
  assert.equal(
    dom.querySelectorAll('[data-catalog-empty]').length,
    allCards.length === 0 ? 1 : 0,
  );
  if (!allCards.length) {
    assert(
      dom.body.textContent.includes(
        siteCopyFor('工具正在准备中', 'Tools are on the way', siteCopy.empty),
      ),
      'Wrong empty state copy',
    );
    assert.equal(
      dom.querySelectorAll(
        '[id^="domain-"], [id^="audience-"], [id^="context-"]',
      ).length,
      0,
      'No obsolete/empty discovery sections',
    );
  }
  for (const card of list) {
    const href = card.getAttribute('href');
    assert(
      /^\/tools\/[a-z0-9-]+\/$/.test(href.slice(prefix.length)),
      `Invalid real tool route: ${href}`,
    );
    assert(
      allHTMLFiles.includes(`${href.slice(1)}index.html`),
      `Catalog link has no generated page: ${href}`,
    );
    assert(
      card.querySelector('h3, h4')?.textContent.trim(),
      'Missing tool title',
    );
    assert(
      card.querySelector('p')?.textContent.trim(),
      'Missing tool description',
    );
    assert.equal(
      card.querySelectorAll('a, button, input').length,
      0,
      'No nested interactive card controls',
    );
  }
}
assert.equal(document.querySelector('[data-home-cta]')?.getAttribute('href'), localPath('/tools/'), 'Hero always navigates to the regional localized catalog');
for (const card of cards) {
  const full = allCards.find(
    (entry) => entry.dataset.toolCard === card.dataset.toolCard,
  );
  assert.equal(
    full?.getAttribute('href'),
    card.getAttribute('href'),
    'Featured card must exist in the regional full catalog',
  );
}
for (const page of toolPages)
  assert(
    toolLinks.has(localPath('/' + page.replace(/index\.html$/, ''))),
    `Unlisted tool page: ${page}`,
  );
const publishedRoles = getRoleShowcases(region, locale);
for (const [index, role] of roleArticles.entries()) {
  const links = [...role.querySelectorAll('[data-home-role-tool]')];
  assert.deepEqual(links.map(link => link.dataset.homeRoleTool), publishedRoles[index].entries.map(entry => entry.id),
    'Role links follow the complete regional editorial selection in order');
  assert.equal(role.querySelectorAll('[data-home-media="thumbnail"], [data-home-demo]').length, 0, 'Role lists contain no covers or filler tools');
  assert.equal(new Set(links.map(link => link.dataset.homeRoleTool)).size, links.length);
  for (const link of links) {
    await assertToolIcon(link, link.dataset.homeRoleTool, 24);
    assert.equal(link.getAttribute('title'), link.textContent.trim(), 'Full tool name is available when truncated');
    const entry = allCards.find(card => card.dataset.toolCard === link.dataset.homeRoleTool);
    assert(entry && entry.getAttribute('href') === link.getAttribute('href'), 'Role tools must exist in the published regional catalog');
  }
}
for (const link of fullCatalog.querySelectorAll(`a[href^="${localPath('/tools/')}"]`)) {
  const href = link.getAttribute('href');
  assert(
    href === localPath('/tools/') || toolLinks.has(href),
    `Invalid discovery link: ${href}`,
  );
}
const fontAssets = new Set();
const inlineFonts = new Set();
for (const page of htmlFiles) {
  const content = await readHTML(page);
  if (!fixtureMode)
    assert(
      !/STATIC_GUIDE_ONLY_|data-fixture-counter|data-catalog-fixture|catalog-fixture-/.test(content),
      `Test content leaked: ${page}`,
    );
  assert(!content.includes('virtual:stylex'), `Dev StyleX runtime in ${page}`);
  assert(
    !content.includes('stylex-dev-css'),
    `Dev StyleX refresh shim in ${page}`,
  );
  const dom = new JSDOM(content).window.document;
  const pathForMenu = page === '404.html' ? '/404.html' : localPath('/' + page.replace(/index\.html$/, ''));
  const expectedMenu = getLanguageMenu(pathForMenu, region);
  const scopedToolStyles = [...dom.head.querySelectorAll('link[rel="stylesheet"]')]
    .map(link => stylesByPath.get(link.getAttribute('href')))
    .filter(Boolean);
  const toolId = dom.querySelector('main[data-tool-id]')?.dataset.toolId;
  if (toolId === 'qr-code-generator') {
    const thumbnails = [...dom.querySelectorAll('[data-qr-studio] img[src^="/qr-style/"]')]
      .map(img => img.getAttribute('src').slice(1));
    assert.deepEqual([...new Set(thumbnails)].sort(), qrThumbnailFiles, 'QR carousel uses all static thumbnails');
    assert(!dom.querySelector('[data-qr-studio] img[src^="data:image/svg+xml,"]'), 'Carousel SVGs are never embedded in HTML');
  }
  const expectedToolStyles = Object.keys(toolStyleOwners).filter(stem => toolStyleOwners[stem].includes(toolId) &&
    (!sharedToolStyles.has(stem) || emittedToolStyles.has(stem)));
  assert.deepEqual(scopedToolStyles.sort(), expectedToolStyles.sort(), 'Only owner routes link scoped tool styles on first paint: ' + page);
  const dataScripts = [...dom.querySelectorAll('script[type="application/ld+json"]')];
  assert.equal(dataScripts.length, page === 'index.html' && !prefix ? 1 : 0, 'WebSite data belongs only to the default-locale root homepage');
  for (const data of dataScripts) {
    assert.equal(data.parentElement, dom.head);
    assert.deepEqual([...data.attributes].map(attribute => attribute.name).sort(), ['id', 'type']);
    assert.equal(data.id, 't4f-website');
    assert.deepEqual(JSON.parse(data.textContent), {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Tool4Furry',
      url: origin + '/',
      publisher: {
        '@type': 'Organization',
        '@id': 'https://librecosta.com/#organization',
        name: 'LibreCosta',
        url: 'https://librecosta.com/',
      },
    });
  }
  assert.equal(dom.querySelectorAll('title').length, 1, `Exactly one title in ${page}`);
  assert.equal(dom.querySelectorAll('meta[name="description"]').length, 1, `Exactly one description in ${page}`);
  assert.deepEqual(
    [...dom.querySelectorAll('meta[name="robots"]')].map(tag => tag.content),
    [page === '404.html' ? 'noindex, nofollow' : 'index, follow'],
    'Exactly one Robots directive in ' + page,
  );
  assert.deepEqual([...dom.querySelectorAll('meta[name="publisher"]')].map(tag => tag.content), ['LibreCosta']);
  assert.equal(dom.querySelectorAll('link[rel="canonical"]').length, page === '404.html' ? 0 : 1, `Exactly one indexable canonical in ${page}`);
  assert.equal(dom.documentElement.hasAttribute('data-catalog-workbench'), page === 'tools/index.html', 'Fixed catalog shell is route-specific');
  const footers = dom.querySelectorAll('[data-site-footer]');
  if (page === 'tools/index.html') {
    assert.equal(footers.length, 0, 'Catalog has no ordinary Footer');
    assert.equal(dom.querySelectorAll('[data-site-compliance], [data-footer-compliance-slot], [data-footer-compliance-preview], [data-document-dock]').length, 0);
    assert.equal(dom.querySelectorAll('[data-site-header]').length, 1);
    assert.equal(dom.querySelectorAll('input[type="search"]').length, 1);
    assert(dom.querySelector('input[type="search"]').disabled, 'No fake search without JS');
    assert(dom.querySelector('noscript')?.textContent.includes('JavaScript'));
    assert.equal(dom.querySelectorAll('[data-filter="role"]').length, 6);
    assert.deepEqual([...dom.querySelectorAll('[data-filter="role"]')].map(el => el.dataset.value), ['painter', 'composer', 'developer', 'animator', 'operations', 'studio']);
    assert.equal(dom.querySelectorAll('[data-catalog-filters]').length, 1, 'One responsive filter tree');
    assert.equal(dom.querySelectorAll('[data-toggle-sidebar][hidden]').length, 1, 'No dead fold control without enhancement');
    assert.equal(dom.querySelectorAll('[data-catalog-jump-dialog]').length, 1, 'One native page dialog');
    assert.equal(dom.querySelector('[data-catalog-jump-dialog]').open, false);
    assert.equal(dom.querySelectorAll('[data-catalog-pagination] [data-catalog-jump]').length, 0, 'No permanent jump form in pagination');
    for (const card of dom.querySelectorAll('[data-catalog-item]')) assert.equal(card.hidden, false, 'No-JS catalog shows every real card');
    assertStaticNavigation(dom);
  } else {
  assert.equal(footers.length, 1, `Exactly one shared footer in ${page}`);
  const footer = footers[0];
  assert.equal(footer.tagName, 'FOOTER');
  assert.equal(footer.closest('main, astro-island'), null, 'Footer must be static and outside the tool');
  assert.deepEqual([...footer.firstElementChild.children].map(el => el.tagName), ['DIV', 'NAV', 'DIV', 'DIV'], 'Footer retains brand/navigation bands and the compliance slot above final legal content');
  const social = [...footer.querySelectorAll('[data-footer-brand] [data-footer-social]')];
  assert.deepEqual(social.map(link => link.getAttribute('href')), [github, 'https://x.com/LibreCostaHQ', 'https://t.me/+-Fn3F3hprS8wY2M9', 'https://qm.qq.com/q/EBtWC3DH5C']);
  for (const link of social) {
    assert.equal(link.rel, 'noopener noreferrer');
    assert.equal(link.target, '_blank');
    assert(link.getAttribute('aria-label'));
    assert.equal(link.querySelector('svg')?.getAttribute('aria-hidden'), 'true');
  }
  const groups = footer.querySelector(':scope > div > nav').children;
  assert.deepEqual([...groups].map(el => el.querySelector('p').textContent.trim()), siteCopyFor(
    ['工具', '项目', '支持'], ['Tools', 'Project', 'Support'], [siteCopy.footerTools, siteCopy.footerProject, siteCopy.footerSupport],
  ));
  assert.deepEqual([...groups].map(el => [...el.querySelectorAll('a')].map(a => a.getAttribute('href'))), [
    [localPath('/#tools'), localPath('/tools/')], [localPath('/about/'), github, footer.querySelector('[data-region-link]')?.getAttribute('href')], [`${github}/issues`, 'mailto:contact@librecosta.com'],
  ]);
  const regionURL = new URL(footer.querySelector('[data-region-link]')?.getAttribute('href'));
  assert.equal(regionURL.origin, region === 'cn' ? 'https://tool4furry.com' : 'https://tool4furry.cn');
  assert(regionURL.pathname.startsWith(localizedPath('/', targetRegion, targetLocale)), 'Region link preserves a supported locale or uses the target default');
  assert.equal(regionURL.href, expectedMenu.region.href, 'Footer and menu resolve the same regional destination');
  assert.equal(regionURL.search + regionURL.hash, '', 'Static regional link is clean');
  const report = footer.querySelector('a[href="mailto:contact@librecosta.com"]');
  assert.equal(report?.textContent.trim(), siteCopyFor('安全漏洞报告', 'Report a vulnerability', siteCopy.reportVulnerability));
  assert.equal(footer.querySelectorAll('a[href="mailto:contact@librecosta.com"]').length, 1);
  assert.equal(footer.querySelector('a[href*="sitemap"], a[href$="robots.txt"], a[href$="llms.txt"], a[href$="security.txt"]'), null, 'No technical discovery links in Footer');
  const legal = footer.querySelector('[data-footer-legal]');
  const slots = footer.querySelectorAll('[data-footer-compliance-slot]');
  assert.equal(slots.length, 1, 'One stable compliance slot, even without records');
  const slot = slots[0];
  assert.equal(slot.nextElementSibling, legal, 'Compliance precedes the complete legal/copyright row');
  assert.equal(legal, footer.firstElementChild.lastElementChild, 'Legal/copyright remains the final footer line');
  assert.equal(legal.querySelector('[data-site-compliance]'), null, 'Compliance is no longer inside the left legal area');
  assert.equal(dom.querySelector('[data-footer-compliance-preview]'), null, 'CN DEV compliance hint must never enter production');
  assert(!/备案展示位|备案展示位置/.test(content), 'Development compliance copy leaked into static HTML');
  const records = footer.querySelectorAll('[data-site-compliance]');
  assert(records.length <= 1, 'At most one regional compliance group');
  for (const group of records)
    assert.equal(group.parentElement, slot, 'All approved records, including additional notices, belong to the bottom slot');
  if (records.length === 0) assert.equal(slot.childElementCount, 0, 'Unconfigured production slot stays empty');
  if (region === 'global')
    assert.equal(slot.querySelector('[data-compliance-kind="icp"], [data-compliance-kind="public-security"]'), null, 'Global never inherits CN registrations');
  const icpRecords = slot.querySelectorAll('[data-compliance-kind="icp"]');
  assert.equal(icpRecords.length, configuredIcp ? 1 : 0, 'Footer renders the regional ICP configuration');
  for (const icp of icpRecords) {
    assert.equal(icp.querySelector('a > span')?.textContent.trim(), configuredIcp.label, 'The configured ICP number itself is linked');
    assert.equal(icp.querySelector('a')?.getAttribute('href'), configuredIcp.href);
    assert.equal(icp.querySelectorAll('a').length, 1, 'No duplicate ICP query line');
  }
  assert.deepEqual([...legal.querySelectorAll('nav a')].map(a => a.getAttribute('href')), [localPath('/privacy/'), localPath('/terms/'), `${github}/blob/master/LICENSE`]);
  const copyrightOwner = region === 'global' ? 'Tool4Furry' : siteCopyFor(
    '成都远岸开物科技有限公司', 'Chengdu Yuanan Kaiwu Technology Co., Ltd.', siteCopy.footerCompany,
  );
  assert(legal.textContent.replace(/\s+/g, ' ').includes(`© ${new Date().getFullYear()} ${copyrightOwner} · LibreCosta`));
  const attribution = legal.querySelector('[data-footer-attribution]');
  assert.equal(attribution?.textContent, region === 'cn' ? copyrightOwner : 'LibreCosta');
  assert.equal(attribution?.getAttribute('href'), region === 'cn' ? 'https://librecosta.cn' : 'https://librecosta.com');
  assert.equal(attribution?.getAttribute('target'), '_blank');
  assert.equal(attribution?.getAttribute('rel'), 'noopener noreferrer');
  assert(footer.querySelector(`a[href="${github}/blob/master/LICENSE"]`));
  for (const kind of Object.keys(informationPages))
    assert(footer.querySelector(`a[href="${localPath(`/${kind}/`)}"]`), `Missing Footer information link: ${kind} in ${page}`);
  assert(!/TEST_ONLY_|测试ICP备|测试公网安备|待备案/.test(footer.textContent), 'Test/placeholder compliance leaked');
  for (const entry of footer.querySelectorAll('[data-site-compliance] a')) {
    assert.equal(entry.closest('[data-footer-compliance-slot]'), slot, 'Approved records stay in the bottom compliance slot');
    assert(entry.textContent.trim(), 'Empty compliance label');
    assert(new URL(entry.href).protocol === 'https:', 'Compliance queries must use HTTPS');
  }
  }
  if (toolPages.includes(page)) {
    if (page === 'tools/pdf-merge/index.html') assertToolContent(dom, locale, generalToolboxContent['pdf-merge'], 3, 4, 6);
    if (page === 'tools/pdf-split/index.html') assertToolContent(dom, locale, generalToolboxContent['pdf-split'], 4, 4, 6);
    if (page === 'tools/images-to-pdf/index.html') assertToolContent(dom, locale, generalToolboxContent['images-to-pdf'], 4, 4, 6);
    if (page === 'tools/zip-manager/index.html') assertToolContent(dom, locale, generalToolboxContent['zip-manager'], 4, 4, 6);
    if (page === 'tools/batch-file-renamer/index.html') assertToolContent(dom, locale, generalToolboxContent['batch-file-renamer'], 4, 4, 6);
    if (page === 'tools/file-hash/index.html') assertToolContent(dom, locale, generalToolboxContent['file-hash'], 4, 4, 6);
    if (page === 'tools/text-cleaner/index.html') assertToolContent(dom, locale, generalToolboxContent['text-cleaner'], 4, 4, 6);
    if (page === 'tools/text-diff/index.html') assertToolContent(dom, locale, generalToolboxContent['text-diff'], 4, 4, 6);
    if (page === 'tools/subtitle-tools/index.html') assertToolContent(dom, locale, generalToolboxContent['subtitle-tools'], 4, 4, 6);
    if (page === 'tools/json-formatter/index.html') assertToolContent(dom, locale, generalToolboxContent['json-formatter'], 4, 4, 6);
    if (page === 'tools/url-base64/index.html') assertToolContent(dom, locale, generalToolboxContent['url-base64'], 4, 4, 6);
    if (page === 'tools/timestamp-converter/index.html') assertToolContent(dom, locale, generalToolboxContent['timestamp-converter'], 4, 4, 6);
    if (page === 'tools/color-contrast/index.html') assertToolContent(dom, locale, generalToolboxContent['color-contrast'], 4, 4, 6);
    if (page === 'tools/audio-trimmer/index.html') assertToolContent(dom, locale, generalToolboxContent['audio-trimmer'], 4, 4, 6);
    if (page === 'tools/markdown-editor/index.html') assertToolContent(dom, locale, generalToolboxContent['markdown-editor'], 4, 4, 6);
    if (page === 'tools/video-frame-extractor/index.html') assertToolContent(dom, locale, generalToolboxContent['video-frame-extractor'], 4, 4, 6);
    if (page === 'tools/csv-json-converter/index.html') assertToolContent(dom, locale, generalToolboxContent['csv-json-converter'], 4, 4, 6);
    if (page === 'tools/code-image-generator/index.html') assertToolContent(dom, locale, generalToolboxContent['code-image-generator'], 4, 4, 6);
    if (page === 'tools/svg-converter/index.html') assertToolContent(dom, locale, generalToolboxContent['svg-converter'], 4, 4, 6);
    if (page === 'tools/regex-tester/index.html') assertToolContent(dom, locale, generalToolboxContent['regex-tester'], 4, 4, 6);
    if (page === 'tools/uuid-generator/index.html') assertToolContent(dom, locale, generalToolboxContent['uuid-generator'], 4, 4, 6);
    if (page === 'tools/qr-code-generator/index.html') assertToolContent(dom, locale, generalToolboxContent['qr-code-generator'], 4, 4, 6);
    if (page === 'tools/fursona-badge-workshop/index.html')
      assertToolContent(dom, locale, toolPageContents['fursona-badge-workshop'], 8, 5, 6);
    if (page === 'tools/image-converter/index.html') assertToolContent(dom, locale, imageConverterContent);
    if (page === 'tools/image-resize-crop/index.html') assertToolContent(dom, locale, imageResizeCropContent);
    if (page === 'tools/avatar-cropper/index.html') assertToolContent(dom, locale, toolPageContents['avatar-cropper'], 7);
    if (page === 'tools/palette-extractor/index.html') assertToolContent(dom, locale, paletteExtractorContent, 5);
    if (page === 'tools/image-compressor/index.html') assertToolContent(dom, locale, imageCompressorContent, 4, 3);
    if (page === 'tools/comic-page-organizer/index.html') assertToolContent(dom, locale, comicPageOrganizerContent, 4, 3);
    if (page === 'tools/image-watermark/index.html') assertToolContent(dom, locale, imageWatermarkContent, 4, 3);
    if (page === 'tools/exif-metadata/index.html') assertToolContent(dom, locale, exifMetadataContent, 4, 3);
    if (page === 'tools/image-converter/index.html')
      assert(!/开发保护值|全设备兼容承诺|development (?:resource )?guardrails/i.test(dom.body.textContent),
        'Converter public copy must describe current limits, not internal guardrails');
    assert.equal(dom.querySelectorAll('[data-site-header]').length, 0, 'Tool page must keep its independent navigation');
    const main = dom.querySelector('main[data-tool-id]');
    const href = localPath('/' + page.replace(/index\.html$/, ''));
    const card = allCards.find((entry) => entry.getAttribute('href') === href);
    assert.equal(
      main?.getAttribute('data-tool-id'),
      card?.dataset.toolCard,
      `Tool identity mismatch: ${page}`,
    );
    assert.equal(main?.getAttribute('data-tool-region'), region);
    assert.equal(
      dom.querySelectorAll('h1').length,
      1,
      `Exactly one static tool H1: ${page}`,
    );
    assert.equal(
      dom.querySelectorAll('astro-island').length,
      1,
      `Exactly one tool React root: ${page}`,
    );
    assert(
      dom.querySelector('astro-island[component-url*="ToolRuntime"]'),
      `Wrong fixed root: ${page}`,
    );
    assert.equal(dom.querySelector('astro-island').getAttribute('client'), 'load', 'Fixed tool root uses client:load');
    assert.equal(
      dom.querySelectorAll('[data-tool-page-entry]').length,
      1,
      'One product navigation owner',
    );
    assert.equal(
      dom.querySelectorAll('[data-tool-page-entry] h1').length,
      0,
      'Navigation identity is not the SEO H1',
    );
    const intro = dom.querySelector('[data-tool-intro]');
    const tool = tools.find(tool => tool.id === main.dataset.toolId);
    const props = JSON.parse(dom.querySelector('astro-island').getAttribute('props'));
    assert.equal(props.locale[1], locale, 'The tool island receives the document locale');
    const [projectionKind, serializedMessages] = props.messageProjection;
    assert.equal(projectionKind, 0);
    assert.deepEqual(unpackAstroObject(serializedMessages), projectToolMessages(tool.id, locale), 'Island gets only its tool and shared messages in the page language');
    assert.deepEqual(unpackAstroObject(props.labels[1]), getToolChromeMessages(locale), 'Island chrome excludes editorial and long SEO messages');
    const titleRow = intro.querySelector('[data-tool-title]');
    assert.equal(titleRow?.querySelector('h1')?.id, 'tool-heading', 'Title and icon share one static row');
    await assertToolIcon(titleRow, tool.id, 40);
    const titleIcon = titleRow.querySelector('[data-tool-icon], [data-tool-icon-fallback]');
    assert.equal(titleIcon?.parentElement.getAttribute('aria-hidden'), 'true', 'Title icon is decorative');
    assert.equal(intro.querySelectorAll('ul, ol').length, 0, 'Tool introduction stays concise; feature lists belong in the static guide');
    const runtime = dom.querySelector('[data-tool-runtime]');
    const guide = dom.querySelector('[data-tool-guide]');
    assert(
      intro?.querySelector('h1')?.textContent.trim() &&
        intro.querySelector('p')?.textContent.trim(),
      `Missing static intro: ${page}`,
    );
    assert(
      runtime &&
        guide &&
        intro.compareDocumentPosition(runtime) & 4 &&
        runtime.compareDocumentPosition(guide) & 4,
      'Intro → runtime → static guide order',
    );
    assert.equal(
      (dom.title.match(/Tool4Furry/g) ?? []).length,
      1,
      'Single brand in tool title',
    );
    const publishingGuide = dom.querySelector('[aria-labelledby="telegram-publishing-title"]');
    const isDiscord = tool.id === 'discord-to-telegram-sticker';
    if (isDiscord || tool.id === 'telegram-sticker-maker') {
      assert(publishingGuide && !publishingGuide.closest('astro-island') &&
        (runtime.compareDocumentPosition(publishingGuide) & 4) &&
        (publishingGuide.compareDocumentPosition(guide) & 4), 'The publishing guide is static between the editor and tool guide');
      const copy = telegramPublishingGuide[locale];
      const steps = isDiscord ? [discordStickerExportStep[locale], ...copy.steps.slice(1)] : copy.steps;
      const files = ['01-export', '02-open-stickers', '03-create-pack', '04-upload', '05-publish', '06-preview'];
      const images = [...publishingGuide.querySelectorAll('ol img')];
      assert.deepEqual(images.map(image => image.alt), steps.map(([, alt]) => alt));
      for (const [index, image] of images.entries()) {
        assert.equal(image.getAttribute('loading'), 'lazy');
        assert.equal(image.parentElement.getAttribute('href'), image.getAttribute('src'));
        assert.equal(image.parentElement.getAttribute('aria-label'), copy.enlarge.replace('{step}', steps[index][0]));
        assert.equal(image.closest('li').querySelector('p').textContent, steps[index][2]);
        const source = isDiscord && index === 0 ? 'discord-to-telegram-sticker/guide/01-discord-export' :
          'telegram-sticker-maker/guide/' + files[index];
        await assertImportedAsset(image.getAttribute('src'), 'src/assets/' + source + '.webp');
      }
    } else assert(!publishingGuide, 'Only the two sticker tools display the publishing guide');
    const related = dom.querySelector('[data-related-tools]');
    const expectedRelated = getRelatedCatalogEntries(tool, region, tools, false, locale);
    assert.equal(!!related, expectedRelated.length > 0, 'No empty related section');
    const relatedCards = [...dom.querySelectorAll('[data-related-tools] [data-tool-card]')];
    assert.deepEqual(relatedCards.map(card => card.dataset.toolCard), expectedRelated.map(entry => entry.id), 'Related catalog cards preserve the existing selection and order');
    assert.equal(dom.querySelector('[data-related-tools] [data-catalog-fixture]'), null, 'Catalog-only fixtures never enter related tools');
    assert.equal(related?.querySelectorAll('a').length ?? 0, relatedCards.length, 'Whole-card links replace the plain related link list');
    for (const [index, card] of relatedCards.entries()) {
      const entry = expectedRelated[index];
      assert.equal(card.getAttribute('href'), entry.href);
      assert.equal(card.querySelector('h3')?.textContent.trim(), entry.title);
      assert.equal(card.querySelector('p')?.textContent.trim(), entry.summary ?? entry.description);
      assert(card.textContent.includes(`${entry.category} / ${entry.group}`), 'Shared catalog taxonomy is visible');
      assert(card.closest('[data-catalog-cards]'), 'Related tools use the real catalog card renderer');
      await assertToolIcon(card, entry.id, 40);
    }
    for (const link of dom.querySelectorAll('[data-related-tools] a'))
      assert(
        toolLinks.has(link.getAttribute('href')) &&
          link.getAttribute('href') !== href,
        'Related links must be distinct regional published tools',
      );
  }
  assert.equal(dom.documentElement.lang, language.htmlLang);
  assert.equal(dom.documentElement.dir, language.direction);
  assert.equal(dom.documentElement.dataset.fontProfile, language.fontProfile);
  if (page !== '404.html') {
    const pathname = localPath('/' + page.replace(/index\.html$/, ''));
    const variant = publicPageGraph.find(pathname, region);
    assert(variant && variant.locale === locale, `URL resolves to its own published locale and page: ${pathname}`);
    assert.deepEqual(
      [...dom.querySelectorAll('meta[name="keywords"]')].map(tag => tag.content),
      [getPageKeywords(variant)],
      'Localized keywords in ' + page,
    );
    const seo = publicPageGraph.getSeo(variant);
    const canonical = seo.canonical;
    const alternates = [...dom.querySelectorAll('link[rel="alternate"][hreflang]')];
    assert.deepEqual(alternates.map(link => ({ lang: link.hreflang, url: link.href })), seo.alternates, `Expected replacement cluster for ${pathname}`);
    assert.equal(new Set(alternates.map(link => link.hreflang)).size, alternates.length, 'Alternate labels are unique');
    assert(alternates.some(link => link.hreflang === language.hreflang && link.href === canonical), 'Alternate cluster includes the exact current page');
    for (const link of alternates) {
      const url = new URL(link.href);
      assert(url.protocol === 'https:' && !url.search && !url.hash && url.pathname.endsWith('/'), 'Alternates only reference normalized HTTPS canonical URLs');
      if (url.origin === origin) {
        assert(allHTMLFiles.includes(url.pathname.slice(1) + 'index.html'), 'Same-origin alternate page exists');
        assert.equal(publicPageGraph.find(url.pathname, region)?.key, variant.key, 'Same-origin alternate preserves page identity');
      }
    }
    assert.equal(
      dom.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      canonical,
    );
    assert(
      dom.querySelector('meta[name="description"]')?.content.trim(),
      `Missing description: ${page}`,
    );
    const imageAlt = siteCopyFor(
      'Tool4Furry 双兽首图形标与字标，深灰色背景',
      'Tool4Furry dual-animal symbol and wordmark on a dark graphite background',
      siteCopy.socialImageAlt,
    );
    for (const [attribute, values] of Object.entries({
      property: {
        'og:title': dom.title,
        'og:description': dom.querySelector('meta[name="description"]').content,
        'og:url': canonical,
        'og:type': 'website',
        'og:site_name': 'Tool4Furry',
        'og:image': socialImageURL,
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:type': 'image/png',
        'og:image:alt': imageAlt,
        'og:locale': seo.ogLocale,
      },
      name: {
        'twitter:card': 'summary_large_image',
        'twitter:description': dom.querySelector('meta[name="description"]').content,
        'twitter:image': socialImageURL,
        'twitter:image:alt': imageAlt,
      },
    })) {
      for (const [key, expected] of Object.entries(values)) {
        const tags = dom.querySelectorAll(`meta[${attribute}="${key}"]`);
        assert.equal(tags.length, 1, `Exactly one ${key} in ${page}`);
        assert.equal(tags[0].content, expected, `Correct regional/localized ${key} in ${page}`);
      }
    }
    assert.deepEqual([...dom.querySelectorAll('meta[property="og:locale:alternate"]')].map(tag => tag.content), seo.ogAlternates);
    assert.equal(dom.querySelectorAll('meta[name="twitter:site"], meta[name="twitter:creator"]').length, 0, 'No invented social account');
  } else {
    assert.equal(dom.querySelectorAll('meta[name="keywords"]').length, 0, 'No keywords on noindex pages');
    assert.equal(dom.querySelectorAll('link[rel="alternate"][hreflang]').length, 0, 'No search alternatives on a noindex page');
    assert.equal(dom.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').length, 0, 'No social metadata on noindex pages');
  }
  if (page === 'tools/index.html')
    for (const tag of ['header'])
      assert(
        dom.querySelector(`${tag} a[href="${localPath('/tools/')}"]`),
        `Missing full catalog navigation: ${tag}`,
      );
  assertFavicon(dom);
  if (page === '404.html') {
    assertStaticNavigation(dom);
    assert.equal(
      dom.querySelector('meta[name="robots"]')?.content,
      'noindex, nofollow',
    );
    assert.equal(dom.querySelectorAll('link[rel="canonical"]').length, 0);
    assert.equal(
      dom.title,
      '404 · Tool4Furry',
      'Preserve the default title API',
    );
    assert(
      dom.querySelector(`header a[href="${localPath('/tools/')}"]`),
      '404 toolbox navigation must reach the full catalog',
    );
  }
  const supplementalStyles = [...dom.querySelectorAll('link[rel="stylesheet"][href^="/_fonts/"]')];
  assert.deepEqual(supplementalStyles.map(link => link.getAttribute('href')),
    page !== '404.html' && publishedFontProfiles.has(language.fontProfile) ? [`/_fonts/${language.fontProfile}/wght.css`] : [],
    'Only the current page font profile may link a supplemental stylesheet');
  const stylesheets = [...dom.querySelectorAll('link[rel="stylesheet"]')].filter(link => !supplementalStyles.includes(link));
  const appearanceScript = assertAppearanceScript(dom);
  assertNavigationScript(dom);
  assertDocumentScroll(dom);
  const featuredTrigger = dom.querySelector('[data-tool-disclosure] > summary');
  assert.equal(featuredTrigger?.getAttribute('aria-label'), siteCopyFor('精选工具', 'Featured Tools', siteCopy.featuredTools), `Featured navigation label in ${page}`);
  const toolbox = dom.querySelector('[data-tool-panel]');
  const { groups, toolsUrl, labels } = getToolboxDisclosureData(region, locale);
  const [filterColumn, toolColumn] = toolbox.children;
  assert.equal(toolbox.children.length, 2, 'Featured navigation has separate filter and tool columns');
  assert.equal(filterColumn.getAttribute('role'), 'group');
  assert.equal(filterColumn.getAttribute('aria-label'), labels.filters);
  assert.equal(filterColumn.children.length, 1 + groups.length, 'The left column contains the catalog link and role filters');
  assert.equal(toolColumn.children.length, groups.length, 'The right column only contains curated panels');
  const filters = [...filterColumn.querySelectorAll(':scope > button[data-tool-filter]')];
  const panels = [...toolColumn.querySelectorAll(':scope > section[data-tool-group]')];
  assert.deepEqual(filters.map(button => button.dataset.toolFilter), groups.map(group => group.id));
  assert.deepEqual(panels.map(panel => panel.dataset.toolGroup), groups.map(group => group.id));
  for (const [index, group] of groups.entries()) {
    const panel = panels[index];
    assert.equal(filters[index].textContent.trim(), group.label, 'Navigation filters use shared localized labels');
    assert.equal(filters[index].getAttribute('aria-pressed'), String(index === 0));
    assert.equal(panel.getAttribute('aria-label'), group.label);
    assert.equal(panel.hidden, index !== 0, 'Only the Featured panel is initially visible');
    assert.deepEqual([...panel.querySelectorAll(':scope > p')].map(empty => empty.textContent.trim()),
      group.entries.length === 0 ? [labels.empty] : [], 'Empty filters retain the translated empty state');
    const links = [...panel.querySelectorAll('a')];
    assert.deepEqual(links.map(link => link.getAttribute('href')), group.entries.map(entry => entry.href),
      'Navigation groups show only their regional editorial picks in order');
    for (const [item, link] of links.entries()) {
      const entry = group.entries[item];
      assert.deepEqual([...link.querySelectorAll(':scope > span > span')].map(span => span.textContent),
        [entry.title, entry.description], 'Featured navigation uses localized Registry copy');
      await assertToolIcon(link, entry.id, 32);
    }
  }
  const browseAll = filterColumn.querySelector(':scope > a[data-tool-browse-all]:first-child');
  assert.equal(browseAll?.getAttribute('href'), toolsUrl, 'Featured navigation retains the real full catalog');
  assert.equal(browseAll.textContent.trim(), labels.browseAll);
  for (const link of dom.querySelectorAll('[data-tool-panel] a')) {
    const href = link.getAttribute('href');
    assert(href?.startsWith(localPath('/tools/')), `Unexpected toolbox navigation in ${page}`);
    assert(allHTMLFiles.includes(`${href.slice(1)}index.html`), `Toolbox links to unavailable tool: ${href}`);
  }
  const languageMenus = [...dom.querySelectorAll('details[data-language-menu]')];
  assert.equal(languageMenus.length, 1, `Exactly one LanguageMenu in ${page}`);
  const languageMenu = languageMenus[0];
  const controls = languageMenu.closest('[data-navigation-controls]');
  const summary = languageMenu.querySelector(':scope > summary[data-language-trigger]');
  assert.equal(summary?.querySelector('span')?.textContent, expectedMenu.abbreviation);
  assert(summary?.getAttribute('aria-label')?.includes(expectedMenu.nativeName), 'Language trigger describes the current language');
  assert.equal(languageMenu.open, false, 'The menu starts collapsed and works without hydration');
  assert.equal(languageMenu.querySelector('[role="menu"]'), null, 'Language navigation uses native disclosures and links');
  const languages = [...languageMenu.querySelectorAll('a[data-language-link]')];
  assert.deepEqual(languages.map(link => ({
    href: link.getAttribute('href'),
    hreflang: link.hreflang,
    htmlLang: link.querySelector('span')?.lang,
    nativeName: link.querySelector('span')?.textContent,
    current: link.getAttribute('aria-current') === 'true',
  })), expectedMenu.options.map(({ href, hreflang, htmlLang, nativeName, current }) => ({ href, hreflang, htmlLang, nativeName, current })));
  assert.equal(languages.filter(link => link.getAttribute('aria-current') === 'true').length, 1);
  assert(languages.find(link => link.getAttribute('aria-current') === 'true').querySelector('svg[aria-hidden="true"]'));
  const target = languageMenu.querySelector('a[data-language-region-link]');
  assert.equal(target?.getAttribute('href'), expectedMenu.region.href);
  assert.equal(target?.hreflang, expectedMenu.region.hreflang);
  assert.equal(target.querySelector('span')?.textContent, expectedMenu.labels.regionName);
  assert.equal(target.querySelector('small')?.textContent, expectedMenu.labels.regionFallback);
  assert.equal(new URL(target.href).search + new URL(target.href).hash, '', 'Site navigation omits source query, fragment and work');
  assert.equal(languages.length, publishedLocalePaths.length);
  const logicalMenuPath = publicPageGraph.find(pathForMenu, region)?.path ?? '/tools/';
  for (const [index, link] of languages.entries()) {
    const url = new URL(link.getAttribute('href'), origin);
    assert.equal(url.origin, origin, 'Language navigation stays on the current origin');
    assert.equal(url.search + url.hash, '', 'Language navigation omits source query and fragment');
    assert(allHTMLFiles.includes(`${url.pathname.slice(1)}index.html`), 'Language choices link only to generated pages');
    assert.equal(url.pathname, localizedPath(logicalMenuPath, region, publishedLocalePaths[index].props.locale),
      'Each language link preserves the logical page, with the catalog destination on 404');
  }
  assert(controls.querySelector(`a[href="${github}"]`), 'GitHub remains available in desktop navigation');
  const account = controls.querySelector('[data-account-slot]');
  assert.equal(account?.getAttribute('role'), 'img');
  assert(account.getAttribute('aria-label') && !account.matches('a, button, [tabindex]'), 'Account stays a named, non-interactive placeholder');
  assert.equal(account.querySelector('svg')?.getAttribute('width'), '20');
  assert.equal(account.querySelector('svg')?.getAttribute('height'), '20');
  const informationKind = Object.keys(informationPages).find(kind => page === `${kind}/index.html`);
  if (informationKind) {
    assertStaticNavigation(dom);
    assert.equal(dom.querySelectorAll('[data-site-header]').length, 1);
    assert.equal(dom.querySelectorAll('h1').length, 1, `Unique information H1 in ${page}`);
    const information = getInformationContent(region, locale, informationKind);
    const [zh, en] = informationPages[informationKind];
    const [h1, title] = siteCopyFor(zh, en, [information.h1, information.title]);
    assert.equal(dom.querySelector('h1').textContent.trim(), h1);
    assert.equal(dom.title, title);
    assert.equal(dom.querySelector('meta[name="description"]')?.content, information.description);
    const article = dom.querySelector(`main#main-content article[data-information-page="${informationKind}"]`);
    assert(article, `Missing static information body in ${page}`);
    assert.deepEqual([...article.querySelector('header').children].map(child => child.tagName), ['H1'], 'Information header contains only its H1, without a subtitle');
    const sections = [...article.querySelectorAll(':scope > section')];
    assert.equal(sections.length, informationKind === 'about' ? 3 : 4, 'Preserve the existing information sections');
    assert(!/Image Converter|开发预览|尚无已发布工具|A toolbox in development|no published tools yet/i.test(article.textContent), 'No version-specific development status in information pages');
    if (informationKind !== 'about') {
      const contact = sections.at(-1).querySelector('a[href="mailto:contact@librecosta.com"]');
      assert.equal(contact?.textContent, siteCopyFor(
        informationKind === 'privacy' ? '隐私问题联系邮箱' : '私密联系邮箱',
        informationKind === 'privacy' ? 'Privacy contact email' : 'Private contact email',
        information.sections.at(-1).links.find(link => link.href === 'mailto:contact@librecosta.com').label,
      ));
      assert(sections.at(-1).textContent.includes('contact@librecosta.com'));
    }
    for (const section of sections)
      assert(section.querySelector('h2')?.textContent.trim() && section.querySelector('p')?.textContent.trim());
    assert.deepEqual(sections.map(section => section.querySelector('h2').textContent), information.sections.map(section => section.heading));
    assert.deepEqual([...article.querySelectorAll('section > p')].map(paragraph => paragraph.textContent),
      information.sections.flatMap(section => section.paragraphs));
    // Spanish and Portuguese use "todo" in ordinary prose.
    const todoMarker = locale === 'zh' || locale === 'en' ? /TODO/i : /\bTODO\b/;
    assert(!todoMarker.test(article.textContent) && !/Lorem ipsum|待完善|即将补充/i.test(article.textContent),
      `No placeholder information copy in ${locale}/${informationKind}`);
    if (locale === 'en') assert(!/[\u4e00-\u9fff]/u.test(englishPageCopy(dom)), 'Chinese copy in English information page');
    for (const link of article.querySelectorAll('a[href^="/"]')) {
      const target = link.getAttribute('href').slice(1) + 'index.html';
      assert(allHTMLFiles.includes(target), `Broken local information link: ${target}`);
    }
  }
  assert.equal(
    dom.documentElement.dataset.colorTheme,
    defaultTheme.colorTheme,
    `Missing static color theme in ${page}`,
  );
  assert.equal(
    dom.documentElement.dataset.appearance,
    'dark',
    `Missing static appearance in ${page}`,
  );
  assert(
    dom.documentElement.className,
    `Missing root theme classes in ${page}`,
  );
  assert(stylesheets.length > 0, `Missing extracted CSS in ${page}`);
  const linkedCSS = [];
  for (const link of stylesheets) {
    const path = link.getAttribute('href');
    assert(
      path?.startsWith('/_astro/'),
      'CSS must use portable static asset paths',
    );
    const css = await readFile(resolve(root, path.slice(1)), 'utf8');
    linkedCSS.push(css);
    assert(!/@import\b/.test(css), `Unbundled CSS import in ${path}`);
    for (const [, , asset] of css.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/g)) {
      // Vite embeds a few tiny Unicode subsets in the locally served CSS.
      if (asset.startsWith('data:font/woff2;base64,')) {
        const bytes = Buffer.from(
          asset.slice('data:font/woff2;base64,'.length),
          'base64',
        );
        assert.equal(
          bytes.toString('ascii', 0, 4),
          'wOF2',
          'Invalid embedded WOFF2',
        );
        inlineFonts.add(asset);
        continue;
      }
      const url = new URL(asset, `https://static.invalid${path}`);
      assert(
        url.origin === 'https://static.invalid' &&
          (url.pathname.startsWith('/_astro/') || (url.pathname === symbol && !url.search && !url.hash)),
        `Non-local CSS asset: ${asset.slice(0, 100)}`,
      );
      const bytes = await readFile(resolve(root, url.pathname.slice(1)));
      assert(bytes.length > 0, `Empty CSS asset: ${asset}`);
      if (url.pathname.endsWith('.woff2')) {
        assert.equal(
          bytes.toString('ascii', 0, 4),
          'wOF2',
          `Invalid WOFF2: ${asset}`,
        );
        fontAssets.add(url.pathname);
      }
    }
  }
  const css = linkedCSS.join('\n');
  assert(css.includes(symbol), `Missing extracted brand mask in ${page}`);
  assert(!appearanceScript.hasAttribute('data-dark') && !appearanceScript.hasAttribute('data-light'),
    'Native appearance does not ship legacy theme classes');
  assert(
    /color-scheme:\s*var\(--/.test(css),
    `Appearance must control native color-scheme in ${page}`,
  );
  // Minification may replace the first two entries of the order statement with
  // their actual blocks. Validate the browser's first-declaration order instead
  // of requiring one unminified spelling of that equivalent cascade.
  const layerOrder = [...new Set([...css.matchAll(/@layer\s+([^{};]+)[{;]/g)]
    .flatMap(([, names]) => names.split(',').map(name => name.trim())))];
  assert.deepEqual(layerOrder, ['reset', 'base', 't4f-controls', 't4f-ui', 't4f-tools'],
    'Linked CSS must establish the native cascade before tool styles');
  assert(
    /--t4f-page\s*:/.test(css) && /--t4f-action\s*:/.test(css) &&
      /--t4f-radius-sm\s*:/.test(css) && /var\(--t4f-text-primary\)/.test(css) &&
      /html\[data-appearance\s*=\s*["']?light["']?\]/.test(css),
    `Missing native SCSS shell tokens or runtime Light theme in ${page}`,
  );
  assert(!/@layer priority|virtual:stylex|stylex-dev-css|@stylexjs/.test(css), 'No retired styling runtime in CSS');
  const darkTheme = /:root\s*\{([^}]+)\}/.exec(css)?.[1];
  const lightTheme = /html\[data-appearance=["']?light["']?\]\s*\{([^}]+)\}/.exec(css)?.[1];
  assert(darkTheme && lightTheme, 'Missing native theme appearance');
  assert(/--t4f-palette-accent-600:\s*#775cb0(?:;|$)/i.test(darkTheme), 'Default Lavender action swatch');
  assert(/--t4f-action:\s*var\(--t4f-palette-accent-600\)/.test(darkTheme) && !/--t4f-action\s*:/.test(lightTheme),
    'Both appearances share the Lavender action fill');
  assert(/--t4f-on-action:\s*#f5f0fc(?:;|$)/i.test(darkTheme) && /--t4f-on-action:\s*#faf8ff(?:;|$)/i.test(lightTheme),
    'Each appearance retains its readable action text');
  if (dom.querySelector('[data-tool-runtime]')) {
    assert(css.includes('@layer t4f-controls') && css.includes('@layer t4f-ui'),
      `React shell and UI CSS must be linked before hydration in ${page}`);
    // A native shell must not wait for a lazy tool to inject its base styles.
    for (const element of dom.querySelectorAll('[data-tool-page-entry], [data-tool-page-entry] nav'))
      for (const className of element.classList)
        assert(css.includes(`.${className}`), `Missing SSR navigation class ${className} in ${page}`);
  }
  for (const family of ['DM Sans Variable', 'Noto Sans SC Variable'])
    assert(css.includes(family), `Missing self-hosted font: ${family}`);
  const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(
    (match) => match[1],
  );
  assert(faces.length > 0, 'Missing bundled font faces');
  const paletteCardFont = faces.filter(face => /font-family:\s*["']?IBM Plex Mono["']?(?:;|$)/.test(face));
  assert.equal(paletteCardFont.length, toolId === 'fursona-color-advisor' ? 1 : 0,
    'The palette card font belongs only to Fursona Color Advisor pages');
  for (const face of faces) {
    if (/src:\s*local\(/.test(face)) {
      assert(/font-family:\s*["']?T4F (?:DM Sans|DM Mixed|Noto SC) Fallback/.test(face) &&
        /size-adjust:/.test(face) && /ascent-override:/.test(face) && /descent-override:/.test(face) &&
        /line-gap-override:\s*0%/.test(face) && /unicode-range:/i.test(face) && !/url\(/.test(face),
        'Metric fallbacks must stay local, bounded to their scripts and download-free');
      continue;
    }
    assert(
      /font-style:\s*normal/.test(face) && /font-display:\s*swap/.test(face),
      'Only normal swap fonts are expected',
    );
    if (face === paletteCardFont[0]) {
      assert(/font-weight:\s*600(?:;|$)/.test(face) &&
        /\/_astro\/ibm-plex-mono-latin-600-normal\.[\w-]+\.woff2\b/.test(face),
        'Palette card HEX labels use the local Latin semibold face');
      continue;
    }
    assert(
      /font-weight:\s*100 (900|1000)/.test(face) &&
        /unicode-range:/i.test(face),
      'Variable weight and Unicode subsets must be preserved',
    );
  }
  const fontPreloads = [...dom.querySelectorAll('link[rel="preload"][as="font"]')];
  assert.equal(fontPreloads.length, 1, 'Only the shared Latin variable face is critical; never preload all Chinese subsets');
  const fontPreload = fontPreloads[0], fontURL = fontPreload.getAttribute('href');
  assert.equal(fontPreload.getAttribute('crossorigin'), 'anonymous');
  assert.equal(fontPreload.getAttribute('type'), 'font/woff2');
  assert(fontURL?.startsWith('/_astro/dm-sans-latin-wght-normal.') && fontAssets.has(fontURL),
    'Font preload must reuse the real CSS face URL without a second font copy');
}
assert(fontAssets.size > 0, 'Missing self-hosted WOFF2 assets');
for (const font of ['dm-sans', 'noto-sans-sc']) {
  assert.equal(
    (
      await readFile(resolve(root, 'licenses', `${font}-OFL.txt`), 'utf8')
    ).replaceAll('\r\n', '\n'),
    (
      await readFile(
        resolve('node_modules/@fontsource-variable', font, 'LICENSE'),
        'utf8',
      )
    ).replaceAll('\r\n', '\n'),
    `Font license must accompany the static assets: ${font}`,
  );
}
for (const [filename, dependency] of [
  ['base-ui-MIT.txt', '@base-ui/react'],
  ['phosphor-icons-MIT.txt', '@phosphor-icons/react'],
]) {
  const delivered = await readFile(resolve(root, 'licenses', filename), 'utf8');
  const installed = await readFile(resolve('node_modules', dependency, 'LICENSE'), 'utf8');
  assert.equal(delivered.replaceAll('\r\n', '\n'), installed.replaceAll('\r\n', '\n'),
    'Complete MIT license must accompany the static build: ' + dependency);
}
for (const file of files.filter((file) => file.endsWith('.js'))) {
  const js = await readFile(resolve(root, file), 'utf8');
  if (!published.some(tool => tool.id === 'qr-code-generator'))
    assert(!/data-qr-studio|data-qr-file-state|data-qr-preview-state|data-qr-license|data-qr-decoder-license|data-qr-picker-license|data-qr-finder|data-qr-artwork|data-qr-body|data-qr-gradient|data-qr-parameters|data-qr-patterns|data-qr-expanded/.test(js), 'Draft QR tool code leaked: ' + file);
  if (!published.some(tool => tool.id === 'markdown-editor'))
    assert(!/data-markdown-workspace|KaTeX parse error|md-image-placeholder/.test(js), 'Draft Markdown tool code leaked: ' + file);
  if (!published.some(tool => tool.id === 'code-image-generator'))
    assert(!/data-code-image-studio|Preparing artwork…|T4F JetBrains Mono/.test(js), 'Draft code image runtime leaked: ' + file);
  if (!published.some(tool => tool.id === 'csv-json-converter'))
    assert(!js.includes('data-csv-json-converter') && !tabularWorkerMessages.test(js),
      'Draft CSV / JSON conversion code leaked: ' + file);
  if (!published.some(tool => tool.id === 'svg-converter'))
    assert(!/data-svg-converter-studio|imagedataToTracedata|Cyclic or excessively nested SVG references/.test(js),
      'Draft SVG Converter code leaked: ' + file);
  if (!published.some(tool => tool.id === 'regex-tester'))
    assert(!/data-regex-workbench|data-regex-railroad|t4f-regex/.test(js),
      'Draft Regex Tester code leaked: ' + file);
  if (!published.some(tool => tool.id === 'uuid-generator'))
    assert(!/data-uuid-workbench|data-uuid-structure|Random bytes length must be >= 16/.test(js),
      'Draft UUID Generator code leaked: ' + file);
  assert(!/@stylexjs|virtual:stylex|stylex-dev-css/.test(js), `Retired styling runtime leaked: ${file}`);
  for (const id of ['image-compressor', 'comic-page-organizer', 'image-watermark', 'exif-metadata'])
    if (!files.includes(`tools/${id}/index.html`)) assert(!js.includes(`data-${id}`), `Draft ${id} implementation leaked: ${file}`);
  if (!files.includes('tools/palette-extractor/index.html'))
    assert(!/data-palette-extractor|data-palette-sampler/.test(js), `Draft palette implementation leaked: ${file}`);
  if (!files.includes('tools/image-resize-crop/index.html'))
    assert(!/data-image-resize-crop|t4f-crop-marching-ants|Discard the current edit/.test(js), `Draft resize/crop implementation leaked: ${file}`);
  assert(!toolLongCopy.some(text => js.includes(plain(text))), `Long Astro tool guide leaked into JS: ${file}`);
  assert(
    !js.includes('ownership diagnostics'),
    `DEV diagnostics leaked: ${file}`,
  );
  if (!files.includes('tools/image-converter/index.html'))
    assert(
      !/data-image-converter|Checking the new image|正在检查新图片/.test(js),
      `Draft converter implementation leaked: ${file}`,
    );
  assert(
    !js.includes('STATIC_GUIDE_ONLY_'),
    'Astro-only long content leaked into client JS',
  );
  if (!fixtureMode)
    assert(
      !/data-fixture-counter|publicationFixtures|addCatalogFixture|catalog-fixture-|image\/x-tool4furry-unsupported/.test(
        js,
      ),
      `Test implementation leaked: ${file}`,
    );
  assert(
    !/data-ui-lab|data-gallery-(?:tokens|catalog|native)|data-files-lab|data-hero-stage|simulateText|advanceTasks|canvasAction|DEV ONLY/.test(
      js,
    ),
    `Demo implementation leaked: ${file}`,
  );
  assert(
    toolPages.length > 0 || !js.includes('data-workbench'),
    `Unused workbench leaked without published tools: ${file}`,
  );
}
// Styles remain static assets owned by the same lazy tool graph. In particular,
// extracting native modules must not pull private Draft/Lab CSS into production.
const cssFiles = files.filter(file => file.endsWith('.css'));
const outputCSS = await Promise.all(cssFiles.map(file => readFile(resolve(root, file), 'utf8')));
for (const [index, css] of outputCSS.entries()) {
  assert(!/\[data-color-theme\s*=|--accent-dark-(?:text|action-hover|selected)\s*:/.test(css),
    `DEV accent palette styles leaked: ${cssFiles[index]}`);
}
if (!published.some(tool => tool.id === 'uuid-generator')) {
  assert(!files.some(file => /(?:^|\/)(?:UuidGenerator|uuid\.NOTICE|time-v7)[.-]/.test(file)),
    'Draft UUID Generator entry, v7 generator or notice leaked');
  assert(!outputCSS.some(source => source.includes('--uuid-accent-soft')), 'Draft UUID Generator stylesheet leaked');
}
if (!published.some(tool => tool.id === 'regex-tester')) {
  assert(!files.some(file => /(?:^|\/)(?:RegexTester|regex\.worker|regexpp\.NOTICE)[.-]/.test(file)),
    'Draft Regex Tester entries, Worker and notices stay private');
  assert(!outputCSS.some(source => source.includes('.rx-capture-token')), 'Draft Regex Tester styles stay private');
}
if (!published.some(tool => tool.id === 'svg-converter')) {
  assert(!files.some(file => /(?:^|\/)(?:SvgConverter|BitmapStudio|vectorize\.worker|svg-converter\.NOTICE)[.-]/.test(file)),
    'Draft SVG Converter entries, Worker and notices stay private');
  assert(!outputCSS.some(source => /\._?compareHandle[_-]/.test(source)), 'Draft SVG comparison styling stays private');
}
if (!published.some(tool => tool.id === 'code-image-generator')) {
  assert(!files.some(file => /(?:^|\/)(?:CodeImageGenerator|highlight\.worker|code-image\.NOTICE|code-preset-|(?:jetbrains-mono|fira-code)-latin)[^/]*\.(?:js|css|woff2|png|webp|txt)$/.test(file)),
    'Draft code image entry, syntax worker, artwork, licenses and fonts stay private');
  const fursonaPublished = published.some(tool => tool.id === 'fursona-color-advisor');
  const plexAssets = files.filter(file => /(?:^|\/)ibm-plex-mono-latin-/.test(file));
  assert(plexAssets.every(file => fursonaPublished &&
    /^_astro\/ibm-plex-mono-latin-600-normal\.[\w-]+\.woff2?$/.test(file)),
    'Only the shared font variant with a published palette card consumer may remain');
  assert(!outputCSS.some(source => /\._?presetArt[_-]/.test(source)), 'Draft code image studio styling stays private');
}
if (!published.some(tool => tool.id === 'markdown-editor')) {
  assert(!files.some(file => /(?:^|\/)(?:MarkdownEditor|math-preview|katex[.-]|KaTeX_|dependencies\.NOTICE)/i.test(file)),
    'Markdown Draft entries, KaTeX fonts and private notices stay outside the output');
  assert(!outputCSS.some(source => /data-markdown-article|katex-html|font-family:\s*KaTeX_/i.test(source)),
    'Markdown Draft typography and KaTeX styles stay outside the output');
}
for (const css of outputCSS)
  assert(!/@layer priority|virtual:stylex|stylex-dev-css|@stylexjs/.test(css), 'All CSS uses the native styling pipeline');
const combinedCSS = outputCSS.join('\n');
if (!published.some(tool => tool.id === 'csv-json-converter')) {
  assert(!files.some(file => /(?:CsvJsonConverter|tabular-conversion\.worker|papaparse|tabular\.)/i.test(file)),
    'Draft CSV / JSON entry, worker, style and notice stay private');
  assert(!/\._?tabularPreview[_-]/.test(combinedCSS), 'Draft CSV / JSON preview CSS stays private');
}
if (!published.some(tool => tool.id === 'qr-code-generator')) {
  assert(!files.some(file => /(?:QrStudio|QrArtworkControls|QrBodyControls|QrColorPicker|QrContentEditor|QrFinderControls|QrImageControls|qr-(?:color-picker|content-editor|image-controls|finder-controls|parameters|workspace)|qr-scan\.worker|jsqr(?:\.NOTICE)?)[.-]/i.test(file)),
    'Draft QR entry, scan worker, style and notices stay private');
  assert(!/\._?qrStudioPreview[_-]/.test(combinedCSS), 'Draft QR preview CSS stays private');
}
{
  const available = published.some(tool => tool.id === 'images-to-pdf');
  assert.equal(/\._?imagesPdfGallery[_-]/.test(combinedCSS), available,
    'Images to PDF gallery CSS follows its own publication status');
  const scripts = await Promise.all(files.filter(file => /\.(?:m?js)$/.test(file)).map(file => readFile(resolve(root, file), 'utf8')));
  assert.equal(scripts.some(js => js.includes('data-images-pdf-actions')), available,
    'Images to PDF implementation stays in its own lazy publication graph');
  const zipAvailable = published.some(tool => tool.id === 'zip-manager');
  assert.equal(/\._?zipFileBrowser[_-]/.test(combinedCSS), zipAvailable,
    'ZIP Manager local CSS follows its Draft/Published qualification');
  assert.equal(scripts.some(js => js.includes('data-zip-manager')), zipAvailable,
    'ZIP Manager mode/tree implementation stays in its own lazy publication graph');
  const renamerAvailable = published.some(tool => tool.id === 'batch-file-renamer');
  assert.equal(/\._?renamePreview[_-]/.test(combinedCSS), renamerAvailable,
    'Batch File Renamer preview CSS follows its own publication status');
  assert.equal(scripts.some(js => js.includes('data-batch-renamer')), renamerAvailable,
    'Sharing the Form recipe does not pull the Draft renamer into Published tools');
  if (zipAvailable || renamerAvailable) {
    const notice = await readFile('src/tools/general/fflate.NOTICE.txt');
    assert(notice.toString('utf8').replace(/\r\n/g, '\n').includes((await readFile('node_modules/fflate/LICENSE', 'utf8')).replace(/\r\n/g, '\n').trim()),
      'The shared fflate notice includes the complete installed MIT license');
    const emitted = files.filter(file => file.includes('fflate.NOTICE'));
    const delivered = scripts.some(js => js.includes(notice.toString('base64'))) ||
      (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice));
    assert(delivered, 'Published ZIP consumers distribute the complete shared fflate MIT notice');
    if (zipAvailable) assert(scripts.some(js => js.includes('data-zip-manager') && js.includes('data-zip-license')), 'ZIP Manager retains its own license reference');
    if (renamerAvailable) assert(scripts.some(js => js.includes('data-batch-renamer') && js.includes('data-zip-license')), 'Batch File Renamer retains its own license reference');
  }
  if (available) {
    const notice = await readFile('src/tools/comic-page-organizer/pdf-lib.NOTICE.txt');
    const emitted = files.filter(file => file.includes('pdf-lib.NOTICE'));
    const delivered = scripts.some(js => js.includes(notice.toString('base64'))) ||
      (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice));
    assert(delivered, 'Published Images to PDF distributes the complete shared pdf-lib MIT license');
  }
}
if (!published.some(tool => tool.id === 'pdf-split')) {
  assert(!files.some(file => /pdf\.worker|pdfjs\.NOTICE|\.bcmap$|(?:jbig2|openjpeg|qcms_bg|quickjs-eval).*\.wasm$|(?:Foxit\w*|LiberationSans-[\w]+)[.-]/.test(file)),
    'Draft PDF Split must not emit PDF.js worker, CMaps, fonts, codecs or notices');
  assert(!/\._?pageScroll[_-]/.test(combinedCSS), 'Draft PDF Split preview CSS stays private');
  for (const file of files.filter(file => /\.(?:m?js)$/.test(file)))
    assert(!/pdfjsVersion|pdfjsWorker|data-pdf-split-actions/.test(await readFile(resolve(root, file), 'utf8')),
      `Draft PDF.js implementation leaked: ${file}`);
} else {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-pdf-split-actions') && js.includes('data-page-number')),
    'Published PDF Split includes its real selection, preview and export UI');
  const resources = ['build/pdf.worker.min.mjs'];
  for (const [directory, pattern] of [['cmaps', /\.bcmap$/], ['standard_fonts', /\.(?:pfb|ttf)$/], ['wasm', /\.wasm$/]])
    resources.push(...(await readdir(`node_modules/pdfjs-dist/${directory}`)).filter(name => pattern.test(name)).map(name => `${directory}/${name}`));
  for (const source of resources) {
    const name = source.split('/').at(-1), extension = extname(name), stem = name.slice(0, -extension.length);
    const emitted = files.filter(file => {
      const output = file.split('/').at(-1);
      return (output.startsWith(stem + '-') || output.startsWith(stem + '.')) && output.endsWith(extension) && output !== name;
    });
    assert.equal(emitted.length, 1, `One local, hashed PDF.js resource: ${source}`);
    assert((await readFile(resolve(root, emitted[0]))).equals(await readFile(`node_modules/pdfjs-dist/${source}`)),
      `PDF.js resource retains its original bytes: ${source}`);
    assert(scripts.some(js => js.includes(emitted[0].split('/').at(-1))), `PDF.js lazy graph references ${source}`);
  }
  for (const source of ['src/tools/pdf-split/pdfjs.NOTICE.txt', 'src/tools/comic-page-organizer/pdf-lib.NOTICE.txt', 'src/tools/general/fflate.NOTICE.txt']) {
    const notice = await readFile(source), stem = source.split('/').at(-1).replace('.txt', '');
    const emitted = files.filter(file => file.includes(stem));
    const delivered = scripts.some(js => js.includes(notice.toString('base64'))) ||
      (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice));
    assert(delivered, `Published PDF Split distributes the complete license: ${source}`);
  }
}
for (const [id, marker] of [
  ['image-converter', 'qualityScale'], ['image-resize-crop', 'focusedWorkspace'],
  ['palette-extractor', 'composerFields'], ['image-compressor', 'stepperButton'],
  ['comic-page-organizer', 'exportTuning'], ['image-watermark', 'colorField'],
  ['exif-metadata', 'tableRow'], ['pdf-merge', 'handle'], ['pdf-split', 'pageScroll'], ['file-hash', 'hashRow'],
]) {
  // CSS Modules retain the local name followed by the build's content hash.
  if (published.some(tool => tool.id === id))
    assert(new RegExp('\\.' + '_?' + marker + '[_-]').test(combinedCSS), `Published ${id} delivers its local CSS`);
}
if (!published.some(tool => tool.id === 'file-hash')) {
  assert(!files.some(file => /hash\.worker|hash-wasm\.NOTICE|FileHash/.test(file)), 'Draft File Hash worker, implementation and notice stay private');
  const hashNotice = (await readFile('src/tools/file-hash/hash-wasm.NOTICE.txt')).toString('base64');
  for (const file of files.filter(file => /\.(?:js|css)$/.test(file))) {
    const text = await readFile(resolve(root, file), 'utf8');
    assert(!/data-file-hash|t4f-file-hash|createMD5|createSHA512|hash-wasm \(/.test(text) && !text.includes(hashNotice), `Draft hashing runtime leaked: ${file}`);
  }
  assert(!/\._?hashRow[_-]/.test(combinedCSS), 'Draft File Hash CSS stays private');
} else {
  const entries = files.filter(file => /(?:^|\/)FileHash[.-][\w-]+\.js$/.test(file));
  const workers = files.filter(file => /(?:^|\/)hash\.worker[.-][\w-]+\.js$/.test(file));
  assert.equal(entries.length, 1, 'Published File Hash retains a separate lazy entry');
  assert.equal(workers.length, 1, 'Published File Hash distributes one local worker');
  const entry = await readFile(resolve(root, entries[0]), 'utf8');
  const worker = await readFile(resolve(root, workers[0]), 'utf8');
  const otherScripts = await Promise.all(files.filter(file => file.endsWith('.js') && file !== workers[0])
    .map(async file => ({ file, text: await readFile(resolve(root, file), 'utf8') })));
  assert(entry.includes('data-file-hash') && entry.includes('data-hash-license'), 'File Hash keeps its implementation and license reference');
  assert.deepEqual(otherScripts.filter(({ text }) => text.includes(workers[0].split('/').at(-1))).map(({ file }) => file), entries,
    'Only the lazy tool owns its local worker URL');
  assert(worker.includes('WebAssembly'), 'Hash worker contains the local WASM loader');
  const installed = await readFile('node_modules/hash-wasm/dist/index.esm.js', 'utf8');
  const wasm = [...installed.matchAll(/"(md5|sha1|sha256|sha512|crc32)";\s*var data[\w$]* = "([A-Za-z0-9+/=]+)"/g)];
  assert.equal(wasm.length, 5, 'Audit all five installed hash-wasm binaries');
  for (const [, algorithm, data] of wasm) {
    assert(WebAssembly.validate(Buffer.from(data, 'base64')), `Valid ${algorithm} WASM module`);
    assert(worker.includes(data), `${algorithm} binary is embedded intact in the local worker`);
    for (const { file, text } of otherScripts)
      assert(!text.includes(data), `Hash WASM stays out of the main thread: ${file}`);
  }
  const notice = await readFile('src/tools/file-hash/hash-wasm.NOTICE.txt');
  const license = (await readFile('node_modules/hash-wasm/LICENSE', 'utf8')).replace(/\r\n/g, '\n');
  assert(notice.toString('utf8').replace(/\r\n/g, '\n').includes(license), 'Hash notice preserves the complete installed MIT license');
  const notices = files.filter(file => file.includes('hash-wasm.NOTICE'));
  assert(entry.includes(notice.toString('base64')) || (await Promise.all(notices.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice)),
    'Published File Hash delivers its complete MIT and upstream notices');
}
{
  const editorTools = [
    ['text-cleaner', 'TextCleaner'],
    ['text-diff', 'TextDiff'],
    ['subtitle-tools', 'SubtitleTools'],
    ['json-formatter', 'JsonFormatter'],
    ['url-base64', 'UrlBase64'],
    ['csv-json-converter', 'CsvJsonConverter'],
    ['code-image-generator', 'CodeImageGenerator'],
    ['svg-converter', 'SvgConverter'],
    ['regex-tester', 'RegexTester'],
  ].filter(([id]) => published.some(tool => tool.id === id));
  const scripts = new Map(await Promise.all(files.filter(file => file.endsWith('.js'))
    .map(async file => [file, await readFile(resolve(root, file), 'utf8')])));
  const findAsset = (stem, extension) => files.filter(file => {
    if (extension === '.css' && stylesByPath.get('/' + file) === stem) return true;
    const name = file.split('/').at(-1);
    return name.startsWith(stem + '.') && name.endsWith(extension);
  });
  const basenameOf = file => file.split('/').at(-1);
  function importsOf(file, dynamic) {
    const name = basenameOf(file);
    return [...scripts].filter(([owner, text]) => {
      if (owner === file || !text.includes(name)) return false;
      const ast = ts.createSourceFile(owner, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
      let found = false;
      const matches = node => node && ts.isStringLiteralLike(node) && node.text.endsWith('/' + name);
      function visit(node) {
        if (dynamic && ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword &&
          matches(node.arguments[0])) found = true;
        if (!dynamic && (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
          matches(node.moduleSpecifier)) found = true;
        if (!found) ts.forEachChild(node, visit);
      }
      visit(ast);
      return found;
    }).map(([owner]) => owner);
  }

  // Follow shared chunks until each chain reaches its tool entry. An
  // unexpected leaf, including an eager site entry, remains a test failure.
  function assertStaticToolConsumers(owner, entries, label) {
    const visited = new Set();
    const leaves = new Set();
    function visit(file) {
      if (visited.has(file)) return;
      visited.add(file);
      const importers = entries.includes(file) ? [] : importsOf(file, false);
      if (importers.length) importers.forEach(visit);
      else leaves.add(file);
    }
    visit(owner);
    assert.deepEqual([...leaves].sort(), [...entries].sort(), label);
  }

  // Rolldown can retain a re-export chunk when a dependency has both static
  // and dynamic importers. Verify the chunk still points to one implementation.
  function lazyDependency(stem, implementationMarker) {
    const chunks = findAsset(stem, '.js');
    const [implementation, ...duplicates] = chunks.filter(file => scripts.get(file).includes(implementationMarker));
    assert(implementation && !duplicates.length && chunks.length <= 2, 'One implementation for ' + stem);
    const reexport = chunks.find(file => file !== implementation);
    if (reexport) {
      const { statements } = ts.createSourceFile(reexport, scripts.get(reexport), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
      assert(statements.length === 1 && ts.isExportDeclaration(statements[0]) &&
        statements[0].moduleSpecifier?.text === './' + basenameOf(implementation), 'Pure re-export for ' + stem);
      assert.deepEqual(importsOf(implementation, true), []);
      assert.deepEqual(importsOf(reexport, false), []);
    }
    return { implementation, reexport, lazy: reexport ?? implementation };
  }

  const markdownEntry = findAsset('MarkdownEditor', '.js')[0];
  const runtimeMarkers = /data-text-editor|data-editor-license/;
  const notice = await readFile('src/ui/text-editor/codemirror.NOTICE.txt');
  const notices = findAsset('codemirror.NOTICE', '.txt');
  const runtimeOwners = [...scripts].filter(([, text]) => runtimeMarkers.test(text)).map(([file]) => file);
  const workbenchOwners = [...scripts].filter(([, text]) => text.includes('data-text-workbench')).map(([file]) => file);
  const entries = new Map();
  const bitmapStudio = findAsset('BitmapStudio', '.js')[0];
  for (const [id, stem] of editorTools) {
    const [entry, ...extraEntries] = findAsset(stem, '.js');
    assert(entry && !extraEntries.length, 'One lazy tool entry: ' + id);
    entries.set(id, entry);
    const marker = { 'json-formatter': 'data-json-language-license', 'code-image-generator': 'data-code-image-studio',
      'svg-converter': 'data-svg-converter-studio', 'regex-tester': 'data-regex-workbench' }[id] ?? 'data-' + id;
    assert(scripts.get(entry).includes(marker), 'Real editor tool implementation: ' + id);
    const [loader, ...extraLoaders] = importsOf(entry, true);
    assert(loader && loader.includes('ToolRuntime') && !extraLoaders.length, 'Only ToolRuntime dynamically imports ' + id);
    // Rolldown currently places shared Base UI radio primitives in the tool
    // chunk. Its lazy picker can read them after the workspace is loaded.
    const lazyChild = { 'code-image-generator': findAsset('CreativeAssetPicker', '.js')[0], 'svg-converter': bitmapStudio }[id];
    const staticImporters = importsOf(entry, false).filter(file => file !== lazyChild);
    assert.deepEqual(staticImporters, [], 'No eager static import of ' + id);
    const styles = findAsset(stem, '.css');
    const payloads = new Set(styles.map(file => outputCSS[cssFiles.indexOf(file)]));
    assert.equal(payloads.size, 1, 'One stylesheet payload owned by ' + id);
    assert(styles.some(file => scripts.get(loader).includes(file)), 'ToolRuntime references the tool stylesheet: ' + id);
    assert([...payloads][0].includes('@layer t4f-tools'), 'Tool SCSS keeps its layer: ' + id);
  }
  const subtitleEntry = entries.get('subtitle-tools');
  const subtitleMarkers = /data-subtitle-tools|data-subtitle-cue|The adjusted start time is negative/;
  assert.deepEqual([...scripts].filter(([, text]) => subtitleMarkers.test(text)).map(([file]) => file),
    subtitleEntry ? [subtitleEntry] : [], 'Subtitle workspace and parser follow the Subtitle Tools lazy entry');
  const subtitleStyles = cssFiles.filter((_, index) => /\._?cueSection[_-]/.test(outputCSS[index]));
  assert.deepEqual(subtitleStyles, subtitleEntry ? findAsset('SubtitleTools', '.css') : [],
    'Private Subtitle Tools cue list styling follows its entry');
  for (const [id, stem] of [['json-formatter', 'JsonFormatter'], ['markdown-editor', 'MarkdownEditor']])
    if (!published.some(tool => tool.id === id))
      assert(!findAsset(stem, '.js').length && !findAsset(stem, '.css').length, 'Draft editor has no private entry: ' + id);
  const jsonEntry = entries.get('json-formatter');
  const jsonWorkers = files.filter(file => /(?:^|\/)json\.worker[.-][\w-]+\.js$/.test(file));
  const jsOwners = matches => [...scripts].filter(([, source]) => matches(source)).map(([file]) => file);
  const badgeAvailable = published.some(tool => tool.id === 'fursona-badge-workshop');
  const [badgeEntry, ...duplicateBadges] = findAsset('FursonaBadgeWorkshop', '.js');
  const badgeStyles = findAsset('FursonaBadgeWorkshop', '.css');
  const [badgeCutout, ...duplicateBadgeCutouts] = findAsset('badge-cutout', '.js');
  const [badgeExport, ...duplicateBadgeExports] = findAsset('badge-export', '.js');
  const badgeNotices = findAsset('three.NOTICE', '.txt');
  assert(!duplicateBadges.length && !duplicateBadgeCutouts.length && !duplicateBadgeExports.length);
  assert.equal(Boolean(badgeEntry), badgeAvailable, 'Badge Workshop implementation follows publication');
  assert.equal(Boolean(badgeCutout), badgeAvailable, 'Badge background removal follows publication');
  assert.equal(Boolean(badgeExport), badgeAvailable, 'Badge export follows publication');
  assert.equal(badgeNotices.length, Number(badgeAvailable), 'Three.js notice follows Badge Workshop publication');
  assert.deepEqual(jsOwners(source => source.includes('data-three-license')), badgeEntry ? [badgeEntry] : []);
  assert.deepEqual(jsOwners(source => source.includes('THREE.WebGLRenderer')), badgeEntry ? [badgeEntry] : [],
    'Only Badge Workshop ships the Three.js renderer');
  if (badgeEntry) {
    const [loader, ...otherLoaders] = importsOf(badgeEntry, true);
    assert(loader?.includes('ToolRuntime') && !otherLoaders.length, 'Only ToolRuntime loads Badge Workshop');
    assert.deepEqual(importsOf(badgeExport, true), [badgeEntry], 'The badge editor loads the export renderer on demand');
    assert.deepEqual(importsOf(badgeExport, false), []);
    assert.deepEqual(importsOf(badgeEntry, false), [badgeExport], 'Only the lazy exporter imports badge rendering helpers');
    assert(badgeStyles.length && badgeStyles.every(file => scripts.get(loader).includes(file)),
      'ToolRuntime loads Badge Workshop styles with its workspace');
    assert(badgeStyles.every(file => outputCSS[cssFiles.indexOf(file)].includes('@layer t4f-tools')));
    assert.deepEqual(importsOf(badgeCutout, true), [badgeEntry], 'The badge editor loads cutout on demand');
    assert.deepEqual(importsOf(badgeCutout, false), []);
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(badgeNotices[0]))), [badgeEntry]);
    const notice = await readFile('src/tools/fursona-badge-workshop/three.NOTICE.txt');
    assert((await readFile(resolve(root, badgeNotices[0]))).equals(notice), 'Three.js NOTICE ships intact');
  } else assert.deepEqual(badgeStyles, [], 'Draft Badge Workshop styles stay private');
  const removalEntry = findAsset('BackgroundRemover', '.js')[0];
  const stickerEntries = stickerTools.map(([id, stem, marker]) => {
    const [entry, ...duplicates] = findAsset(stem, '.js');
    assert(entry && !duplicates.length && scripts.get(entry).includes(marker), 'One real sticker workspace: ' + id);
    const [loader, ...otherLoaders] = importsOf(entry, true);
    assert(loader?.includes('ToolRuntime') && !otherLoaders.length, 'Only ToolRuntime loads ' + id);
    assert.deepEqual(importsOf(entry, false), [], 'No eager static import of ' + id);
    return entry;
  });
  for (const name of ['compose', 'animation']) {
    const workers = files.filter(file => file.startsWith('_astro/' + name + '.worker-') && file.endsWith('.js'));
    assert.equal(workers.length, Number(stickerEntries.length > 0), 'One shared sticker Worker: ' + name);
    if (workers.length) {
      const owners = jsOwners(source => source.includes('/' + workers[0]));
      assert.equal(owners.length, 1, 'One client chunk references the shared sticker Worker URL: ' + name);
      assertStaticToolConsumers(owners[0], stickerEntries, 'Only the sticker workspaces can start ' + name);
    }
  }
  const removalEntries = [removalEntry, ...stickerEntries, badgeCutout].filter(Boolean);
  if (removalEntries.length) {
    for (const name of ['inference', 'color']) {
      const workers = files.filter(file => new RegExp('/' + name + '\\.worker-[\\w-]+\\.js$').test(file));
      assert.equal(workers.length, 1, 'One background removal Worker: ' + name);
      const owners = jsOwners(source => source.includes(basenameOf(workers[0])));
      assert.equal(owners.length, 1, 'One chunk starts the shared Worker: ' + name);
      assertStaticToolConsumers(owners[0], name === 'inference' ? removalEntries : removalEntries.filter(entry => entry !== badgeCutout),
        'Only the published background removal tools can start the Worker: ' + name);
    }
  }
  const pickerEntries = [
    ['avatar-cropper', 'AvatarCropper'],
    ['background-remover', 'BackgroundRemover'],
    ['color-contrast', 'ColorContrast'],
    ['fursona-badge-workshop', 'FursonaBadgeWorkshop'],
    ['fursona-color-advisor', 'FursonaColorAdvisor'],
    ['image-watermark', 'ImageWatermark'],
    ['palette-extractor', 'PaletteExtractor'],
    ['qr-code-generator', 'QrStudio'],
    ['telegram-sticker-maker', 'TelegramStickerMaker'],
  ].filter(([id]) => published.some(tool => tool.id === id)).map(([id, stem]) => {
    const [entry, ...duplicates] = findAsset(stem, '.js');
    assert(entry && !duplicates.length, 'One color picker consumer entry: ' + id);
    return entry;
  });
  const pickerChunks = jsOwners(source => source.includes('data-palette-color-picker'));
  assert.equal(pickerChunks.length, Number(pickerEntries.length > 0), 'One picker implementation follows its published consumers');
  const [pickerChunk] = pickerChunks;
  if (pickerChunk)
    assert.deepEqual(importsOf(pickerChunk, false).sort(), pickerEntries.filter(entry => entry !== pickerChunk).sort(),
      'Only color picker consumers statically import its shared implementation');
  const qrPublished = published.some(tool => tool.id === 'qr-code-generator');
  const qrOwners = findAsset('QrStudio', '.js');
  const qrStyles = findAsset('QrStudio', '.css');
  const [qrEntry] = qrOwners;
  const qrWorkers = files.filter(file => /(?:^|\/)qr-scan\.worker[.-][\w-]+\.js$/.test(file));
  for (const assets of [qrOwners, qrStyles, qrWorkers])
    assert.equal(assets.length, Number(qrPublished), 'QR entry, stylesheet and scan Worker follow publication');
  for (const marker of ['data-qr-studio', 'data-qr-content-editor', 'data-qr-finder-parameters', 'BEGIN:VCARD', 'BEGIN:VCALENDAR']) {
    assert.deepEqual(jsOwners(source => source.includes(marker)), qrOwners,
      'QR-only editors stay in the QR Studio: ' + marker);
  }
  const qrEncoderConsumers = [qrEntry, badgeEntry].filter(Boolean);
  const qrEncoderOwners = jsOwners(source => source.includes('The amount of data is too big to be stored in a QR Code'));
  assert.equal(qrEncoderOwners.length, Number(qrEncoderConsumers.length > 0), 'One QR encoder follows its published consumers');
  if (qrEncoderOwners.length)
    assertStaticToolConsumers(qrEncoderOwners[0], qrEncoderConsumers, 'Only the QR workspaces import the encoder');
  assert.deepEqual(jsOwners(source => source.includes('invertFirst') && source.includes('onlyInvert')), qrWorkers,
    'Only the QR scan Worker ships the jsQR decoder');
  assert.deepEqual(cssFiles.filter((_, index) => outputCSS[index].includes('--qr-preview-bottom')),
    qrStyles, 'QR workspace styles stay in the lazy QR entry');
  if (qrEntry) {
    const [loader, ...otherLoaders] = importsOf(qrEntry, true);
    assert(loader?.includes('ToolRuntime') && !otherLoaders.length && scripts.get(loader).includes(qrStyles[0]),
      'Only ToolRuntime dynamically loads the QR workspace and styles');
    assert.deepEqual(importsOf(qrEntry, false), [], 'No static import of the QR workspace');
    assert(outputCSS[cssFiles.indexOf(qrStyles[0])].includes('@layer t4f-tools'), 'QR SCSS keeps its tool layer');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(qrWorkers[0]))), qrOwners,
      'Only the QR Studio references the local scan Worker');
  }
  for (const [path, installedLicense, consumers] of [
    ['qrcode.NOTICE.txt', 'node_modules/qrcode/license', qrEncoderConsumers],
    ['verification/jsqr.NOTICE.txt', 'node_modules/jsqr/LICENSE', qrOwners],
  ]) {
    const name = basenameOf(path).replace(/\.txt$/, '');
    const notice = await readFile('src/tools/qr-code-generator/' + path);
    const license = await readFile(installedLicense, 'utf8');
    assert(notice.toString('utf8').replace(/\r\n/g, '\n').includes(license.replace(/\r\n/g, '\n').trimEnd()),
      'The QR NOTICE includes the complete pinned license: ' + name);
    const [asset, ...otherAssets] = findAsset(name, '.txt');
    assert(!otherAssets.length);
    if (asset) assert(consumers.length && (await readFile(resolve(root, asset))).equals(notice),
      'The QR NOTICE ships intact: ' + name);
    const reference = asset ? basenameOf(asset) : notice.toString('base64');
    const owners = jsOwners(source => source.includes(reference));
    assert.equal(owners.length, Number(consumers.length > 0), 'One complete NOTICE follows its consumers: ' + name);
    if (owners.length) assertStaticToolConsumers(owners[0], consumers, 'Only QR consumers ship the relevant NOTICE: ' + name);
  }
  let uuidDelivery;
  if (published.some(tool => tool.id === 'uuid-generator')) {
    const [entry, ...extraEntries] = findAsset('UuidGenerator', '.js');
    assert(entry && !extraEntries.length, 'One UUID Generator entry');
    assert.deepEqual(jsOwners(source => source.includes('data-uuid-workbench')), [entry]);
    const [loader, ...extraLoaders] = importsOf(entry, true);
    assert(loader && loader.includes('ToolRuntime') && !extraLoaders.length, 'Only ToolRuntime dynamically imports UUID Generator');
    const [advanced, ...extraAdvanced] = jsOwners(source => source.includes('data-uuid-license-url'));
    const [inspect, ...extraInspect] = jsOwners(source => source.includes('data-uuid-structure'));
    const { implementation: v7, reexport: v7Reexport, lazy: lazyV7 } = lazyDependency('time-v7', 'Random bytes length must be >= 16');
    assert(advanced && inspect && !extraAdvanced.length && !extraInspect.length,
      'UUID advanced generation, inspection and v7 are distinct lazy chunks');
    const [sharedDelivery] = findAsset('delivery', '.js').filter(file => scripts.get(file).includes('MissingQuotes'));
    uuidDelivery = sharedDelivery ?? advanced;
    if (sharedDelivery) {
      assert.deepEqual(importsOf(sharedDelivery, false).sort(), [advanced, inspect].sort(),
        'Only Advanced and Inspect statically import shared UUID delivery');
      assert.deepEqual(importsOf(sharedDelivery, true), [], 'UUID delivery has no separate dynamic entry');
    }
    assert.deepEqual(importsOf(advanced, true), [entry]);
    assert.deepEqual(importsOf(inspect, true), [advanced]);
    assert.deepEqual(importsOf(lazyV7, true), [entry]);
    assert(importsOf(v7, false).includes(advanced), 'Quick and Advanced share the same v7 state');
    for (const file of v7Reexport ? [entry, advanced, inspect, v7, v7Reexport] : [entry, advanced, inspect, v7]) {
      const allowed = file === v7 && v7Reexport ? [advanced, inspect, v7Reexport] : [advanced, inspect];
      assert(importsOf(file, false).every(owner => allowed.includes(owner)),
        'UUID implementation is absent from public static imports: ' + file);
    }
    assert.deepEqual(jsOwners(source => source.includes('Random bytes length must be >= 16')).sort(), [advanced, v7].sort(),
      'Native Quick v4 does not load the uuid library');
    assert.deepEqual(cssFiles.filter((_, index) => outputCSS[index].includes('--uuid-accent-soft')),
      findAsset('UuidGenerator', '.css'), 'UUID styles follow the tool entry');
    const [notice, ...extraNotices] = findAsset('uuid.NOTICE', '.txt');
    assert(notice && !extraNotices.length, 'UUID Generator delivers one complete MIT notice');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(notice))), [advanced]);
    const noticeSource = await readFile('src/tools/uuid-generator/uuid.NOTICE.txt');
    const license = await readFile('node_modules/uuid/LICENSE.md', 'utf8');
    assert(noticeSource.toString('utf8').replace(/\r\n/g, '\n').includes(license.replace(/\r\n/g, '\n').trimEnd()),
      'UUID Generator NOTICE includes the full pinned MIT license');
    assert((await readFile(resolve(root, notice))).equals(noticeSource), 'UUID Generator distributes the complete NOTICE');
  }
  const regexEntry = entries.get('regex-tester');
  const regexWorkers = files.filter(file => /\/regex\.worker[.-][\w-]+\.js$/.test(file));
  const regexNotices = findAsset('regexpp.NOTICE', '.txt');
  assert.deepEqual(jsOwners(source => /data-regex-workbench|data-regex-railroad|regex-tester\.findConsecutiveDigitsInOrderText/.test(source)),
    regexEntry ? [regexEntry] : [], 'Regex workbench, diagram and built-in examples follow their lazy entry');
  assert.deepEqual(jsOwners(source => source.includes('Invalid set operation in character class')), regexWorkers,
    'Only the Regex Tester Worker contains the regexpp parser');
  assert.deepEqual(cssFiles.filter((_, index) => outputCSS[index].includes('.rx-capture-token')),
    regexEntry ? findAsset('RegexTester', '.css') : [], 'Regex workbench styles follow their entry');
  assert.equal(regexWorkers.length, regexEntry ? 1 : 0);
  assert.equal(regexNotices.length, regexEntry ? 1 : 0);
  if (regexEntry) {
    for (const asset of [...regexWorkers, ...regexNotices])
      assert.deepEqual(jsOwners(source => source.includes(basenameOf(asset))), [regexEntry],
        'Only the lazy Regex Tester references its Worker and NOTICE');
    const notice = await readFile('src/tools/regex-tester/regexpp.NOTICE.txt');
    const license = await readFile('node_modules/@eslint-community/regexpp/LICENSE', 'utf8');
    assert(notice.toString('utf8').replace(/\r\n/g, '\n').includes(license.replace(/\r\n/g, '\n').trimEnd()),
      'Regex Tester NOTICE includes the full pinned regexpp MIT license');
    assert((await readFile(resolve(root, regexNotices[0]))).equals(notice), 'Regex Tester distributes the complete NOTICE');
  }
  const linksNotice = (entry, asset) => jsOwners(source => source.includes(basenameOf(asset)))
    .some(file => file === entry || importsOf(file, false).includes(entry));
  const svgEntry = entries.get('svg-converter');
  const searchConsumers = [markdownEntry, svgEntry].filter(Boolean);
  for (const search of jsOwners(source => source.includes('cm-searchMatch-selected'))) {
    if (searchConsumers.includes(search)) continue;
    assert.deepEqual(importsOf(search, false).sort(), searchConsumers.sort(), 'Only Markdown and SVG load CodeMirror search');
    assert.deepEqual(importsOf(search, true), [], 'CodeMirror search has no independent lazy entry');
  }
  if (svgEntry) {
    const [traceClient, ...extraClients] = findAsset('trace-client', '.js');
    const [worker, ...extraWorkers] = files.filter(file => /\/vectorize\.worker[.-][\w-]+\.js$/.test(file));
    const [engine, ...extraEngines] = jsOwners(source => source.includes('imagedataToTracedata'));
    const [svgNotice, ...extraNotices] = findAsset('svg-converter.NOTICE', '.txt');
    assert(bitmapStudio && traceClient && worker && engine && svgNotice, 'SVG ships its bitmap workspace, Worker, tracing engine and NOTICE');
    assert(!extraClients.length && !extraWorkers.length && !extraEngines.length && !extraNotices.length);
    assert.deepEqual(importsOf(bitmapStudio, true), [svgEntry], 'The SVG tool lazily opens the bitmap workspace');
    assert.deepEqual(importsOf(bitmapStudio, false), [], 'No eager bitmap workspace import');
    assert.deepEqual(importsOf(traceClient, true), [bitmapStudio], 'The bitmap workspace starts tracing on demand');
    assert.deepEqual(importsOf(traceClient, false), [], 'No eager tracing client import');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(worker))).sort(), [traceClient, engine].sort(),
      'Only tracing launches the local worker and its engine shares its geometry code');
    assert.deepEqual(importsOf(engine, true), [worker], 'The tracing Worker dynamically loads ImageTracerJS');
    assert.deepEqual(importsOf(engine, false), [], 'No eager ImageTracerJS import');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(svgNotice))), [svgEntry]);
    assert((await readFile(resolve(root, svgNotice))).equals(await readFile('src/tools/svg-converter/svg-converter.NOTICE.txt')),
      'SVG delivers its complete NOTICE');
  }
  const codeImageEntry = entries.get('code-image-generator');
  const [pickerEntry, ...otherPickers] = findAsset('CreativeAssetPicker', '.js');
  const [pickerStyle, ...otherPickerStyles] = findAsset('CreativeAssetPicker', '.css');
  if (codeImageEntry) {
    const [worker, ...otherWorkers] = files.filter(file => /\/highlight\.worker-[\w-]+\.js$/.test(file));
    const [noticeAsset, ...otherNotices] = findAsset('code-image.NOTICE', '.txt');
    assert(worker && !otherWorkers.length && noticeAsset && !otherNotices.length, 'Code Image owns a local worker and notice');
    assert(pickerEntry, 'Code Image delivers the shared creative picker');
    assert(importsOf(pickerEntry, true).includes(codeImageEntry), 'Code Image loads the picker on demand');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(worker))), [codeImageEntry], 'Only Code Image starts its syntax Worker');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(noticeAsset))), [codeImageEntry], 'Only Code Image references its notice');
    assert((await readFile(resolve(root, noticeAsset))).equals(await readFile('src/tools/code-image-generator/code-image.NOTICE.txt')),
      'Code Image ships the complete NOTICE');
    assert(notices.length === 1 && linksNotice(codeImageEntry, notices[0]), 'Code Image links the shared CodeMirror notice');
  }
  if (pickerEntry) {
    assert(!otherPickers.length && pickerStyle && !otherPickerStyles.length, 'One shared picker and stylesheet');
    assert.deepEqual(importsOf(pickerEntry, true).sort(), [codeImageEntry, qrEntry, removalEntry, badgeEntry].filter(Boolean).sort(),
      'Only the published creative-asset consumers load the shared picker on demand');
    assert.deepEqual(importsOf(pickerEntry, false), [], 'The picker has only lazy consumers');
    assert.deepEqual(jsOwners(source => source.includes('data-creative-asset-picker')), [pickerEntry]);
  }
  const creativeRoot = 'src/assets/creative';
  const creativeCatalog = JSON.parse(await readFile(resolve(creativeRoot, 'catalog.json'), 'utf8'));
  for (const asset of creativeCatalog) {
    for (const [key, extension] of [['image', '.avif'], ['thumbnail', '.webp']]) {
      const source = resolve(creativeRoot, asset[key]);
      const emitted = findAsset(basenameOf(asset[key]).slice(0, -extension.length), extension);
      if (pickerEntry) assert.equal(emitted.length, 1, 'The shared picker delivers its entire catalog: ' + asset[key]);
      for (const file of emitted) {
        const bytes = await readFile(source);
        assert((await readFile(resolve(root, file))).equals(bytes), 'Creative images ship as separate, unchanged files: ' + asset[key]);
        assert(jsOwners(text => text.includes(basenameOf(file))).length, 'Creative image has a client URL: ' + asset[key]);
      }
    }
  }
  const csvEntry = entries.get('csv-json-converter');
  const csvWorkers = files.filter(file => /\/tabular-conversion\.worker[.-][\w-]+\.js$/.test(file));
  assert.equal(csvWorkers.length, Number(Boolean(csvEntry)), 'CSV / JSON Worker follows publication');
  assert.deepEqual(jsOwners(source => source.includes('data-csv-json-converter')), csvEntry ? [csvEntry] : [],
    'CSV / JSON workspace stays in its lazy entry');
  assert.deepEqual(cssFiles.filter((_, index) => /\._?tabularPreview[_-]/.test(outputCSS[index])),
    csvEntry ? findAsset('CsvJsonConverter', '.css') : [], 'CSV / JSON table styling stays in its own stylesheet');
  if (csvEntry) {
    const [worker] = csvWorkers;
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(worker))), [csvEntry], 'Only CSV / JSON creates its same-origin Worker');
    assert.deepEqual(jsOwners(source => tabularWorkerMessages.test(source)),
      [worker], 'Tabular conversion stays in its Worker');
    const papaNotice = await readFile('src/tools/csv-json-converter/papaparse.NOTICE.txt');
    const [noticeAsset, ...extraNotices] = findAsset('papaparse.NOTICE', '.txt');
    if (noticeAsset) {
      assert.equal(extraNotices.length, 0);
      assert.deepEqual(jsOwners(source => source.includes(basenameOf(noticeAsset))), [csvEntry]);
      assert((await readFile(resolve(root, noticeAsset))).equals(papaNotice), 'CSV / JSON delivers the complete Papa Parse notice');
    } else {
      assert.deepEqual(jsOwners(source => source.includes(papaNotice.toString('base64'))), [csvEntry],
        'Only CSV / JSON delivers the complete inline Papa Parse notice');
    }
    const normalize = text => text.replace(/\r\n/g, '\n').trim();
    assert(normalize(papaNotice.toString('utf8')).includes(normalize(await readFile('node_modules/papaparse/LICENSE', 'utf8'))),
      'Papa Parse notice preserves the full installed MIT license');
  }
  const papaConsumers = [uuidDelivery, ...stickerEntries].filter(Boolean);
  const papaWorkers = [...regexWorkers, ...csvWorkers];
  const papaOwners = jsOwners(source => source.includes('MissingQuotes'));
  for (const worker of papaWorkers)
    assert(papaOwners.includes(worker), 'Papa Parse remains bundled inside its Worker: ' + worker);
  const papaClient = papaOwners.filter(owner => !papaWorkers.includes(owner));
  assert.equal(papaClient.length, Number(papaConsumers.length > 0), 'One Papa Parse implementation for lazy client exports');
  if (papaClient.length)
    assertStaticToolConsumers(papaClient[0], papaConsumers, 'Only UUID and sticker delivery use the Papa Parse client implementation');
  if (published.some(tool => tool.id === 'markdown-editor')) {
    const [entry, ...extraEntries] = findAsset('MarkdownEditor', '.js');
    const [style, ...extraStyles] = findAsset('MarkdownEditor', '.css');
    const [preview, ...extraPreviews] = findAsset('math-preview', '.js');
    const { implementation: katex, reexport: katexReexport, lazy: lazyKatex } = lazyDependency('katex', 'KaTeX parse error');
    const [highlight, ...extraHighlights] = files.filter(file => /\/highlight\.(?!worker-)[\w-]+\.js$/.test(file));
    assert(entry && !extraEntries.length && style && !extraStyles.length &&
      preview && !extraPreviews.length &&
      highlight && !extraHighlights.length, 'Markdown owns one editor entry, style, math preview and highlighter adapter');
    const [loader, ...otherLoaders] = importsOf(entry, true);
    assert(loader?.includes('ToolRuntime') && !otherLoaders.length, 'Only ToolRuntime loads the Markdown workspace');
    assert.deepEqual(importsOf(entry, false), [], 'No static imports of the Markdown workspace');
    assert.deepEqual(importsOf(preview, true), [entry], 'Only Markdown opens the math preview');
    assert.deepEqual(importsOf(preview, false), [], 'Math preview remains lazy');
    assert.deepEqual(importsOf(katex, false).sort(), (katexReexport ? [preview, katexReexport] : [preview]).sort(),
      'Only the math preview and the lazy re-export statically import KaTeX');
    assert.deepEqual(importsOf(lazyKatex, true), [entry], 'HTML delivery uses bare KaTeX only as needed');
    assert.deepEqual(importsOf(highlight, false), [], 'Markdown highlighting remains lazy');
    assert.deepEqual(importsOf(highlight, true), [entry], 'Only Markdown loads its highlighter adapter');
    assert.deepEqual(jsOwners(source => /data-markdown-workspace|md-image-placeholder/.test(source)), [entry],
      'Markdown workspace and renderer stay private to its lazy entry');
    assert.deepEqual(cssFiles.filter((_, index) => outputCSS[index].includes('data-markdown-article')), [style],
      'Markdown article styling stays in its own stylesheet');
    const mathStyles = cssFiles.filter((_, index) => /font-family:\s*KaTeX_/.test(outputCSS[index]));
    assert.equal(mathStyles.length, 1, 'KaTeX fonts have a dedicated stylesheet');
    assert.deepEqual(jsOwners(source => source.includes(mathStyles[0])), [preview], 'Only Markdown preview loads the KaTeX stylesheet');
    const mathFonts = files.filter(file => /\/KaTeX_[^/]+\.(?:ttf|woff2?)$/.test(file));
    assert(mathFonts.length > 0, 'Math preview ships local KaTeX fonts');
    const mathCSS = outputCSS[cssFiles.indexOf(mathStyles[0])];
    for (const font of mathFonts) assert(mathCSS.includes(basenameOf(font)), 'KaTeX preview references ' + font);
    for (const [stem, path] of [
      ['dependencies.NOTICE', 'src/tools/markdown-editor/dependencies.NOTICE.txt'],
      ['codemirror.NOTICE', 'src/ui/text-editor/codemirror.NOTICE.txt'],
    ]) {
      const [asset, ...extraAssets] = findAsset(stem, '.txt');
      assert(asset && !extraAssets.length && linksNotice(entry, asset), 'Markdown links its full notice: ' + stem);
      assert((await readFile(resolve(root, asset))).equals(await readFile(path)), 'Markdown notice preserves the full source: ' + stem);
    }
  }
  const timestampPublished = published.some(tool => tool.id === 'timestamp-converter');
  const timestampEntries = findAsset('TimestampConverter', '.js');
  const timestampStyles = findAsset('TimestampConverter', '.css');
  assert.equal(timestampEntries.length, Number(timestampPublished), 'Timestamp lazy entry follows publication');
  assert.equal(timestampStyles.length, Number(timestampPublished), 'Timestamp stylesheet follows publication');
  for (const marker of ['data-timestamp-workspace', 'data-timestamp-result']) {
    assert.deepEqual(jsOwners(source => source.includes(marker)), timestampEntries,
      'Timestamp-only workbench content stays in the lazy tool: ' + marker);
  }
  assert.deepEqual(cssFiles.filter((_, index) => /\._?zoneField[_-]/.test(outputCSS[index])),
    timestampStyles, 'Timestamp workbench styles stay in the tool');
  const dateTimeOwners = [...timestampEntries, ...qrOwners];
  const sharedDateTime = dateTimeOwners.length === 2;
  const dateTimeEntries = sharedDateTime ? findAsset('TimePickerField', '.js') : dateTimeOwners;
  const dateTimeStyles = sharedDateTime ? findAsset('TimePickerField', '.css') :
    [...timestampStyles, ...qrStyles];
  assert.equal(dateTimeEntries.length, Number(dateTimeOwners.length > 0), 'Date/time picker follows its consumers');
  assert.equal(dateTimeStyles.length, dateTimeEntries.length);
  assert.deepEqual(jsOwners(source => source.includes('data-date-time-picker')), dateTimeEntries,
    'Date/time picker stays with its actual lazy tool consumers');
  assert.deepEqual(cssFiles.filter((_, index) => /\._?calendarHeader[_-]/.test(outputCSS[index])),
    dateTimeStyles, 'Date/time picker styles stay with its actual tool consumers');
  if (sharedDateTime) {
    assert.deepEqual(importsOf(dateTimeEntries[0], false).sort(), dateTimeOwners.sort(),
      'Only Timestamp Converter and QR Studio import the shared date/time pickers');
    assert.deepEqual(importsOf(dateTimeEntries[0], true), [], 'Date/time picker has no other lazy owners');
  }
  if (timestampPublished) {
    const [entry] = timestampEntries;
    const [loader, ...otherLoaders] = importsOf(entry, true);
    assert(loader && loader.includes('ToolRuntime') && !otherLoaders.length, 'Only ToolRuntime dynamically imports Timestamp');
    assert.deepEqual(importsOf(entry, false), [], 'No static import of Timestamp');
    assert(scripts.get(loader).includes(timestampStyles[0]), 'Timestamp lazy loader references the tool and picker stylesheet');
  }
  const videoAvailable = published.some(tool => tool.id === 'video-frame-extractor');
  const videoEntries = findAsset('VideoFrameExtractor', '.js');
  const videoStyles = findAsset('VideoFrameExtractor', '.css');
  const videoWorkers = files.filter(file => /\/video-frame\.worker[.-][\w-]+\.js$/.test(file));
  const videoNotices = files.filter(file => /\/mediabunny\.NOTICE[.-][\w-]+\.txt$/.test(file));
  for (const assets of [videoEntries, videoStyles, videoWorkers])
    assert.equal(assets.length, Number(videoAvailable), 'Video entry, style and Worker follow publication');
  const mediaNoticeConsumers = [...videoEntries, ...stickerEntries];
  assert.equal(videoNotices.length, Number(mediaNoticeConsumers.length > 0), 'One Mediabunny notice for the published video tools');
  if (videoNotices.length) {
    const [notice] = videoNotices;
    const owners = jsOwners(source => source.includes(basenameOf(notice)));
    assert.equal(owners.length, 1, 'One client chunk owns the Mediabunny notice URL');
    assertStaticToolConsumers(owners[0], mediaNoticeConsumers, 'Only the published video tools link the Mediabunny notice');
    const shippedNotice = await readFile(resolve(root, notice));
    assert(shippedNotice.equals(await readFile('src/tools/video-frame-extractor/mediabunny.NOTICE.txt')), 'Mediabunny notice is delivered intact');
    const normalize = text => text.replace(/\r\n/g, '\n').trim();
    assert(normalize(shippedNotice.toString('utf8')).includes(normalize(await readFile('node_modules/mediabunny/LICENSE', 'utf8'))),
      'Mediabunny notice preserves the installed MPL-2.0 license');
  }
  assert.deepEqual(jsOwners(source => /data-video-frame-workspace|t4f-video-frame-worker/.test(source)),
    videoEntries, 'Video workspace and Worker constructor stay in its lazy entry');
  assert.deepEqual(cssFiles.filter((_, index) => /\._?(?:transportButton|galleryActions)[_-]/.test(outputCSS[index])),
    videoStyles, 'Video workspace styles stay private to the tool');
  if (videoAvailable) {
    const [entry] = videoEntries;
    const [worker] = videoWorkers;
    const [loader, ...otherLoaders] = importsOf(entry, true);
    assert(loader?.includes('ToolRuntime') && !otherLoaders.length && scripts.get(loader).includes(videoStyles[0]),
      'Only ToolRuntime dynamically loads the video workspace and styles');
    assert.deepEqual(importsOf(entry, false), [], 'No static import of the video workspace');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(worker))), [entry], 'Only video creates its media Worker');
    assert(![entry, worker].some(file => /AudioTrimmer|audio\.worker|wavesurfer|mediabunny-(?:mp3|flac)-encoder|t4f-audio-trimmer/i.test(scripts.get(file))),
      'Video entry and Worker do not depend on audio-only assets');
    const zipNotice = await readFile('src/tools/general/fflate.NOTICE.txt');
    const zipLicense = scripts.get(entry).includes(zipNotice.toString('base64')) ||
      [...scripts].some(([owner, source]) => source.includes(zipNotice.toString('base64')) && importsOf(owner, false).includes(entry)) ||
      files.some(file => /fflate\.NOTICE/.test(file) && scripts.get(entry).includes(basenameOf(file)));
    assert(zipLicense, 'Video links the shared fflate notice');
  }
  const audioPublished = published.some(tool => tool.id === 'audio-trimmer');
  if (!audioPublished) {
    assert.deepEqual(files.filter(file => /(?:AudioTrimmer|audio[.-]worker|audio-trimmer\.NOTICE|mp3-encoder-rebuild|mediabunny-(?:mp3|flac)-encoder|wavesurfer)/i.test(file)),
      [], 'Audio Draft modules, codec Workers and notices are absent');
    assert.deepEqual(jsOwners(source => /t4f-audio-trimmer|data-audio-trimmer|@mediabunny\//.test(source)),
      [], 'No Audio Draft implementation in a shared chunk');
  } else {
    const [entry, ...extraEntries] = findAsset('AudioTrimmer', '.js');
    const [style, ...extraStyles] = findAsset('AudioTrimmer', '.css');
    assert(entry && !extraEntries.length && style && !extraStyles.length, 'Audio owns one lazy entry and stylesheet');
    const [loader, ...extraLoaders] = importsOf(entry, true);
    assert(loader?.includes('ToolRuntime') && !extraLoaders.length && scripts.get(loader).includes(style),
      'Only ToolRuntime dynamically imports the Audio workspace and its styles');
    assert.deepEqual(importsOf(entry, false), [], 'No static import of Audio Trimmer');
    assert.deepEqual(jsOwners(source => source.includes('data-audio-trimmer')), [entry], 'Audio interface stays in its own entry');
    const workers = files.filter(file => /\/audio\.worker[-.][\w-]+\.js$/.test(file));
    assert.equal(workers.length, 1, 'Audio export and preview have one same-origin media Worker');
    assert.deepEqual(jsOwners(source => source.includes('t4f-audio-trimmer')), [entry], 'Only Audio Trimmer creates its own media Worker');
    assert(scripts.get(entry).includes(basenameOf(workers[0])), 'Audio Trimmer creates the emitted media Worker');
    for (const codec of ['mp3', 'flac']) {
      const name = 'mediabunny-' + codec + '-encoder.worker';
      const assets = files.filter(file => new RegExp('/' + name.replace('.', '\\.') + '[-.][\\w-]+\\.js$').test(file));
      assert.equal(assets.length, 1, 'One independently replaceable codec Worker: ' + codec);
      assert.deepEqual(jsOwners(source => source.includes(basenameOf(assets[0]))), workers,
        'Only the audio export Worker owns the codec Worker URL: ' + codec);
      const installed = await readFile('node_modules/@mediabunny/' + codec + '-encoder/dist/bundles/' + name + '.js');
      assert((await readFile(resolve(root, assets[0]))).equals(installed), 'Codec Worker and embedded WASM ship byte-for-byte: ' + codec);
    }
    for (const asset of ['audio-trimmer.NOTICE.txt', 'licenses/mp3-encoder-rebuild.tar.gz']) {
      const stem = basenameOf(asset).replace(/\.[^.]+$/, '');
      const filesForAsset = files.filter(file => basenameOf(file).startsWith(stem + '-') || basenameOf(file).startsWith(stem + '.'));
      assert.equal(filesForAsset.length, 1, 'Audio ships one local license material: ' + asset);
      assert((await readFile(resolve(root, filesForAsset[0]))).equals(await readFile('src/tools/audio-trimmer/' + asset)),
        'Audio license material is delivered intact');
      assert.deepEqual(jsOwners(source => source.includes(basenameOf(filesForAsset[0]))), [entry], 'License material stays with Audio Trimmer');
    }
  }
  const colorContrastPublished = published.some(tool => tool.id === 'color-contrast');
  const colorContrastEntries = findAsset('ColorContrast', '.js');
  const colorContrastStyles = findAsset('ColorContrast', '.css');
  assert.equal(colorContrastEntries.length, Number(colorContrastPublished), 'Color Contrast lazy entry follows publication');
  assert.equal(colorContrastStyles.length, Number(colorContrastPublished), 'Color Contrast stylesheet follows publication');
  for (const marker of ['data-color-contrast-workspace', 'data-color-license', 'color-contrast.enterAnOpaqueHexRgbRG']) {
    assert.deepEqual(jsOwners(source => source.includes(marker)), colorContrastEntries,
      'Color Contrast workbench, license reference and parser stay in the tool: ' + marker);
  }
  assert.deepEqual(cssFiles.filter((_, index) => outputCSS[index].includes('[data-color-contrast-workspace]')),
    colorContrastStyles, 'Color Contrast styles stay private to the tool');
  if (colorContrastPublished) {
    const [entry] = colorContrastEntries;
    const [loader, ...otherLoaders] = importsOf(entry, true);
    assert(loader && loader.includes('ToolRuntime') && !otherLoaders.length, 'Only ToolRuntime dynamically imports Color Contrast');
    assert.deepEqual(importsOf(entry, false), [], 'No static import of Color Contrast');
    assert(scripts.get(loader).includes(colorContrastStyles[0]), 'Color Contrast lazy loader includes its stylesheet');
    const notice = await readFile(colorPickerNoticePath);
    const installedLicense = (await readFile('node_modules/react-colorful/LICENSE', 'utf8')).replace(/\r\n/g, '\n').trim();
    assert(notice.toString('utf8').replace(/\r\n/g, '\n').includes(installedLicense), 'The notice preserves the installed react-colorful MIT license');
    const emitted = findAsset('react-colorful.NOTICE', '.txt');
    assert([...scripts.values()].some(js => js.includes(notice.toString('base64'))) ||
      (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice)),
    'Color Contrast delivers the complete react-colorful notice');
  }
  const codecEntry = entries.get('url-base64');
  const codecWorkers = files.filter(file => /(?:^|\/)codec\.worker[.-][\w-]+\.js$/.test(file));
  const codecStyles = cssFiles.filter((_, index) => /\._?(?:codecWorkspace|codecToolbar|codecResultStatus)[_-]/.test(outputCSS[index]));
  assert.deepEqual(codecStyles, codecEntry ? findAsset('UrlBase64', '.css') : [], 'Codec styles follow publication and remain private to the tool');
  assert.equal(codecWorkers.length, codecEntry ? 1 : 0, 'Local codec Worker follows publication');
  assert.deepEqual(jsOwners(source => /data-url-base64|t4f-url-base64/.test(source)), codecEntry ? [codecEntry] : [],
    'Codec workspace and Worker constructor stay in the lazy tool entry');
  assert.deepEqual(jsOwners(source => source.includes('base64Bits')).sort(), (codecEntry ? [codecEntry, ...codecWorkers] : []).sort(),
    'Codec validation stays in the lazy tool and its Worker');
  if (codecEntry) {
    const [worker] = codecWorkers;
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(worker))), [codecEntry], 'Only URL & Base64 owns the local Worker URL');
    assert(scripts.get(worker).includes('self.onmessage') && scripts.get(worker).includes('self.postMessage'),
      'Codec Worker contains its processing protocol');
  }
  const editorSelectors = /cm-editor|cm-gutters|--t4f-editor-font/;
  const jsonConsumers = [jsonEntry, csvEntry].filter(Boolean);
  const jsonGrammar = 'JsonText True False Null Number String';
  const jsonLanguageOwners = jsOwners(source => source.includes(jsonGrammar));
  if (jsonConsumers.length === 2) {
    assert.equal(jsonLanguageOwners.length, 1, 'One grammar shared by the lazy JSON consumers');
    assert.deepEqual(importsOf(jsonLanguageOwners[0], false).sort(), [...jsonConsumers].sort(), 'Only the two JSON editors consume the shared grammar');
    assert.deepEqual(importsOf(jsonLanguageOwners[0], true), [], 'No extra entry point for the JSON grammar');
  } else assert.deepEqual(jsonLanguageOwners, jsonConsumers, 'The sole JSON consumer owns the grammar');
  assert.deepEqual(jsOwners(source => source.includes('data-json-language-license')).sort(),
    [...jsonConsumers].sort(), 'Both JSON editors link the language notice');
  assert.deepEqual(jsOwners(source => source.includes('t4f-json-workspace')), jsonEntry ? [jsonEntry] : [],
    'Only JSON Formatter creates its formatting Worker');
  const jsonStyles = cssFiles.filter((_, index) => /\._?(?:nodeLabel|endMarker)[_-]/.test(outputCSS[index]));
  assert.deepEqual(jsonStyles, jsonEntry ? findAsset('JsonFormatter', '.css') : [], 'JSON tree and diagnostics styles stay private');
  assert.equal(jsonWorkers.length, jsonEntry ? 1 : 0, 'Local JSON Worker follows publication');
  assert.deepEqual(jsOwners(source => source.includes('trailingComma') && source.includes('[0-9a-fA-F]')).sort(),
    [...jsonWorkers, ...csvWorkers].sort(), 'Strict JSON parser stays inside the two local Workers');
  const jsonNotice = await readFile('src/tools/json-formatter/json-language.NOTICE.txt');
  const jsonNoticeFiles = files.filter(file => /(?:^|\/)json-language\.NOTICE[.-]/.test(file));
  const inlineJsonNotice = jsOwners(source => source.includes(jsonNotice.toString('base64')));
  if (jsonEntry) {
    const [worker] = jsonWorkers;
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(worker))), [jsonEntry], 'Only JSON Formatter owns the Worker URL');
    assert(scripts.get(worker).includes('self.onmessage') && scripts.get(worker).includes('self.postMessage'),
      'JSON Worker contains its message protocol');
  }
  if (jsonConsumers.length && jsonNoticeFiles.length) {
    assert.equal(jsonNoticeFiles.length, 1);
    assert.deepEqual(inlineJsonNotice, []);
    assert((await readFile(resolve(root, jsonNoticeFiles[0]))).equals(jsonNotice), 'JSON MIT notice matches the complete source');
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(jsonNoticeFiles[0]))), jsonLanguageOwners);
  } else {
    assert.deepEqual(jsonNoticeFiles, []);
    assert.deepEqual(inlineJsonNotice, jsonLanguageOwners, 'The lazy JSON grammar distributes the complete inline MIT notice');
  }

  if (editorTools.length === 0) {
    assert(!files.some(file => /SubtitleTools|TextCleaner|TextDiff|TextEditor|TextWorkbench|codemirror\.NOTICE/.test(file)), 'Unavailable editor entries and notices stay private');
    // The public selection reset deliberately excludes CodeMirror's selection.
    const cssWithoutSelectionReset = combinedCSS.replaceAll(/:not\(\.cm-editor,\s*\.cm-editor\s+\*\)(?=\)::selection)/g, '');
    assert(!runtimeOwners.length && !workbenchOwners.length && !jsOwners(source => editorSelectors.test(source)).length &&
      !editorSelectors.test(cssWithoutSelectionReset), 'Unavailable CodeMirror runtime/styles stay private');
    assert(![...scripts.values()].some(text => text.includes(notice.toString('base64'))), 'Unavailable CodeMirror notice stays private');
  } else {
    assert.equal(runtimeOwners.length, 1, 'One CodeMirror runtime for the available editor tools');
    const [editor] = runtimeOwners;
    const editorSource = scripts.get(editor);
    const codeMirrorCore = jsOwners(source => source.includes('cm-content') && source.includes('cm-lineNumbers') && source.includes('cm-editor'));
    assert.equal(codeMirrorCore.length, 1, 'Only one implementation of the CodeMirror core');
    assert.deepEqual(jsOwners(source => editorSelectors.test(source)).sort(),
      [...new Set([editor, ...codeMirrorCore, ...jsonLanguageOwners, ...[markdownEntry, codeImageEntry, svgEntry].filter(Boolean)])].sort(),
      'Only CodeMirror and private editor themes contain editor selectors');
    if (markdownEntry) {
      const [core] = codeMirrorCore;
      const directUsers = importsOf(core, false);
      const privateEditors = [markdownEntry, codeImageEntry, svgEntry, regexEntry].filter(Boolean);
      const support = directUsers.filter(file => ![editor, ...privateEditors, ...jsonConsumers].includes(file));
      assert(directUsers.includes(markdownEntry) && directUsers.includes(editor), 'Markdown and the shared editor use the same CodeMirror core');
      for (const file of support) {
        assert(importsOf(file, false).every(owner => [...jsonConsumers, ...jsonLanguageOwners, ...privateEditors].includes(owner)) &&
          !importsOf(file, true).length, 'Only lazy editors consume the editor core support chunk');
      }
      assert.deepEqual(importsOf(core, true), [], 'No independent dynamic import of the CodeMirror core');
    }
    for (const marker of ['data-text-editor', 'data-editor-license', 'cm-content'])
      assert(editorSource.includes(marker), 'Complete editor runtime: ' + marker);
    const shared = editorTools.length > 1;
    if (shared) {
      assert.deepEqual(importsOf(editor, false).sort(), [...entries.values()].sort(), 'Only the lazy editor tools import the shared runtime');
      assert.deepEqual(importsOf(editor, true), [], 'No separate runtime entry into the shared editor');
    } else assert.equal(editor, [...entries.values()][0], 'Single editor consumer owns its runtime');
    const [loader] = importsOf([...entries.values()][0], true);
    async function assertEditorStyle(stem) {
      const styles = findAsset(stem, '.css');
      assert.equal(styles.length, 1, 'One stylesheet for ' + stem);
      const css = await readFile(resolve(root, styles[0]), 'utf8');
      assert(css.includes('@layer t4f-ui') && css.includes('--t4f-input-surface'), 'Editor SCSS retains its layer and theme tokens');
      assert(scripts.get(loader).includes(styles[0]), 'ToolRuntime references ' + stem + ' CSS');
    }
    await assertEditorStyle(shared ? (subtitleEntry ? 'TextEditor' : 'TextWorkbench') : editorTools[0][1]);
    const workbenchEntries = [...entries.values()].filter(entry => ![subtitleEntry, codeImageEntry, svgEntry, regexEntry].includes(entry));
    if (subtitleEntry && workbenchEntries.length > 1) {
      const [workbench] = workbenchOwners;
      assert.equal(workbenchOwners.length, 1, 'One separate dual-editor workbench');
      assert.deepEqual(importsOf(workbench, false).sort(), workbenchEntries.sort(), 'Only the dual-editor tools import TextWorkbench');
      assert.deepEqual(importsOf(workbench, true), [], 'No separate entry into TextWorkbench');
      await assertEditorStyle('TextWorkbench');
    } else {
      assert.deepEqual(workbenchOwners, workbenchEntries.length ? [workbenchEntries.length > 1 ? editor : workbenchEntries[0]] : [],
        'Dual-editor workbench stays with the tools that use it');
    }
    assert.equal(notices.length, 1, 'One complete CodeMirror runtime license resource');
    assert((await readFile(resolve(root, notices[0]))).equals(notice), 'The emitted editor license matches the complete MIT notices');
    const noticeConsumers = [markdownEntry, codeImageEntry].filter(Boolean);
    const [noticeChunk, ...extraNoticeChunks] = findAsset('codemirror.NOTICE', '.js');
    if (noticeChunk) {
      assert(!extraNoticeChunks.length && !importsOf(noticeChunk, true).length, 'One static CodeMirror notice module');
      assert.deepEqual(importsOf(noticeChunk, false).sort(), noticeConsumers.sort(), 'Only private editors use the CodeMirror notice module');
    }
    assert.deepEqual(jsOwners(text => text.includes(basenameOf(notices[0]))).sort(),
      [editor, ...(noticeChunk ? [noticeChunk] : noticeConsumers)].sort(), 'Only editors link to the MIT notice');
  }

  const diffEntry = entries.get('text-diff');
  const workers = files.filter(file => /(?:^|\/)diff\.worker[.-][\w-]+\.js$/.test(file));
  const diffMarkers = /data-diff-viewer|data-diff-type|data-diff-license|t4f-text-diff|Text difference report/;
  const diffNotice = await readFile('src/tools/text-diff/diff.NOTICE.txt');
  const noticesOnDisk = findAsset('diff.NOTICE', '.txt');
  const inlineOwners = [...scripts].filter(([, text]) => text.includes(diffNotice.toString('base64'))).map(([file]) => file);
  assert.deepEqual([...scripts].filter(([, text]) => diffMarkers.test(text)).map(([file]) => file),
    diffEntry ? [diffEntry] : [], 'Viewer, report and Worker constructor stay in the lazy Text Diff entry');
  assert.equal(workers.length, diffEntry ? 1 : 0, 'Local diff Worker follows Text Diff publication');
  assert.equal(combinedCSS.includes('--diff-row-surface'), Boolean(diffEntry), 'Private Text Diff SCSS follows publication');
  assert.deepEqual(jsOwners(source => source.includes('oneChangePerToken')).sort(),
    [...regexWorkers, ...workers].sort(), 'The diff library stays in the Text Diff and Regex Tester Workers');
  if (diffEntry) {
    const [worker] = workers;
    assert.deepEqual([...scripts].filter(([, text]) => text.includes(basenameOf(worker))).map(([file]) => file),
      [diffEntry], 'Only Text Diff owns the local Worker URL');
    assert.match(scripts.get(diffEntry), /new Worker\(new URL\(/, 'Text Diff constructs the bundled Worker');
    assert(scripts.get(worker).includes('self.onmessage') && scripts.get(worker).includes('self.postMessage'),
      'Local Worker contains the comparison message protocol');
    if (noticesOnDisk.length) {
      assert.equal(noticesOnDisk.length, 1);
      assert.deepEqual(inlineOwners, []);
      assert((await readFile(resolve(root, noticesOnDisk[0]))).equals(diffNotice));
      assert.deepEqual([...scripts].filter(([, text]) => text.includes(basenameOf(noticesOnDisk[0]))).map(([file]) => file),
        [diffEntry], 'Only Text Diff owns the BSD notice URL');
    } else assert.deepEqual(inlineOwners, [diffEntry], 'Text Diff distributes the complete BSD notice inline');
  } else {
    assert.deepEqual(inlineOwners, []);
    assert.deepEqual(noticesOnDisk, []);
  }
}
for (const marker of ['t4f-markdown-preview'])
  assert(!combinedCSS.includes(marker), `Draft-only content CSS leaked: ${marker}`);
for (const marker of ['canvasButton', 'tallStage'])
  assert(!new RegExp('\\.' + '_?' + marker + '[_-]').test(combinedCSS), `Lab-only CSS leaked: ${marker}`);
if (files.includes('tools/pdf-merge/index.html')) {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-pdf-file-list') && js.includes('data-pdf-actions')),
    'Published PDF Merge contains its real sortable file list and actions');
  for (const source of ['src/tools/comic-page-organizer/pdf-lib.NOTICE.txt', 'src/tools/pdf-merge/dnd-kit.NOTICE.txt']) {
    const notice = await readFile(source);
    const emitted = files.filter(file => file.includes(source.split('/').at(-1).replace('.txt', '')));
    const delivered = scripts.some(js => js.includes(notice.toString('base64'))) ||
      (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice));
    assert(delivered, `Published PDF Merge distributes the complete license: ${source}`);
  }
}
if (files.includes('tools/image-compressor/index.html')) {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-image-compressor') && js.includes('data-compressor-parameters') && js.includes('spinbutton')),
    'Published Compressor includes its real implementation, parameter modes and longest-side stepper');
}
if (files.includes('tools/comic-page-organizer/index.html')) {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-comic-page-organizer') && js.includes('data-comic-export-panel')),
    'Published Comic includes its real gallery and export settings');
  const notice = await readFile('src/tools/comic-page-organizer/pdf-lib.NOTICE.txt');
  const emitted = files.filter(file => file.includes('pdf-lib.NOTICE'));
  const hasNotice = scripts.some(js => js.includes(notice.toString('base64'))) ||
    (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice));
  assert(hasNotice, 'Published Comic distributes the complete PDF exporter licenses');
}
if (files.includes('tools/image-watermark/index.html')) {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  const styles = await Promise.all(files.filter(file => file.endsWith('.css')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-image-watermark') && js.includes('data-watermark-preview')), 'Published Watermark includes its real workspace and composition preview');
  assert(styles.some(css => css.includes('[data-palette-color-picker]') && css.includes('.react-colorful')), 'Published Watermark includes scoped color picker CSS');
  const notice = await readFile(colorPickerNoticePath);
  const emitted = files.filter(file => file.includes('react-colorful.NOTICE'));
  const hasNotice = scripts.some(js => js.includes(notice.toString('base64'))) ||
    (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice));
  assert(hasNotice, 'Published Watermark distributes the complete react-colorful MIT notice');
}
if (!files.includes('tools/exif-metadata/index.html')) {
  const notice = await readFile('src/tools/exif-metadata/exifr.NOTICE.txt');
  assert(!files.some(file => /ExifMetadata|exifr\.NOTICE/.test(file)), 'Draft EXIF assets leaked');
  for (const file of files.filter(file => /\.(js|txt)$/.test(file))) {
    const bytes = await readFile(resolve(root, file));
    assert(!bytes.equals(notice) && !bytes.toString().includes(notice.toString('base64')), `Draft EXIF notice leaked: ${file}`);
  }
} else {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-exif-metadata') && js.includes('metadata-details')), 'Published EXIF includes its real metadata workspace');
  const notice = await readFile('src/tools/exif-metadata/exifr.NOTICE.txt');
  const emitted = files.filter(file => file.includes('exifr.NOTICE'));
  const hasNotice = scripts.some(js => js.includes(notice.toString('base64'))) ||
    (await Promise.all(emitted.map(file => readFile(resolve(root, file))))).some(bytes => bytes.equals(notice));
  assert(hasNotice, 'Published EXIF distributes the complete exifr MIT notice');
}
if (!files.includes('tools/palette-extractor/index.html')) {
  assert(!files.some(file => /PaletteExtractor|colorthief\.NOTICE/.test(file)), 'Draft palette asset leaked');
  const otherPickerPublished = published.some(tool => tool.id !== 'palette-extractor' && toolStyleOwners['react-colorful'].includes(tool.id));
  for (const name of ['colorthief', 'react-colorful']) {
    if (name === 'react-colorful' && otherPickerPublished) continue;
    const notice = await readFile(name === 'react-colorful' ? colorPickerNoticePath : 'src/tools/palette-extractor/colorthief.NOTICE.txt');
    assert(!files.some(file => file.includes(`${name}.NOTICE`)), `Draft-only ${name} notice asset leaked`);
    for (const file of files.filter(file => /\.(js|txt)$/.test(file))) {
      const bytes = await readFile(resolve(root, file));
      assert(!bytes.equals(notice) && !bytes.toString().includes(notice.toString('base64')), `Draft palette notice leaked: ${file}`);
    }
  }
  if (!otherPickerPublished)
    for (const file of files.filter(file => file.endsWith('.css')))
      assert(!(await readFile(resolve(root, file), 'utf8')).includes('[data-palette-color-picker]'), `Draft picker CSS leaked: ${file}`);
} else {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  const styles = await Promise.all(files.filter(file => file.endsWith('.css')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-palette-extractor')), 'Published palette implementation is included');
  assert(styles.some(css => css.includes('[data-palette-color-picker]') && css.includes('.react-colorful')), 'Published color picker CSS is included and scoped');
  for (const name of ['colorthief', 'react-colorful']) {
    const notice = await readFile(name === 'react-colorful' ? colorPickerNoticePath : 'src/tools/palette-extractor/colorthief.NOTICE.txt');
    const emitted = files.filter(file => file.includes(`${name}.NOTICE`));
    const hasNotice = scripts.some(js => js.includes(notice.toString('base64'))) ||
      (await Promise.all(emitted.map(async file => (await readFile(resolve(root, file))).equals(notice)))).some(Boolean);
    assert(hasNotice, `Published palette distributes the complete ${name} MIT license and notice`);
  }
}
if (!files.includes('tools/image-resize-crop/index.html')) {
  for (const file of files.filter(file => file.endsWith('.css')))
    assert(!/ReactCrop__|t4f-crop-marching-ants/.test(await readFile(resolve(root, file), 'utf8')), `Draft crop CSS leaked: ${file}`);
  assert(!files.some(file => /crop\.NOTICE|ImageResizeCrop|CropEditor/.test(file)), 'Draft crop-specific asset leaked');
} else {
  const scripts = await Promise.all(files.filter(file => file.endsWith('.js')).map(file => readFile(resolve(root, file), 'utf8')));
  const styles = await Promise.all(files.filter(file => file.endsWith('.css')).map(file => readFile(resolve(root, file), 'utf8')));
  assert(scripts.some(js => js.includes('data-image-resize-crop')), 'Published crop implementation is included');
  assert(styles.some(css => css.includes('ReactCrop__') && css.includes('[data-image-resize-crop]')), 'Published crop CSS is included and scoped');
  const notice = await readFile('src/tools/image-resize-crop/crop.NOTICE.txt');
  const emittedNotice = files.filter(file => /crop\.NOTICE/.test(file));
  const hasNotice = scripts.some(js => js.includes(notice.toString('base64'))) ||
    (await Promise.all(emittedNotice.map(async file => (await readFile(resolve(root, file))).equals(notice)))).some(Boolean);
  assert(hasNotice, 'Published crop distributes the complete ISC license and local modification notice');
}
assert((await stat(root)).isDirectory());
console.log(
  `Verified ${region}/${locale}: ${htmlFiles.length} static pages, exact static/homepage/catalog script contracts, SEO/OG/favicon, ${cards.length} real homepage cards, native dark/light SCSS + tool CSS, ${fontAssets.size} local WOFF2 assets + ${inlineFonts.size} embedded subsets, correct locale/canonical, no Lab routes or demo implementation.`,
);

}

// Discovery is verified against the actual indexable HTML, not another manifest.
const siteOrigin = region === 'cn' ? 'https://tool4furry.cn' : 'https://tool4furry.com';
const indexed = new Map();
for (const page of allHTMLFiles) {
  const dom = new JSDOM(await readFile(resolve(root, page), 'utf8')).window.document;
  if (dom.querySelector('meta[name="robots"]')?.content.includes('noindex')) continue;
  indexed.set(dom.querySelector('link[rel="canonical"]').href, [...dom.querySelectorAll('link[rel="alternate"][hreflang]')]
    .map(link => `${link.hreflang} ${link.href}`).sort());
}
for (const path of ['robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', '.well-known/security.txt', 'llms.txt'])
  assert(files.includes(path) && (await stat(resolve(root, path))).size > 0, `Missing static discovery file: ${path}`);
const robots = await readFile(resolve(root, 'robots.txt'), 'utf8');
assert.equal(robots, `User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin}/sitemap-index.xml\n`);
const index = new JSDOM(await readFile(resolve(root, 'sitemap-index.xml'), 'utf8'), { contentType: 'application/xml' }).window.document;
assert.equal(index.documentElement.localName, 'sitemapindex');
assert.equal(index.documentElement.namespaceURI, 'http://www.sitemaps.org/schemas/sitemap/0.9');
assert.deepEqual([...index.querySelectorAll('sitemap > loc')].map(node => node.textContent), [`${siteOrigin}/sitemap-0.xml`]);
const sitemap = new JSDOM(await readFile(resolve(root, 'sitemap-0.xml'), 'utf8'), { contentType: 'application/xml' }).window.document;
assert.equal(sitemap.documentElement.localName, 'urlset');
assert.equal(sitemap.documentElement.namespaceURI, 'http://www.sitemaps.org/schemas/sitemap/0.9');
const urls = [...sitemap.querySelectorAll('url')];
assert.equal(urls.length, indexed.size, 'Sitemap has no duplicates or omitted public pages');
assert.deepEqual(new Set(urls.map(node => node.querySelector('loc').textContent)), new Set(indexed.keys()));
assert.equal(sitemap.querySelector('lastmod'), null, 'No fabricated modification timestamps');
assert.equal(index.querySelector('lastmod'), null);
for (const entry of urls) {
  const url = entry.querySelector('loc').textContent;
  assert.equal(new URL(url).origin, siteOrigin);
  assert.equal(entry.querySelectorAll('loc').length, 1);
  const alternates = [...entry.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')];
  assert(alternates.every(link => link.getAttribute('rel') === 'alternate'));
  assert.deepEqual(alternates.map(link => `${link.getAttribute('hreflang')} ${link.getAttribute('href')}`).sort(), indexed.get(url), 'Sitemap alternates equal the rendered page alternates');
  for (const alternate of alternates) {
    const href = alternate.getAttribute('href');
    if (new URL(href).origin === siteOrigin) assert.deepEqual(indexed.get(href), indexed.get(url), 'Same-origin alternates are reciprocal');
  }
}
const security = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(resolve(root, '.well-known/security.txt')));
assert(security.endsWith('\n') && !security.includes('\r'), 'UTF-8 security.txt has complete LF-delimited lines');
const fields = security.trimEnd().split('\n').map(line => line.split(/: (.*)/s).slice(0, 2));
assert.deepEqual(fields.map(([name]) => name), ['Contact', 'Expires', 'Preferred-Languages', 'Canonical'], 'Only the real security contact fields, without duplicates');
const securityFields = Object.fromEntries(fields);
assert.equal(securityFields.Contact, 'mailto:contact@librecosta.com');
assert.equal(securityFields['Preferred-Languages'], 'zh, en');
assert.equal(securityFields.Canonical, `${siteOrigin}/.well-known/security.txt`);
assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(securityFields.Expires), 'RFC 3339 UTC expiry');
const remaining = Date.parse(securityFields.Expires) - Date.now();
assert(remaining > 0 && remaining <= 181 * 86400000, 'Security contact must be refreshed before its approximately 180-day expiry');
const llms = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(resolve(root, 'llms.txt')));
assert.equal(llms, llmsText(region), 'llms.txt reflects the current regional catalog and editorial copy');
const contentLinks = [...llms.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(match => match[1]);
const expectedContentPaths = [
  ...published.map(({ slug }) => `/tools/${slug}/`),
  ...publishedLocalePaths.map(({ props }) => localizedPath(staticPages.catalog, region, props.locale)),
  staticPages.about, staticPages.privacy, staticPages.terms,
];
const expectedContentLinks = expectedContentPaths.map(path => siteOrigin + path);
assert.equal(contentLinks.length, expectedContentLinks.length + 1, 'No duplicate or missing llms.txt links');
assert.deepEqual(new Set(contentLinks), new Set([...expectedContentLinks, sourceRepositoryUrl]),
  'llms.txt lists the default-language tools, published language directories, project pages and GitHub');
assert(expectedContentLinks.every(url => indexed.has(url)), 'Regional llms.txt links match real indexable canonicals');
console.log(`Verified ${region} discovery: ${indexed.size} local HTML URLs, reciprocal hreflang, robots/Sitemap, RFC 9116 expiry/contact and llms.txt.`);
