import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';
import ts from 'typescript';
import { staticData, unpackAstroObject } from './static-data.mjs';
import { localeFontFamilies, localeFontStylesheet } from './locale-fonts.mjs';
import { classifyToolStyles, toolStyleOwners } from './tool-style-scope.mjs';
import { maxFileBytes, removalAssetPrefix, verifyRemovalAssets } from './background-remover-package.mjs';

const { tools } = await staticData('src/tools/registry.ts');
const { getToolIcon } = await staticData('src/site/tool-icons.ts');
const { getCatalogEntries, getHomepageEntries } = await staticData('src/site/catalog.ts');
const { getRelatedCatalogEntries, getToolPageContent } = await staticData('src/site/tool-content.ts');
const { getInformationContent, sourceRepositoryUrl } = await staticData('src/site/information-content.ts');
const { getCommunityCards } = await staticData('src/site/home-community.ts');
const { homepageCopy, homepageStories, getFeaturedShowcase, getRoleShowcases } = await staticData('src/site/homepage-showcase.ts');
const { getToolboxDisclosureData } = await staticData('src/site/toolbox-navigation.ts');
const { getLanguageMenu } = await staticData('src/site/language.ts');
const { getComplianceEntries } = await staticData('src/config/compliance.ts');
const { defaultLocale, localeMetadata, localePaths, localizedPath } = await staticData('src/i18n/locale.ts');
const { publicPageGraph, staticPages } = await staticData('src/site/page-variants.ts');
const { getPageKeywords } = await staticData('src/site/localized/metadata-keywords.ts');
const { llmsText } = await staticData('src/site/discovery.ts');
const { getCatalogMessages } = await staticData('src/site/catalog-copy.ts');
const { telegramPublishingGuide } = await staticData('src/site/localized/telegram-publishing-guide.ts');
const { discordStickerExportStep } = await staticData('src/site/localized/discord-sticker-guide.ts');
const { projectToolMessages } = await staticData('src/i18n/tool-messages.ts');
const { getSiteMessages, getToolChromeMessages } = await staticData('src/i18n/messages.ts');
const { getLocalized } = await staticData('src/i18n/localized.ts');

const region = process.argv[2];
assert(['cn', 'global'].includes(region), 'Specify cn or global');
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
const files = [];
const fileSizes = new Map();
let totalBytes = 0;
for (const entry of paths) {
  const path = resolve(entry.parentPath, entry.name);
  const file = path.slice(root.length + 1).replaceAll('\\', '/');
  files.push(file);
  if (!entry.isFile()) continue;
  const { size } = await stat(path);
  assert(size < maxFileBytes, 'Static file reaches the host limit: ' + path);
  totalBytes += size;
  fileSizes.set(file, size);
}
const published = tools.filter(tool => tool.status === 'published' && tool.regions.includes(region));
const removalAssets = files.filter(file => file === removalAssetPrefix || file.startsWith(removalAssetPrefix + '/'));
const removalBinary = /(?:^|\/)(?:ort-wasm-simd|ort\.(?:wasm|webgpu)\.min)|\.onnx(?:$|\.part-)/;
assert(!files.some(file => removalBinary.test(file) && !file.startsWith(removalAssetPrefix + '/')),
  'Inference binaries belong to the Background Remover static asset root');
const stickerTools = [
  ['telegram-sticker-maker', 'TelegramStickerMaker'],
  ['discord-to-telegram-sticker', 'DiscordToTelegramSticker'],
].filter(([id]) => published.some(tool => tool.id === id));
const removalModelsAvailable = published.some(tool =>
  ['background-remover', 'telegram-sticker-maker', 'fursona-badge-workshop'].includes(tool.id));
const objectModelAvailable = published.some(tool => tool.id === 'image-object-remover');
if (removalModelsAvailable || objectModelAvailable)
  await verifyRemovalAssets(resolve(root, removalAssetPrefix), removalModelsAvailable, objectModelAvailable);
else assert.deepEqual(removalAssets, [], 'Model assets require a published image model consumer');
if (!removalModelsAvailable && !stickerTools.length)
  assert(!files.some(file => /(?:color|inference)\.worker/.test(file)),
    'Shared Workers require a published consumer');
console.log(`${region}: ${fileSizes.size} static files, ${totalBytes} bytes`);
assert(!files.includes('edgeone.json'), 'EdgeOne project configuration stays outside both public outputs');
assert.equal(files.includes('_headers'), region === 'global', 'Cloudflare Static Assets headers must be exclusive to the Global build');
if (region === 'global') {
  const staticHeaders = await readFile(new URL('../deploy/cloudflare/_headers', import.meta.url), 'utf8');
  assert.equal(await readFile(resolve(root, '_headers'), 'utf8'), staticHeaders);
  // The Workers Static Assets cache rule covers the whole Astro asset directory.
  for (const file of fileSizes.keys())
    if (file.startsWith('_astro/')) assert.match(file.split('/').at(-1), /[.-][A-Za-z0-9_-]{8}\.[^.]+$/, 'Immutable assets need a fingerprinted URL');
}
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
const cssFiles = files.filter(file => file.endsWith('.css'));
const cssByPath = new Map(await Promise.all(cssFiles.map(async file =>
  [file, await readFile(resolve(root, file), 'utf8')])));
const outputCSS = [...cssByPath.values()];

const verifiedFonts = new Set();
async function assertWoff2(file) {
  if (verifiedFonts.has(file)) return;
  assert.equal((await readFile(resolve(root, file))).toString('ascii', 0, 4), 'wOF2', file);
  verifiedFonts.add(file);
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
  const stylesheet = cssByPath.get(prefix + 'wght.css');
  assert.equal(stylesheet, localeFontStylesheet(profile, await readFile(resolve(upstream, 'wght.css'), 'utf8')));
  assert.match(stylesheet, /font-display: swap/);
  assert.match(stylesheet, /unicode-range:/);
  assert.equal(await readFile(resolve(root, prefix, 'OFL.txt'), 'utf8'), await readFile(resolve(upstream, 'LICENSE'), 'utf8'));
  const subsets = [...stylesheet.matchAll(/url\(\.\/(files\/[\w-]+\.woff2)\)/g)].map(([, file]) => prefix + file);
  assert(subsets.length, `Missing WOFF2 subsets for the published ${profile} font profile`);
  assert.deepEqual(files.filter(path => path.startsWith(prefix) && path.endsWith('.woff2')).sort(), [...new Set(subsets)].sort());
  for (const subset of new Set(subsets)) await assertWoff2(subset);
}
// No unavailable tool entry, local worker or private notice may be emitted.
// Tool-owned notices for shared dependencies follow their actual consumers.
const sharedNoticeConsumers = {
  'pdf-lib.NOTICE.txt': ['comic-page-organizer', 'pdf-merge', 'pdf-split', 'images-to-pdf'],
  'audio-trimmer.NOTICE.txt': ['audio-trimmer', 'video-to-audio'],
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
const scriptFiles = files.filter(file => /\.m?js$/.test(file));
const scriptBytes = new Map(await Promise.all(scriptFiles.map(async file =>
  [file, await readFile(resolve(root, file))])));
const scriptByPath = new Map([...scriptBytes].map(([file, bytes]) => [file, bytes.toString('utf8')]));
const jsByPath = new Map([...scriptByPath].filter(([file]) => file.endsWith('.js')));
const outputJS = [...jsByPath.values()];
const catalogModules = files.filter(file => /^_astro\/ToolsCatalog\.astro_astro_type_script_index_0_lang\.[\w-]+\.js$/.test(file));
assert.equal(catalogModules.length, 1, 'One traceable catalog module');
const catalogEntry = '/' + catalogModules[0];
const catalogCode = jsByPath.get(catalogModules[0]);
assert(catalogCode.length < 40000 && catalogCode.includes('[data-tools-catalog]') && catalogCode.includes('popstate') && catalogCode.includes('replaceState'));
assert(!/astro-island|react-dom|fetch\(|XMLHttpRequest|localStorage|ConverterSession|createShaderModule/.test(catalogCode), 'Catalog enhancement has no app root, persistence, network or tool core');
assert(!catalogCode.includes('Jump to later pages') && !catalogCode.includes('跳转到后段页码'), 'Catalog translations are per-page data, not an all-language bundle');
// Identify the owned Astro entry and inspect its actual emitted dependency;
// never allow arbitrary external scripts or an eager WebGPU dependency.
const waveEntries = [];
for (const file of files.filter(file => /^_astro\/HomeHero\.astro_astro_type_script_index_0_lang\.[\w-]+\.js$/.test(file))) {
  const code = jsByPath.get(file);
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
const runtimePath = '_astro/' + runtimeImport[2];
assert(jsByPath.has(runtimePath), 'Homepage lazy runtime is emitted');
const waveRuntime = jsByPath.get(runtimePath);
assert(waveRuntime.includes('createShaderModule') && waveRuntime.includes('sampleNodes') && waveRuntime.includes('premultiplied'));
assert(!/waveReference|waveSeed|waveFail|waveDpr|3592\.922|react-particle-orb/.test(waveRuntime), 'No article reference/DEV controls in production GPU core');
assert(files.includes('visuals/wavefield/NOTICE.txt'), 'Redistributed core retains its license and reference notices');
const publicHTMLFiles = (await readdir('public', { withFileTypes: true }))
  .filter(file => file.isFile() && file.name.endsWith('.html')).map(file => file.name);
const htmlOutputs = files.filter(file => file.endsWith('.html'));
const pageByFile = new Map(publicPageGraph.pages(region).map(variant => [`${new URL(variant.url).pathname.slice(1)}index.html`, variant]));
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
  !files.some((file) =>
    /LabRuntime|WorkbenchLab|LabMenu|CanvasDemo|FormDemo|BatchDemo|UILab|FilesLab|HeroEffectsLab|FlowFieldWaves|waves-renderer|scene-runtime|ImageFusionLab|image-fusion|fusion\.worker|source_(chromatic|graphic)/i.test(
      file,
    ),
  ),
  'Lab entry assets leaked into production',
);
assert.deepEqual(htmlOutputs.sort(), [
  '404.html',
  ...publicHTMLFiles,
  ...pageByFile.keys(),
].sort(), 'Formal HTML matches the publishable page graph and public HTML assets');
const origin = region === 'cn' ? 'https://tool4furry.cn' : 'https://tool4furry.com';
const socialImagePath = '/brand/tool4furry-og.png';
const socialImageURL = origin + socialImagePath;
const socialImage = await readFile(resolve(root, socialImagePath.slice(1)));
assert.equal(socialImage.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Social cover must be a real PNG');
assert.equal(socialImage.toString('ascii', 12, 16), 'IHDR');
assert(socialImage.length > 33, 'Social cover must include image data');
assert.deepEqual(socialImage, await readFile(resolve('public', socialImagePath.slice(1))), 'Static social cover is copied without modification');

const symbol = '/brand/tool4furry-symbol.svg';
const astroStyles = cssFiles.filter(file => /^_astro\/[^/]+$/.test(file)).map(file => file.slice('_astro/'.length));
const stylesByPath = await classifyToolStyles(astroStyles, file => cssByPath.get('_astro/' + file));
const emittedToolStyles = new Set(stylesByPath.values());
// Vite can merge a shared module into its lone available consumer's stylesheet.
const sharedToolStyles = new Set(['image-workbench', 'PdfPages', 'SegmentedControl', 'TimePickerField', 'react-colorful', 'TextEditor', 'TextWorkbench', 'CropEditor']);

const cssDetails = new Map();
const checkedCSSCombinations = new Map();
const verifiedInlineFonts = new Set();

async function inspectStylesheet(path) {
  if (cssDetails.has(path)) return cssDetails.get(path);
  assert(path?.startsWith('/_astro/'), 'CSS must use portable static asset paths');
  const css = cssByPath.get(path.slice(1));
  assert(css !== undefined, `Missing linked stylesheet: ${path}`);
  const fontAssets = new Set();
  assert(!/@import\b/.test(css), `Unbundled CSS import in ${path}`);
  for (const [, , asset] of css.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/g)) {
    // Vite embeds a few tiny Unicode subsets in the locally served CSS.
    if (asset.startsWith('data:font/woff2;base64,')) {
      if (!verifiedInlineFonts.has(asset)) {
        const bytes = Buffer.from(asset.slice('data:font/woff2;base64,'.length), 'base64');
        assert.equal(bytes.toString('ascii', 0, 4), 'wOF2', 'Invalid embedded WOFF2');
        verifiedInlineFonts.add(asset);
      }
      continue;
    }
    const url = new URL(asset, `https://static.invalid${path}`);
    assert(
      url.origin === 'https://static.invalid' &&
        (url.pathname.startsWith('/_astro/') || (url.pathname === symbol && !url.search && !url.hash)),
      `Non-local CSS asset: ${asset.slice(0, 100)}`,
    );
    const file = url.pathname.slice(1);
    assert(fileSizes.has(file), `Missing CSS asset: ${url.pathname}`);
    assert(fileSizes.get(file) > 0, `Empty CSS asset: ${asset}`);
    if (url.pathname.endsWith('.woff2')) {
      await assertWoff2(file);
      fontAssets.add(url.pathname);
    }
  }
  const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(match => match[1]);
  let cardFaces = 0;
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
    if (/font-family:\s*["']?IBM Plex Mono["']?(?:;|$)/.test(face)) {
      cardFaces++;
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
  const layers = [...css.matchAll(/@layer\s+([^{};]+)[{;]/g)]
    .flatMap(([, names]) => names.split(',').map(name => name.trim()));
  const details = { layers, fontAssets, faces: faces.length, cardFaces };
  cssDetails.set(path, details);
  return details;
}

async function assertLinkedCSS(paths, page) {
  const key = JSON.stringify(paths);
  if (checkedCSSCombinations.has(key)) return checkedCSSCombinations.get(key);
  const sheets = [];
  for (const path of paths) sheets.push(await inspectStylesheet(path));
  const expectedLayers = ['reset', 'base', 't4f-controls', 't4f-ui', 't4f-tools'];
  const layerOrder = [...new Set(sheets.flatMap(sheet => sheet.layers))];
  assert.deepEqual(layerOrder.filter(layer => expectedLayers.includes(layer)), expectedLayers,
    `Linked CSS must establish the cascade before tool styles: ${page}`);
  assert(sheets.some(sheet => sheet.faces), `Missing bundled font faces: ${page}`);
  const checked = {
    fontAssets: new Set(sheets.flatMap(sheet => [...sheet.fontAssets])),
    cardFaces: sheets.reduce((total, sheet) => total + sheet.cardFaces, 0),
  };
  checkedCSSCombinations.set(key, checked);
  return checked;
}

const stylesheetLinks = 'link[rel="stylesheet"]';
const compliance = getComplianceEntries(region);
const local = (path, locale) => localizedPath(path, region, locale);
const normalized = value => value?.replace(/\s+/g, ' ').trim();
const textOf = node => normalized(node?.textContent);
const guideText = value => normalized(value.replace(/\*\*([^*]+)\*\*/g, '$1'));
const collect = (node, selector, project = textOf) => Array.from(node.querySelectorAll(selector), project);
const href = node => node?.getAttribute('href');
const indexed = new Map();
const toolRuntimes = new Set();

function assertAsset(path, page) {
  const url = new URL(path, origin);
  assert(url.origin === origin && fileSizes.get(url.pathname.slice(1)) > 0,
    `Missing or non-local resource in ${page}: ${path}`);
}

const verifiedIcons = new Set();
async function assertIcon(node, id, page) {
  const sources = getToolIcon(id);
  if (!sources) return;
  const image = node.querySelector('img[data-tool-icon]');
  assert(image?.dataset.toolIcon === id && image.alt === '', `Wrong decorative tool icon: ${page}/${id}`);
  const candidates = image.srcset.split(',').map(candidate => candidate.trim().split(/\s+/));
  assert.deepEqual(candidates.map(([, width]) => width), Object.keys(sources).map(width => `${width}w`));
  assert(candidates.some(([url]) => url === image.getAttribute('src')), `Invalid icon fallback: ${page}/${id}`);
  for (const [url, width] of candidates) {
    assertAsset(url, page);
    const source = sources[Number.parseInt(width, 10)];
    const key = `${url}\0${source}`;
    if (verifiedIcons.has(key)) continue;
    const bytes = await readFile(resolve(root, url.slice(1)));
    assert(bytes.equals(await readFile(source)), `Wrong emitted icon: ${page}/${id} ${width}`);
    verifiedIcons.add(key);
  }
}

async function assertCards(container, selector, entries, page, useSummary = true) {
  const cards = [...container.querySelectorAll(selector)];
  assert.deepEqual(cards.map(card => [card.dataset.toolCard, href(card), textOf(card.querySelector('h3')), textOf(card.querySelector('p'))]),
    entries.map(entry => [entry.id, entry.href, normalized(entry.title), normalized(useSummary ? entry.summary ?? entry.description : entry.description)]),
    `Regional localized tool cards: ${page}`);
  for (const [index, card] of cards.entries()) {
    assert(!card.closest('[hidden]'), `Tool is invisible without JavaScript: ${page}/${entries[index].id}`);
    await assertIcon(card, entries[index].id, page);
  }
}

function assertNavigation(dom, menu, toolbox, locale, key, page) {
  const language = dom.querySelector('details[data-language-menu]');
  assert(language?.querySelector('summary')?.getAttribute('aria-label') === menu.labels.currentLanguage,
    `Missing accessible language navigation: ${page}`);
  assert.deepEqual(collect(language, 'a[data-language-link]', link => [href(link), link.hreflang, link.hasAttribute('aria-current')]),
    menu.options.map(option => [option.href, option.hreflang, option.current]), `Language links: ${page}`);
  const target = language.querySelector('a[data-language-region-link]');
  assert.deepEqual([href(target), target?.hreflang, textOf(target?.querySelector('span')), textOf(target?.querySelector('small'))],
    [menu.region.href, menu.region.hreflang, normalized(menu.labels.regionName), normalized(menu.labels.regionFallback)], `Region switch: ${page}`);
  assert.equal(href(dom.querySelector('a[data-tool-browse-all]')), local('/tools/', locale), `Catalog navigation: ${page}`);
  const panel = dom.querySelector('details[data-tool-disclosure]');
  assert(panel, `Missing tool navigation: ${page}`);
  assert.deepEqual(collect(panel, 'a[href]:not([data-tool-browse-all])', href),
    toolbox.groups.flatMap(group => group.entries.map(entry => entry.href)), `Regional tool navigation links: ${page}`);

  const footer = dom.querySelector('footer[data-site-footer]');
  assert(!dom.querySelector('[data-footer-compliance-preview]'), `DEV compliance leaked: ${page}`);
  assert.deepEqual(collect(dom, '[data-compliance-kind]', entry => [entry.dataset.complianceKind, textOf(entry), href(entry.querySelector('a')) ?? null]),
    (key === 'catalog' ? [] : compliance).map(({ kind, label, href }) => [kind, normalized(label), href ?? null]), `Regional compliance: ${page}`);
  if (key !== 'catalog') {
    assert.equal(href(footer?.querySelector('[data-region-link]')), menu.region.href, `Footer region switch: ${page}`);
    const links = new Set(collect(footer, 'a[href]', href));
    for (const path of ['/about/', '/privacy/', '/terms/', '/tools/']) assert(links.has(local(path, locale)), `Missing footer link ${path}: ${page}`);
    assert(links.has(sourceRepositoryUrl + '/blob/master/LICENSE') && links.has('mailto:contact@librecosta.com'), `Missing license or security contact: ${page}`);
  }
}

// These are the two shared navigation shells. Their routes and language links
// are also checked on every page, where the destinations depend on the page.
const checkedShells = new Set();
function assertSharedShell(dom, tool, page, toolbox) {
  const key = tool ? 'tool' : 'site';
  if (!checkedShells.has(key)) {
    checkedShells.add(key);
    const skip = dom.querySelector('a[href="#main-content"]');
    assert(textOf(skip) && dom.getElementById('main-content')?.matches('main'), `Missing skip link or landmark: ${page}`);
    assert(dom.head.querySelector('script#t4f-appearance:not([src])'), `Missing early appearance restoration: ${page}`);
  }
  const panel = dom.querySelector('details[data-tool-disclosure]');
  assert(panel?.querySelector('summary')?.getAttribute('aria-label'), `Missing accessible tool navigation: ${page}`);
  assert.deepEqual(collect(panel, '[data-tool-group]', group => [group.dataset.toolGroup, group.getAttribute('aria-label')]),
    toolbox.groups.map(group => [group.id, group.label]), `Localized tool navigation: ${page}`);
  const featured = panel.querySelector('[data-tool-group="featured"]');
  assert(featured && !featured.hidden, `Featured navigation must work before hydration: ${page}`);
}

function assertSEO(dom, variant, locale, expected, page) {
  const language = localeMetadata(region, locale);
  assert.deepEqual([dom.documentElement.lang, dom.documentElement.dir, dom.documentElement.dataset.fontProfile],
    [language.htmlLang, language.direction, language.fontProfile], `Page language and font profile: ${page}`);
  assert.deepEqual(collect(dom.head, 'title'), [normalized(expected.title)], `Page title: ${page}`);
  assert.deepEqual(collect(dom, 'h1'), [normalized(expected.h1)], `Page H1: ${page}`);
  const metadata = new Map();
  for (const tag of dom.head.querySelectorAll('meta[name], meta[property]')) {
    const name = tag.getAttribute('name') ?? tag.getAttribute('property');
    if (!metadata.has(name)) metadata.set(name, []);
    metadata.get(name).push(tag.content);
  }
  const expect = (name, values) => assert.deepEqual(metadata.get(name) ?? [], values, `Page metadata ${name}: ${page}`);
  expect('description', [expected.description]);
  expect('robots', [variant ? 'index, follow' : 'noindex, nofollow']);
  expect('publisher', ['LibreCosta']);
  const canonicals = collect(dom.head, 'link[rel="canonical"]', href);
  const alternates = collect(dom.head, 'link[rel="alternate"][hreflang]', link => ({ lang: link.hreflang, url: href(link) }));
  if (!variant) {
    assert.deepEqual(canonicals, [], 'No canonical on the 404 page');
    assert.deepEqual(alternates, [], 'No alternates on the 404 page');
    assert(![...metadata.keys()].some(name => /^(?:og:|twitter:|keywords$)/.test(name)), 'No indexing or social data on the 404 page');
    return;
  }

  const seo = publicPageGraph.getSeo(variant);
  assert.deepEqual(canonicals, [seo.canonical], `Regional canonical: ${page}`);
  assert.deepEqual(alternates, seo.alternates, `Discovery alternates: ${page}`);
  assert(!indexed.has(seo.canonical), `Duplicate indexable canonical: ${page}`);
  indexed.set(seo.canonical, { path: new URL(seo.canonical).pathname, locale, alternates: alternates.map(link => `${link.lang} ${link.url}`).sort() });
  const imageAlt = getSiteMessages(locale).socialImageAlt;
  for (const [name, value] of Object.entries({
    keywords: getPageKeywords(variant),
    'og:title': expected.title, 'og:description': expected.description, 'og:url': seo.canonical,
    'og:type': 'website', 'og:site_name': 'Tool4Furry', 'og:image': socialImageURL,
    'og:image:width': String(socialImage.readUInt32BE(16)), 'og:image:height': String(socialImage.readUInt32BE(20)),
    'og:image:type': 'image/png', 'og:image:alt': imageAlt, 'og:locale': seo.ogLocale,
    'twitter:card': 'summary_large_image', 'twitter:description': expected.description,
    'twitter:image': socialImageURL, 'twitter:image:alt': imageAlt,
  })) expect(name, [value]);
  expect('og:locale:alternate', seo.ogAlternates);
}

async function assertPageStyles(dom, toolId, locale, noindex, page) {
  const paths = collect(dom.head, stylesheetLinks, href);
  const profile = localeMetadata(region, locale).fontProfile;
  assert.deepEqual(paths.filter(path => path?.startsWith('/_fonts/')),
    !noindex && publishedFontProfiles.has(profile) ? [`/_fonts/${profile}/wght.css`] : [], `Supplemental font stylesheet: ${page}`);
  const styles = paths.filter(path => !path?.startsWith('/_fonts/'));
  const linked = await assertLinkedCSS(styles, page);
  const scopes = styles.map(path => stylesByPath.get(path)).filter(Boolean);
  const expected = Object.keys(toolStyleOwners).filter(stem => toolStyleOwners[stem].includes(toolId) &&
    (!sharedToolStyles.has(stem) || emittedToolStyles.has(stem)));
  assert.deepEqual(scopes.sort(), expected.sort(), `Tool stylesheet ownership: ${page}`);
  assert.equal(linked.cardFaces, Number(toolId === 'fursona-color-advisor'), `Palette card font stays in its tool: ${page}`);
  const fonts = [...dom.head.querySelectorAll('link[rel="preload"][as="font"]')];
  assert.equal(fonts.length, 1, `Critical font preload: ${page}`);
  const font = fonts[0];
  assert(font.crossOrigin === 'anonymous' && font.type === 'font/woff2' && href(font)?.startsWith('/_astro/dm-sans-latin-wght-normal.') &&
    linked.fontAssets.has(href(font)), `Font preload must reuse the local stylesheet face: ${page}`);
}

async function assertTool(main, island, tool, locale, expected, entry, menu, toolbox, page) {
  assert.deepEqual([main.dataset.toolId, main.dataset.toolRegion, main.dataset.toolLocale],
    [tool.id, region, locale], `Regional tool identity: ${page}`);
  assert(island?.getAttribute('component-url')?.includes('/ToolRuntime.') && island.getAttribute('client') === 'load', `Missing lazy tool runtime: ${page}`);
  for (const attribute of ['component-url', 'renderer-url']) assertAsset(island.getAttribute(attribute), page);
  toolRuntimes.add(island.getAttribute('component-url').slice(1));

  const props = unpackAstroObject(JSON.parse(island.getAttribute('props')));
  assert.deepEqual(props, {
    locale, region, toolId: tool.id, title: entry.title, mode: tool.mode,
    navigation: menu, toolbox, messageProjection: projectToolMessages(tool.id, locale), labels: getToolChromeMessages(locale),
  }, `Tool hydration projection: ${page}`);

  const intro = main.querySelector('[data-tool-intro]');
  assert.equal(textOf(intro?.querySelector('p')), normalized(expected.intro), `Tool introduction: ${page}`);
  await assertIcon(intro, tool.id, page);
  const guide = main.querySelector('[data-tool-guide]');
  assert(guide && !guide.closest('astro-island, [hidden]'), `Tool guide must be available as static HTML: ${page}`);
  const copy = getSiteMessages(locale);
  for (const [key, label] of [['steps', copy.toolSteps], ['limitations', copy.toolLimitations]]) {
    const items = expected[key] ?? [];
    const section = guide.querySelector(`[aria-labelledby="tool-${key}"]`);
    assert.equal(textOf(section?.querySelector('h2')), items.length ? normalized(expected.headings?.[key] ?? label) : undefined, `Guide ${key} heading: ${page}`);
    assert.deepEqual(section ? collect(section, 'li') : [], items.map(guideText), `Guide ${key}: ${page}`);
  }
  const features = guide.querySelector(':scope > details');
  assert.equal(textOf(features?.querySelector('summary')), expected.features?.length ? normalized(copy.toolFeatures) : undefined);
  assert.deepEqual(features ? collect(features, 'li') : [], (expected.features ?? []).map(guideText), `Guide features: ${page}`);
  const faq = guide.querySelector('[aria-labelledby="tool-faq"]');
  assert.equal(textOf(faq?.querySelector('h2')), expected.faq?.length ? normalized(expected.headings?.faq ?? copy.toolFaq) : undefined);
  assert.deepEqual(faq ? collect(faq, 'details', item => [textOf(item.querySelector('summary')), textOf(item.querySelector('p'))]) : [],
    (expected.faq ?? []).map(({ question, answer }) => [normalized(question), normalized(answer)]), `Guide FAQ: ${page}`);
  await assertCards(guide, '[data-related-tools] a[data-tool-card]', getRelatedCatalogEntries(tool, region, tools, false, locale), page);

  if (tool.id === 'background-remover') {
    const notice = `/${removalAssetPrefix}/licenses/NOTICE.txt`;
    assert(main.querySelector(`a[href="${notice}"]`), `Background Remover offers its distributed model notices: ${page}`);
    assertAsset(notice, page);
  }
  if (tool.id === 'qr-code-generator') {
    const thumbnails = collect(main, 'img[src^="/qr-style/"]', img => img.getAttribute('src').slice(1));
    assert.deepEqual([...new Set(thumbnails)].sort(), qrThumbnailFiles, `QR preset resources: ${page}`);
  }
  if (stickerTools.some(([id]) => id === tool.id)) {
    const publishing = main.querySelector('[aria-labelledby="telegram-publishing-title"]');
    assert(publishing && !publishing.closest('astro-island, [hidden]') && publishing.querySelector('a[href="https://t.me/Stickers"]'),
      `Static Telegram publishing instructions: ${page}`);
    const instructions = telegramPublishingGuide[locale];
    const steps = tool.id === 'discord-to-telegram-sticker' ? [discordStickerExportStep[locale], ...instructions.steps.slice(1)] : instructions.steps;
    assert.deepEqual(collect(publishing, 'ol li', item => [item.querySelector('img')?.alt, textOf(item.querySelector('p'))]),
      steps.map(([, alt, instruction]) => [alt, normalized(instruction)]), `Localized Telegram publishing instructions: ${page}`);
  }
}

async function assertHome(main, locale, copy, page) {
  const hero = main.querySelector('[data-home-section="hero"]');
  assert.deepEqual(collect(hero, 'p'), [copy.homeHeroIntroLead, copy.homeHeroIntroDetail].map(normalized), `Localized homepage intro: ${page}`);
  assert.equal(href(hero.querySelector('[data-home-cta]')), local('/tools/', locale));
  const poster = hero.querySelector('[data-wavefield="static"] img');
  assert(poster && !poster.closest('[hidden]'), `Homepage supports static artwork without WebGPU: ${page}`);
  await assertCards(main, 'a[data-home-tool]', getFeaturedShowcase(getHomepageEntries(region, tools, undefined, false, locale)), page, false);

  const roles = getRoleShowcases(region, locale);
  assert.deepEqual(collect(main, '[data-home-role]', node => [node.dataset.homeRole, textOf(node.querySelector('h3')), textOf(node.querySelector('p')), collect(node, 'a[data-home-role-tool]', link => [href(link), textOf(link)])]),
    roles.map(role => [role.id, normalized(getLocalized(role.label, locale)), normalized(getLocalized(role.description, locale)), role.entries.map(entry => [entry.href, normalized(entry.title)])]),
    `Regional localized role showcases: ${page}`);
  assert.deepEqual(collect(main, '[data-community-card]', node => [node.dataset.communityCard, href(node.querySelector('a')), textOf(node.querySelector('h3')), textOf(node.querySelector('p'))]),
    getCommunityCards(region, locale).map(card => [card.id, card.href, normalized(card.title), normalized(card.description)]), `Regional community content: ${page}`);
  assert.deepEqual(collect(main, '[data-home-story]', node => [textOf(node.querySelector('h2')), textOf(node.querySelector('p')), href(node.querySelector('a'))]),
    getLocalized(homepageStories, locale).map(story => [normalized(story.title), normalized(story.body), story.link.href]), `Localized homepage stories: ${page}`);
  const principles = main.querySelector('[data-home-section="principles"]');
  const editorial = getLocalized(homepageCopy, locale);
  assert.deepEqual([textOf(principles?.querySelector('h2')), ...collect(principles, 'p'), href(principles.querySelector('a'))],
    [editorial.principlesTitle, editorial.principlesIntro, editorial.principlesDetail, sourceRepositoryUrl].map(normalized), `Localized homepage principles: ${page}`);
}

async function assertCatalog(main, locale, entries, copy, page) {
  assert.equal(main.dataset.locale, localeMetadata(region, locale).intlLocale, `Catalog control language: ${page}`);
  assert.equal(textOf(main.querySelector('h1 + p')), normalized(copy.catalogIntro), `Catalog intro: ${page}`);
  assert.deepEqual(JSON.parse(main.dataset.catalogMessages), getCatalogMessages(locale).interactive, `Catalog message projection: ${page}`);
  const results = main.querySelector('[data-catalog-results]');
  assert(results && !results.closest('[hidden]'), `Catalog listing must work without enhancement: ${page}`);
  await assertCards(results, 'a[data-tool-card]', entries, page);
  if (!entries.length) assert.equal(textOf(results.querySelector('[data-catalog-empty] h3')), normalized(copy.empty));
}

function assertInformation(main, key, expected, locale, page) {
  const article = main.querySelector(`article[data-information-page="${key}"]`);
  assert(article && !article.closest('[hidden]'), `Missing static information content: ${page}`);
  assert.deepEqual(collect(article, 'section', section => ({ heading: textOf(section.querySelector('h2')), paragraphs: collect(section, 'p'), links: collect(section, 'a[href]', link => [href(link), textOf(link)]) })),
    expected.sections.map(section => ({ heading: normalized(section.heading), paragraphs: section.paragraphs.map(normalized), links: (section.links ?? []).map(link => [local(link.href, locale), normalized(link.label)]) })),
    `Localized information content: ${page}`);
}

for (const { props: { locale } } of publishedLocalePaths) {
  const pages = [...pageByFile].filter(([, variant]) => variant.locale === locale);
  if (locale === defaultLocale(region)) pages.push(['404.html', null]);
  const copy = getSiteMessages(locale);
  const entries = getCatalogEntries(region, tools, false, locale);
  const entriesById = new Map(entries.map(entry => [entry.id, entry]));
  const toolbox = getToolboxDisclosureData(region, locale);
  const checkedNavigation = new Set();
  for (const [page, variant] of pages) {
    const html = await readFile(resolve(root, page), 'utf8');
    const { window } = new JSDOM(html);
    try {
      const dom = window.document;
      const key = variant?.key;
      const tool = variant?.tool;
      const main = dom.querySelector('main');
      const pathname = variant ? new URL(variant.url).pathname : '/404.html';
      assert(main, `Missing page content: ${page}`);
      if (!fixtureMode) assert(!main.querySelector('[data-catalog-fixture], [data-fixture-counter]'), `Test fixture leaked: ${page}`);
      const islands = [...dom.querySelectorAll('astro-island')];
      assert.equal(islands.length, tool ? 1 : 0, `Unexpected hydration on ${page}`);
      const modules = collect(dom, 'script[src]', node => node.getAttribute('src'));
      for (const path of modules) assertAsset(path, page);
      for (const path of collect(dom.head, 'link[rel="modulepreload"], link[as="script"]', href)) assertAsset(path, page);
      if (!tool) {
        const entry = key === 'home' ? waveEntry : key === 'catalog' ? catalogEntry : undefined;
        assert.deepEqual(modules, entry ? [entry] : [], `Only the static page enhancement may load: ${page}`);
        assert(!dom.head.querySelector('link[rel="modulepreload"], link[as="script"]'), `Static page eagerly preloads client code: ${page}`);
      }
      for (const path of collect(dom, 'img[src], source[src]', node => node.getAttribute('src')))
        if (!path.startsWith('data:')) assertAsset(path, page);
      for (const node of dom.querySelectorAll('main img[srcset], main source[srcset]'))
        for (const candidate of node.getAttribute('srcset').split(',')) assertAsset(candidate.trim().split(/\s+/)[0], page);

      const menu = getLanguageMenu(pathname, region);
      assertNavigation(dom, menu, toolbox, locale, key, page);
      const shell = tool ? 'tool' : 'site';
      if (!checkedNavigation.has(shell)) {
        assertSharedShell(dom, tool, page, toolbox);
        checkedNavigation.add(shell);
      }
      await assertPageStyles(dom, tool?.id, locale, !variant, page);

      let expected;
      if (tool) {
        expected = getToolPageContent(tool, region, undefined, false, locale);
        await assertTool(main, islands[0], tool, locale, expected, entriesById.get(tool.id), menu, toolbox, page);
      } else if (key === 'home') {
        expected = { title: copy.homeTitle, h1: copy.homeHeroLead + (locale === 'en' ? ' ' : '') + copy.homeHeroClose, description: copy.homeDescription };
        await assertHome(main, locale, copy, page);
      } else if (key === 'catalog') {
        expected = { title: copy.catalogTitle, h1: copy.tools, description: copy.catalogDescription };
        await assertCatalog(main, locale, entries, copy, page);
      } else if (variant) {
        expected = getInformationContent(region, locale, key);
        assertInformation(main, key, expected, locale, page);
      } else {
        expected = { title: '404 · Tool4Furry', h1: copy.notFound, description: copy.notFoundDetail };
        assert(main.querySelector(`a[href="${local('/tools/', locale)}"]`), '404 offers a route back to the catalog');
      }
      assertSEO(dom, variant, locale, expected, page);
      const entities = collect(dom, 'script[type="application/ld+json"]', script => JSON.parse(script.textContent));
      const websites = entities.filter(entity => entity['@type'] === 'WebSite');
      assert.deepEqual(websites.map(entity => [entity.name, entity.url, entity.publisher?.['@id']]), key === 'home' && locale === defaultLocale(region)
        ? [['Tool4Furry', origin + '/', 'https://librecosta.com/#organization']] : [], `Regional WebSite identity: ${page}`);
      for (const link of dom.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')) assertAsset(href(link), page);
      assert(dom.head.querySelector('link[rel="icon"]'), `Missing favicon: ${page}`);
    } finally {
      window.close();
    }
  }
  console.log(`Verified ${region}/${locale}: ${pages.length} pages, regional navigation, localized content and hydration, SEO, styles and font references.`);
}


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
const noticeBytes = new Map();
async function readNotice(path) {
  if (!noticeBytes.has(path)) noticeBytes.set(path, await readFile(path));
  return noticeBytes.get(path);
}
async function noticeIsDelivered(notice, emitted, scripts = outputJS) {
  const encoded = notice.toString('base64');
  if (scripts.some(js => js.includes(encoded))) return true;
  for (const file of emitted)
    if ((await readNotice(resolve(root, file))).equals(notice)) return true;
  return false;
}

if (!published.some(tool => tool.id === 'uuid-generator')) {
  assert(!files.some(file => /(?:^|\/)(?:UuidGenerator|uuid\.NOTICE|time-v7)[.-]/.test(file)),
    'Draft UUID Generator entry, v7 generator or notice leaked');
}
if (!published.some(tool => tool.id === 'regex-tester')) {
  assert(!files.some(file => /(?:^|\/)(?:RegexTester|regex\.worker|regexpp\.NOTICE)[.-]/.test(file)),
    'Draft Regex Tester entries, Worker and notices stay private');
}
if (!published.some(tool => tool.id === 'svg-converter')) {
  assert(!files.some(file => /(?:^|\/)(?:SvgConverter|BitmapStudio|vectorize\.worker|svg-converter\.NOTICE)[.-]/.test(file)),
    'Draft SVG Converter entries, Worker and notices stay private');
}
if (!published.some(tool => tool.id === 'code-image-generator')) {
  assert(!files.some(file => /(?:^|\/)(?:CodeImageGenerator|highlight\.worker|code-image\.NOTICE|code-preset-|(?:jetbrains-mono|fira-code)-latin)[^/]*\.(?:js|css|woff2|png|webp|txt)$/.test(file)),
    'Draft code image entry, syntax worker, artwork, licenses and fonts stay private');
  const fursonaPublished = published.some(tool => tool.id === 'fursona-color-advisor');
  const plexAssets = files.filter(file => /(?:^|\/)ibm-plex-mono-latin-/.test(file));
  assert(plexAssets.every(file => fursonaPublished &&
    /^_astro\/ibm-plex-mono-latin-600-normal\.[\w-]+\.woff2?$/.test(file)),
    'Only the shared font variant with a published palette card consumer may remain');
}
if (!published.some(tool => tool.id === 'markdown-editor')) {
  assert(!files.some(file => /(?:^|\/)(?:MarkdownEditor|math-preview|katex[.-]|KaTeX_|dependencies\.NOTICE)/i.test(file)),
    'Markdown Draft entries, KaTeX fonts and private notices stay outside the output');
}
const combinedCSS = outputCSS.join('\n');
if (!published.some(tool => tool.id === 'csv-json-converter')) {
  assert(!files.some(file => /(?:CsvJsonConverter|tabular-conversion\.worker|papaparse|tabular\.)/i.test(file)),
    'Draft CSV / JSON entry, worker, style and notice stay private');
}
if (!published.some(tool => tool.id === 'qr-code-generator')) {
  assert(!files.some(file => /(?:QrStudio|QrArtworkControls|QrBodyControls|QrColorPicker|QrContentEditor|QrFinderControls|QrImageControls|qr-(?:color-picker|content-editor|image-controls|finder-controls|parameters|workspace)|qr-scan\.worker|jsqr(?:\.NOTICE)?)[.-]/i.test(file)),
    'Draft QR entry, scan worker, style and notices stay private');
}
{
  const available = published.some(tool => tool.id === 'images-to-pdf');
  const scripts = [...scriptByPath.values()];
  const zipAvailable = published.some(tool => tool.id === 'zip-manager');
  const renamerAvailable = published.some(tool => tool.id === 'batch-file-renamer');
  if (zipAvailable || renamerAvailable) {
    const notice = await readNotice('src/tools/general/fflate.NOTICE.txt');
    assert(notice.toString('utf8').replace(/\r\n/g, '\n').includes((await readFile('node_modules/fflate/LICENSE', 'utf8')).replace(/\r\n/g, '\n').trim()),
      'The shared fflate notice includes the complete installed MIT license');
    const emitted = files.filter(file => file.includes('fflate.NOTICE'));
    const delivered = await noticeIsDelivered(notice, emitted, scripts);
    assert(delivered, 'Published ZIP consumers distribute the complete shared fflate MIT notice');
    if (zipAvailable) assert(scripts.some(js => js.includes('data-zip-manager') && js.includes('data-zip-license')), 'ZIP Manager retains its own license reference');
    if (renamerAvailable) assert(scripts.some(js => js.includes('data-batch-renamer') && js.includes('data-zip-license')), 'Batch File Renamer retains its own license reference');
  }
  if (available) {
    const notice = await readNotice('src/tools/comic-page-organizer/pdf-lib.NOTICE.txt');
    const emitted = files.filter(file => file.includes('pdf-lib.NOTICE'));
    const delivered = await noticeIsDelivered(notice, emitted, scripts);
    assert(delivered, 'Published Images to PDF distributes the complete shared pdf-lib MIT license');
  }
}
if (!published.some(tool => tool.id === 'pdf-split' || tool.id === 'pdf-to-images')) {
  assert(!files.some(file => /pdf\.worker|pdfjs\.NOTICE|\.bcmap$|(?:jbig2|openjpeg|qcms_bg|quickjs-eval).*\.wasm$|(?:Foxit\w*|LiberationSans-[\w]+)[.-]/.test(file)),
    'PDF.js resources require a published page renderer');
  for (const [file, text] of scriptByPath)
    assert(!/pdfjsVersion|pdfjsWorker|data-pdf-split-actions/.test(text),
      `Draft PDF.js implementation leaked: ${file}`);
} else {
  const resources = ['build/pdf.worker.min.mjs'];
  for (const [directory, pattern] of [['cmaps', /\.bcmap$/], ['standard_fonts', /\.(?:pfb|ttf)$/], ['wasm', /\.wasm$/]])
    resources.push(...(await readdir(`node_modules/pdfjs-dist/${directory}`)).filter(name => pattern.test(name)).map(name => `${directory}/${name}`));
  for (const source of resources) {
    const name = source.split('/').at(-1), extension = extname(name), stem = name.slice(0, -extension.length);
    const worker = name === 'pdf.worker.min.mjs';
    const emitted = files.filter(file => {
      const output = file.split('/').at(-1);
      if (worker) return /^pdf\.worker\.[\w-]+\.js$/.test(output);
      return (output.startsWith(stem + '-') || output.startsWith(stem + '.')) && output.endsWith(extension) && output !== name;
    });
    assert.equal(emitted.length, 1, `One local, hashed PDF.js resource: ${source}`);
    if (worker) assert(!files.some(file => /pdf\.worker.*\.mjs$/.test(file)), 'No duplicate .mjs worker');
    const bytes = scriptBytes.get(emitted[0]) ?? await readFile(resolve(root, emitted[0]));
    assert(bytes.equals(await readFile(`node_modules/pdfjs-dist/${source}`)),
      `PDF.js resource retains its original bytes: ${source}`);
    assert(outputJS.some(js => js.includes(emitted[0].split('/').at(-1))), `PDF.js lazy graph references ${source}`);
  }
  const notices = ['src/tools/pdf/pdfjs.NOTICE.txt', 'src/tools/general/fflate.NOTICE.txt'];
  if (published.some(tool => tool.id === 'pdf-split')) notices.push('src/tools/comic-page-organizer/pdf-lib.NOTICE.txt');
  for (const source of notices) {
    const notice = await readNotice(source), stem = source.split('/').at(-1).replace('.txt', '');
    const emitted = files.filter(file => file.includes(stem));
    const delivered = await noticeIsDelivered(notice, emitted);
    assert(delivered, `Published PDF tools distribute the complete license: ${source}`);
  }
}
if (!published.some(tool => tool.id === 'file-hash')) {
  assert(!files.some(file => /hash\.worker|hash-wasm\.NOTICE|FileHash/.test(file)), 'Draft File Hash worker, implementation and notice stay private');
  const hashNotice = (await readFile('src/tools/file-hash/hash-wasm.NOTICE.txt')).toString('base64');
  for (const [file, text] of [...jsByPath, ...cssByPath]) {
    assert(!/data-file-hash|t4f-file-hash|createMD5|createSHA512|hash-wasm \(/.test(text) && !text.includes(hashNotice), `Draft hashing runtime leaked: ${file}`);
  }
} else {
  const entries = files.filter(file => /(?:^|\/)FileHash[.-][\w-]+\.js$/.test(file));
  const workers = files.filter(file => /(?:^|\/)hash\.worker[.-][\w-]+\.js$/.test(file));
  assert.equal(entries.length, 1, 'Published File Hash retains a separate lazy entry');
  assert.equal(workers.length, 1, 'Published File Hash distributes one local worker');
  const entry = jsByPath.get(entries[0]);
  const worker = jsByPath.get(workers[0]);
  const otherScripts = [...jsByPath].filter(([file]) => file !== workers[0]);
  assert.deepEqual(otherScripts.filter(([, text]) => text.includes(workers[0].split('/').at(-1))).map(([file]) => file), entries,
    'Only the lazy tool owns its local worker URL');
  assert(worker.includes('WebAssembly'), 'Hash worker contains the local WASM loader');
  const installed = await readFile('node_modules/hash-wasm/dist/index.esm.js', 'utf8');
  const wasm = [...installed.matchAll(/"(md5|sha1|sha256|sha512|crc32)";\s*var data[\w$]* = "([A-Za-z0-9+/=]+)"/g)];
  assert.equal(wasm.length, 5, 'Audit all five installed hash-wasm binaries');
  for (const [, algorithm, data] of wasm) {
    assert(WebAssembly.validate(Buffer.from(data, 'base64')), `Valid ${algorithm} WASM module`);
    assert(worker.includes(data), `${algorithm} binary is embedded intact in the local worker`);
    for (const [file, text] of otherScripts)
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
  const scripts = jsByPath;
  const findAsset = (stem, extension) => files.filter(file => {
    if (extension === '.css' && stylesByPath.get('/' + file) === stem) return true;
    const name = file.split('/').at(-1);
    return name.startsWith(stem + '.') && name.endsWith(extension);
  });
  const basenameOf = file => file.split('/').at(-1);
  const scriptImports = new Map();
  function importsIn(file) {
    if (scriptImports.has(file)) return scriptImports.get(file);
    const ast = ts.createSourceFile(file, scripts.get(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const imports = { static: new Set(), dynamic: new Set(),
      reexport: ast.statements.length === 1 && ts.isExportDeclaration(ast.statements[0])
        ? ast.statements[0].moduleSpecifier?.text : undefined };
    function add(targets, node) {
      if (node && ts.isStringLiteralLike(node) && node.text.includes('/')) targets.add(basenameOf(node.text));
    }
    function visit(node) {
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)
        add(imports.dynamic, node.arguments[0]);
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
        add(imports.static, node.moduleSpecifier);
      ts.forEachChild(node, visit);
    }
    visit(ast);
    scriptImports.set(file, imports);
    return imports;
  }
  function importsOf(file, dynamic) {
    const name = basenameOf(file);
    return [...scripts].filter(([owner, text]) =>
      owner !== file && text.includes(name) && importsIn(owner)[dynamic ? 'dynamic' : 'static'].has(name),
    ).map(([owner]) => owner);
  }

  for (const runtime of toolRuntimes) {
    const imports = importsIn(runtime);
    for (const name of [...imports.static, ...imports.dynamic])
      assertAsset('/_astro/' + name, runtime);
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
      assert.equal(importsIn(reexport).reexport, './' + basenameOf(implementation), 'Pure re-export for ' + stem);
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
  const stickerEntries = stickerTools.map(([id, stem]) => {
    const [entry, ...duplicates] = findAsset(stem, '.js');
    assert(entry && !duplicates.length, 'One lazy sticker workspace: ' + id);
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
  const qrEncoderConsumers = [qrEntry, badgeEntry].filter(Boolean);
  const qrEncoderOwners = jsOwners(source => source.includes('The amount of data is too big to be stored in a QR Code'));
  assert.equal(qrEncoderOwners.length, Number(qrEncoderConsumers.length > 0), 'One QR encoder follows its published consumers');
  if (qrEncoderOwners.length)
    assertStaticToolConsumers(qrEncoderOwners[0], qrEncoderConsumers, 'Only the QR workspaces import the encoder');
  assert.deepEqual(jsOwners(source => source.includes('invertFirst') && source.includes('onlyInvert')), qrWorkers,
    'Only the QR scan Worker ships the jsQR decoder');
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
  assert.deepEqual(jsOwners(source => source.includes('Invalid set operation in character class')), regexWorkers,
    'Only the Regex Tester Worker contains the regexpp parser');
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
  if (csvEntry) {
    const [worker] = csvWorkers;
    assert.deepEqual(jsOwners(source => source.includes(basenameOf(worker))), [csvEntry], 'Only CSV / JSON creates its same-origin Worker');
    const papaNotice = await readFile('src/tools/csv-json-converter/papaparse.NOTICE.txt');
    const [noticeAsset, ...extraNotices] = findAsset('papaparse.NOTICE', '.txt');
    if (noticeAsset) {
      assert.equal(extraNotices.length, 0);
      assert.deepEqual(jsOwners(source => source.includes(basenameOf(noticeAsset))), [csvEntry]);
      assert((await readFile(resolve(root, noticeAsset))).equals(papaNotice), 'CSV / JSON delivers the complete Papa Parse notice');
    } else {
      const inlineNotice = papaNotice.toString('base64');
      assert.deepEqual(jsOwners(source => source.includes(inlineNotice)), [csvEntry],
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
  const dateTimeOwners = [...timestampEntries, ...qrOwners];
  const sharedDateTime = dateTimeOwners.length === 2;
  const dateTimeEntries = sharedDateTime ? findAsset('TimePickerField', '.js') : dateTimeOwners;
  const dateTimeStyles = sharedDateTime ? findAsset('TimePickerField', '.css') :
    [...timestampStyles, ...qrStyles];
  assert.equal(dateTimeEntries.length, Number(dateTimeOwners.length > 0), 'Date/time picker follows its consumers');
  assert.equal(dateTimeStyles.length, dateTimeEntries.length);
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
    const zipNotice = await readNotice('src/tools/general/fflate.NOTICE.txt');
    const encodedZipNotice = zipNotice.toString('base64');
    const zipLicense = scripts.get(entry).includes(encodedZipNotice) ||
      [...scripts].some(([owner, source]) => source.includes(encodedZipNotice) && importsOf(owner, false).includes(entry)) ||
      files.some(file => /fflate\.NOTICE/.test(file) && scripts.get(entry).includes(basenameOf(file)));
    assert(zipLicense, 'Video links the shared fflate notice');
  }
  const audioPublished = published.some(tool => tool.id === 'audio-trimmer');
  if (!audioPublished) {
    assert.deepEqual(files.filter(file => /(?:AudioTrimmer|audio[.-]worker|wavesurfer)/i.test(file)),
      [], 'Audio Trimmer workspace, Worker and waveform library are absent');
    assert.deepEqual(jsOwners(source => /t4f-audio-trimmer|data-audio-trimmer/.test(source)),
      [], 'No Audio Draft implementation in a shared chunk');
  } else {
    const [entry, ...extraEntries] = findAsset('AudioTrimmer', '.js');
    const [style, ...extraStyles] = findAsset('AudioTrimmer', '.css');
    assert(entry && !extraEntries.length && style && !extraStyles.length, 'Audio owns one lazy entry and stylesheet');
    const [loader, ...extraLoaders] = importsOf(entry, true);
    assert(loader?.includes('ToolRuntime') && !extraLoaders.length && scripts.get(loader).includes(style),
      'Only ToolRuntime dynamically imports the Audio workspace and its styles');
    assert.deepEqual(importsOf(entry, false), [], 'No static import of Audio Trimmer');
    const workers = files.filter(file => /\/audio\.worker[-.][\w-]+\.js$/.test(file));
    assert.equal(workers.length, 1, 'Audio export and preview have one same-origin media Worker');
    assert.deepEqual(jsOwners(source => source.includes('t4f-audio-trimmer')), [entry], 'Only Audio Trimmer creates its own media Worker');
    assert(scripts.get(entry).includes(basenameOf(workers[0])), 'Audio Trimmer creates the emitted media Worker');
  }
  const encoderEntries = [
    ['audio-trimmer', 'AudioTrimmer'], ['video-to-audio', 'VideoToAudio'],
  ].filter(([id]) => published.some(tool => tool.id === id)).map(([, stem]) => {
    const [entry] = findAsset(stem, '.js');
    assert(entry, 'Missing audio encoding entry: ' + stem);
    return entry;
  });
  if (!encoderEntries.length) {
    assert(!files.some(file => /audio-trimmer\.NOTICE|mp3-encoder-rebuild|mediabunny-(?:mp3|flac)-encoder/.test(file)),
      'Audio encoder resources require a published consumer');
  } else {
    const workers = [...scripts.keys()].filter(file => /\.worker[.-][\w-]+\.js$/.test(file) &&
      encoderEntries.some(entry => scripts.get(entry).includes(basenameOf(file))));
    assert(encoderEntries.every(entry => workers.some(file => scripts.get(entry).includes(basenameOf(file)))),
      'Each audio encoding entry references a shipped media Worker');
    for (const codec of ['mp3', 'flac']) {
      const name = 'mediabunny-' + codec + '-encoder.worker';
      const assets = files.filter(file => new RegExp('/' + name.replace('.', '\\.') + '[-.][\\w-]+\\.js$').test(file));
      assert.equal(assets.length, 1, 'One independently replaceable codec Worker: ' + codec);
      assert.deepEqual(jsOwners(source => source.includes(basenameOf(assets[0]))), workers,
        'Only audio export Workers own the codec Worker URL: ' + codec);
      const installed = await readFile('node_modules/@mediabunny/' + codec + '-encoder/dist/bundles/' + name + '.js');
      assert(scriptBytes.get(assets[0]).equals(installed), 'Codec Worker and embedded WASM ship byte-for-byte: ' + codec);
    }
    for (const asset of ['audio-trimmer.NOTICE.txt', 'licenses/mp3-encoder-rebuild.tar.gz']) {
      const extension = extname(asset);
      const filesForAsset = findAsset(basenameOf(asset).slice(0, -extension.length), extension);
      assert.equal(filesForAsset.length, 1, 'Audio ships one local license material: ' + asset);
      assert((await readFile(resolve(root, filesForAsset[0]))).equals(await readFile('src/tools/audio-trimmer/' + asset)),
        'Audio license material is delivered intact');
      const owners = jsOwners(source => source.includes(basenameOf(filesForAsset[0])));
      assert.equal(owners.length, 1, 'Shared audio license URL: ' + asset);
      assertStaticToolConsumers(owners[0], encoderEntries, 'Only audio encoders link the license material');
    }
  }
  const colorContrastPublished = published.some(tool => tool.id === 'color-contrast');
  const colorContrastEntries = findAsset('ColorContrast', '.js');
  const colorContrastStyles = findAsset('ColorContrast', '.css');
  assert.equal(colorContrastEntries.length, Number(colorContrastPublished), 'Color Contrast lazy entry follows publication');
  assert.equal(colorContrastStyles.length, Number(colorContrastPublished), 'Color Contrast stylesheet follows publication');
  if (colorContrastPublished) {
    const [entry] = colorContrastEntries;
    const [loader, ...otherLoaders] = importsOf(entry, true);
    assert(loader && loader.includes('ToolRuntime') && !otherLoaders.length, 'Only ToolRuntime dynamically imports Color Contrast');
    assert.deepEqual(importsOf(entry, false), [], 'No static import of Color Contrast');
    assert(scripts.get(loader).includes(colorContrastStyles[0]), 'Color Contrast lazy loader includes its stylesheet');
    const notice = await readNotice(colorPickerNoticePath);
    const installedLicense = (await readFile('node_modules/react-colorful/LICENSE', 'utf8')).replace(/\r\n/g, '\n').trim();
    assert(notice.toString('utf8').replace(/\r\n/g, '\n').includes(installedLicense), 'The notice preserves the installed react-colorful MIT license');
    const emitted = findAsset('react-colorful.NOTICE', '.txt');
    assert(await noticeIsDelivered(notice, emitted),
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
  const encodedJsonNotice = jsonNotice.toString('base64');
  const inlineJsonNotice = jsOwners(source => source.includes(encodedJsonNotice));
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
    const inlineNotice = notice.toString('base64');
    assert(![...scripts.values()].some(text => text.includes(inlineNotice)), 'Unavailable CodeMirror notice stays private');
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
      const css = cssByPath.get(styles[0]);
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
  const encodedDiffNotice = diffNotice.toString('base64');
  const inlineOwners = [...scripts].filter(([, text]) => text.includes(encodedDiffNotice)).map(([file]) => file);
  assert.deepEqual([...scripts].filter(([, text]) => diffMarkers.test(text)).map(([file]) => file),
    diffEntry ? [diffEntry] : [], 'Viewer, report and Worker constructor stay in the lazy Text Diff entry');
  assert.equal(workers.length, diffEntry ? 1 : 0, 'Local diff Worker follows Text Diff publication');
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
if (files.includes('tools/pdf-merge/index.html')) {
  for (const source of ['src/tools/comic-page-organizer/pdf-lib.NOTICE.txt', 'src/tools/pdf-merge/dnd-kit.NOTICE.txt']) {
    const notice = await readNotice(source);
    const emitted = files.filter(file => file.includes(source.split('/').at(-1).replace('.txt', '')));
    const delivered = await noticeIsDelivered(notice, emitted);
    assert(delivered, `Published PDF Merge distributes the complete license: ${source}`);
  }
}
if (files.includes('tools/comic-page-organizer/index.html')) {
  const notice = await readNotice('src/tools/comic-page-organizer/pdf-lib.NOTICE.txt');
  const emitted = files.filter(file => file.includes('pdf-lib.NOTICE'));
  const hasNotice = await noticeIsDelivered(notice, emitted);
  assert(hasNotice, 'Published Comic distributes the complete PDF exporter licenses');
}
if (files.includes('tools/image-watermark/index.html')) {
  const notice = await readNotice(colorPickerNoticePath);
  const emitted = files.filter(file => file.includes('react-colorful.NOTICE'));
  const hasNotice = await noticeIsDelivered(notice, emitted);
  assert(hasNotice, 'Published Watermark distributes the complete react-colorful MIT notice');
}
if (!files.includes('tools/exif-metadata/index.html')) {
  const notice = await readNotice('src/tools/exif-metadata/exifr.NOTICE.txt');
  const encodedNotice = notice.toString('base64');
  assert(!files.some(file => /ExifMetadata|exifr\.NOTICE/.test(file)), 'Draft EXIF assets leaked');
  for (const file of files.filter(file => /\.(js|txt)$/.test(file))) {
    const bytes = scriptBytes.get(file) ?? await readNotice(resolve(root, file));
    assert(!bytes.equals(notice) && !bytes.toString().includes(encodedNotice), `Draft EXIF notice leaked: ${file}`);
  }
} else {
  const notice = await readNotice('src/tools/exif-metadata/exifr.NOTICE.txt');
  const emitted = files.filter(file => file.includes('exifr.NOTICE'));
  const hasNotice = await noticeIsDelivered(notice, emitted);
  assert(hasNotice, 'Published EXIF distributes the complete exifr MIT notice');
}
if (!files.includes('tools/palette-extractor/index.html')) {
  assert(!files.some(file => /PaletteExtractor|colorthief\.NOTICE/.test(file)), 'Draft palette asset leaked');
  const otherPickerPublished = published.some(tool => tool.id !== 'palette-extractor' && toolStyleOwners['react-colorful'].includes(tool.id));
  for (const name of ['colorthief', 'react-colorful']) {
    if (name === 'react-colorful' && otherPickerPublished) continue;
    const notice = await readNotice(name === 'react-colorful' ? colorPickerNoticePath : 'src/tools/palette-extractor/colorthief.NOTICE.txt');
    const encodedNotice = notice.toString('base64');
    assert(!files.some(file => file.includes(`${name}.NOTICE`)), `Draft-only ${name} notice asset leaked`);
    for (const file of files.filter(file => /\.(js|txt)$/.test(file))) {
      const bytes = scriptBytes.get(file) ?? await readNotice(resolve(root, file));
      assert(!bytes.equals(notice) && !bytes.toString().includes(encodedNotice), `Draft palette notice leaked: ${file}`);
    }
  }
  if (!otherPickerPublished)
    for (const [file, css] of cssByPath)
      assert(!css.includes('[data-palette-color-picker]'), `Draft picker CSS leaked: ${file}`);
} else {
  for (const name of ['colorthief', 'react-colorful']) {
    const notice = await readNotice(name === 'react-colorful' ? colorPickerNoticePath : 'src/tools/palette-extractor/colorthief.NOTICE.txt');
    const emitted = files.filter(file => file.includes(`${name}.NOTICE`));
    const hasNotice = await noticeIsDelivered(notice, emitted);
    assert(hasNotice, `Published palette distributes the complete ${name} MIT license and notice`);
  }
}
if (!files.includes('tools/image-resize-crop/index.html')) {
  for (const [file, css] of cssByPath)
    assert(!/ReactCrop__|t4f-crop-marching-ants/.test(css), `Draft crop CSS leaked: ${file}`);
  assert(!files.some(file => /crop\.NOTICE|ImageResizeCrop|CropEditor/.test(file)), 'Draft crop-specific asset leaked');
} else {
  const notice = await readFile('src/tools/image-resize-crop/crop.NOTICE.txt');
  const emittedNotice = files.filter(file => /crop\.NOTICE/.test(file));
  const hasNotice = await noticeIsDelivered(notice, emittedNotice);
  assert(hasNotice, 'Published crop distributes the complete ISC license and local modification notice');
}
// Compare discovery files with the indexable pages observed above.
for (const path of ['robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', '.well-known/security.txt', 'llms.txt'])
  assert(fileSizes.get(path) > 0, `Missing static discovery file: ${path}`);
const robots = await readFile(resolve(root, 'robots.txt'), 'utf8');
assert.equal(robots, `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap-index.xml\n`);
const index = new JSDOM(await readFile(resolve(root, 'sitemap-index.xml'), 'utf8'), { contentType: 'application/xml' }).window.document;
assert.equal(index.documentElement.localName, 'sitemapindex');
assert.equal(index.documentElement.namespaceURI, 'http://www.sitemaps.org/schemas/sitemap/0.9');
assert.deepEqual([...index.querySelectorAll('sitemap > loc')].map(node => node.textContent), [`${origin}/sitemap-0.xml`]);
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
  assert.equal(new URL(url).origin, origin);
  assert.equal(entry.querySelectorAll('loc').length, 1);
  const alternates = [...entry.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')];
  assert(alternates.every(link => link.getAttribute('rel') === 'alternate'));
  const page = indexed.get(url);
  assert.deepEqual(alternates.map(link => `${link.getAttribute('hreflang')} ${link.getAttribute('href')}`).sort(), page.alternates,
    `Sitemap alternates equal the rendered page alternates: ${page.locale} ${page.path}`);
  for (const alternate of alternates) {
    const href = alternate.getAttribute('href');
    if (new URL(href).origin === origin) assert.deepEqual(indexed.get(href)?.alternates, page.alternates, 'Same-origin alternates are reciprocal');
  }
}
const security = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(resolve(root, '.well-known/security.txt')));
assert(security.endsWith('\n') && !security.includes('\r'), 'UTF-8 security.txt has complete LF-delimited lines');
const fields = security.trimEnd().split('\n').map(line => line.split(/: (.*)/s).slice(0, 2));
assert.deepEqual(fields.map(([name]) => name), ['Contact', 'Expires', 'Preferred-Languages', 'Canonical'], 'Only the real security contact fields, without duplicates');
const securityFields = Object.fromEntries(fields);
assert.equal(securityFields.Contact, 'mailto:contact@librecosta.com');
assert.equal(securityFields['Preferred-Languages'], 'zh, en');
assert.equal(securityFields.Canonical, `${origin}/.well-known/security.txt`);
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
const expectedContentLinks = expectedContentPaths.map(path => origin + path);
assert.equal(contentLinks.length, expectedContentLinks.length + 1, 'No duplicate or missing llms.txt links');
assert.deepEqual(new Set(contentLinks), new Set([...expectedContentLinks, sourceRepositoryUrl]),
  'llms.txt lists the default-language tools, published language directories, project pages and GitHub');
assert(expectedContentLinks.every(url => indexed.has(url)), 'Regional llms.txt links match real indexable canonicals');
console.log(`Verified ${region} discovery: ${indexed.size} local HTML URLs, reciprocal hreflang, robots/Sitemap, RFC 9116 expiry/contact and llms.txt.`);
