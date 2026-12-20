import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import { assertLocaleConfiguration, parseRegion, regions } from './src/config/region.ts';
import { tools } from './src/tools/registry.ts';
import { assertToolLoaderContract, toolAvailabilityConstant, toolBuildDefines } from './src/tools/build-availability.ts';
import { getPageLocalePreview } from './src/config/locale-preview.ts';
import { locales } from './src/i18n/locale-registry.ts';
import { localeFontDelivery } from './scripts/locale-fonts.mjs';
import { scopedToolStyles, toolStyleOwners } from './scripts/tool-style-scope.mjs';
import { publishTranscriptionAssets, transcriptionAssets, transcriptionPreview } from './scripts/transcription-assets.mjs';
import { backgroundRemoverDevAssets } from './scripts/background-remover-dev.mjs';
import { acquireBirefnet, packageRemovalAssets, removalAssetPrefix } from './scripts/background-remover-package.mjs';

assertLocaleConfiguration();
const region = parseRegion(process.env.SITE_REGION);
const selectedLocale = process.env.SITE_LOCALE_PREVIEW;
const isolatedPreview = getPageLocalePreview(region, false, selectedLocale);
const cacheKey = selectedLocale ? `${region}-${selectedLocale}` : region;
const fontProfiles = preview =>
  [...regions[region].publishedLocales, ...(preview?.locales ?? [])].map(locale => locales[locale].fontProfile);
const localeFonts = localeFontDelivery(fontProfiles(isolatedPreview), fontProfiles(getPageLocalePreview(region, true)));
const toolDefines = toolBuildDefines(tools, region);
const removalModelsAvailable = ['background-remover', 'telegram-sticker-maker', 'fursona-badge-workshop']
  .some(id => toolDefines[toolAvailabilityConstant(id)] === 'true');
const objectModelAvailable = toolDefines[toolAvailabilityConstant('image-object-remover')] === 'true';
const removalRuntimeAvailable = removalModelsAvailable ||
  toolDefines[toolAvailabilityConstant('discord-to-telegram-sticker')] === 'true';
assertToolLoaderContract(tools, readFileSync(new URL('./src/tools/loaders.ts', import.meta.url), 'utf8'));

function guardTranslationProjection(worker = false) {
  return {
    name: worker ? 'worker-translation-projection' : 'client-translation-projection',
    apply: 'build',
    applyToEnvironment: environment => worker || environment.name === 'client',
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        for (const id of Object.keys(chunk.modules)) {
          const source = id.replaceAll('\\', '/').split('?')[0];
          if (!removalRuntimeAvailable &&
              /\/src\/tools\/background-remover\/(?!definition\.ts$)|\/node_modules\/onnxruntime-web\//.test(source))
            this.error('Background removal runtime without a published consumer in ' + chunk.fileName + ': ' + source);
          if (/\/src\/(?:i18n\/(?:resources(?:\.ts|\/)|messages\.ts$|tool-messages\.ts$)|site\/(?:localized\/|(?:[\w-]+-content|catalog-copy|role-labels)\.ts$))/.test(source))
            this.error('Build-only language data in ' + chunk.fileName + ': ' + source);
        }
      }
    },
  };
}

const scopeToolStyles = {
  name: 'scope-tool-styles',
  hooks: {
    // Astro collects styles for the entire dynamic [slug] route. Keep the
    // emitted stylesheets and Vite preload graph, but scope their first-paint links.
    'astro:build:done': async ({ dir, pages }) => {
      const styles = await scopedToolStyles(dir);
      await Promise.all(pages.map(async ({ pathname }) => {
        const slug = pathname.match(/(?:^|\/)tools\/([^/]+)\/?$/)?.[1];
        const tool = tools.find(tool => tool.slug === slug);
        if (!tool) return;
        const destination = new URL(pathname.replace(/^\/|\/$/g, '') + '/index.html', dir);
        const html = await readFile(destination, 'utf8');
        const headEnd = html.indexOf('</head>');
        const head = html.slice(0, headEnd);
        const scoped = head.replace(
          /<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)">/g,
          (link, path) => {
            const stem = styles.get(path);
            return !stem || toolStyleOwners[stem].includes(tool.id) ? link : '';
          },
        );
        if (scoped !== head) await writeFile(destination, scoped + html.slice(headEnd));
      }));
    },
  },
};

const deploymentFiles = {
  name: 'deployment-files',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (region === 'global')
        await copyFile(new URL('./deploy/cloudflare/_headers', import.meta.url), new URL('_headers', dir));

      if (toolDefines[toolAvailabilityConstant('audio-video-to-text')] === 'true')
        await publishTranscriptionAssets(dir);

      const key = process.env.INDEXNOW_KEY;
      if (!key) return;
      if (!/^[a-f0-9]{32}$/i.test(key)) throw new Error('INDEXNOW_KEY must contain 32 hexadecimal characters.');
      await writeFile(new URL(`${key}.txt`, dir), key, 'utf8');
    },
  },
};

const backgroundRemoverDelivery = {
  name: 'background-remover-delivery',
  hooks: {
    'astro:build:start': async () => { if (removalModelsAvailable) birefnetPath = await acquireBirefnet(); },
    'astro:build:done': ({ dir }) =>
      packageRemovalAssets(fileURLToPath(new URL(removalAssetPrefix, dir)), birefnetPath, objectModelAvailable),
  },
};
let birefnetPath;

export default defineConfig({
  output: 'static',
  site: regions[region].origin,
  outDir: selectedLocale ? `./.local/i18n-preview/${selectedLocale}` : `./dist/${region}`,
  cacheDir: `./node_modules/.astro/${cacheKey}`,
  build: { inlineStylesheets: 'never' },
  integrations: [
    react(),
    scopeToolStyles,
    localeFonts.integration,
    ...(removalModelsAvailable || objectModelAvailable ? [backgroundRemoverDelivery] : []),
    ...(!selectedLocale ? [deploymentFiles] : []),
  ],
  vite: {
    preview: transcriptionPreview,
    // Audio export loads the selected encoder from a module Worker.
    worker: { format: 'es', plugins: () => [guardTranslationProjection(true)] },
    // Discover lazy worker/editor dependencies before users begin work in DEV;
    // late optimizer discovery can reload a workspace or invalidate module URLs.
    // Prebundling does not preload it in the browser or change the production graph.
    optimizeDeps: {
      include: ['hash-wasm', '@codemirror/state', '@codemirror/view', '@codemirror/commands', 'diff',
        'mediabunny', 'wavesurfer.js', 'wavesurfer.js/dist/plugins/regions.js', 'wavesurfer.js/dist/plugins/timeline.js',
        '@mediabunny/mp3-encoder', '@mediabunny/flac-encoder', 'imagetracerjs', 'apng-js', 'gifuct-js'],
      exclude: ['@jsquash/avif/codec/enc/avif_enc.js', '@jsquash/avif/meta.js'],
    },
    // Vite discovers dynamic imports before cross-module status checks fold away.
    // This is a projection of Registry metadata, never a second release setting.
    define: {
      ...toolDefines,
      'import.meta.env.T4F_LOCALE_PREVIEW': JSON.stringify(selectedLocale ?? ''),
    },
    cacheDir: `./node_modules/.vite/${cacheKey}`,
    server: {
      strictPort: true,
      // Both DEV processes watch sources. Generated builds and local evidence are not HMR inputs.
      watch: { ignored: ['**/.local/**', '**/dist/**'] },
      // Keep Vite's default restrictions and serve local model assets only through their DEV route.
      fs: { deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/.local/**'] },
    },
    plugins: [
      localeFonts.vite,
      backgroundRemoverDevAssets,
      transcriptionAssets(region),
      {
        // Keep PDF.js byte-for-byte intact, with a fresh URL that serves as JavaScript on both hosts.
        name: 'pdf-worker-extension',
        apply: 'build',
        outputOptions(options) {
          const original = options.assetFileNames;
          options.assetFileNames = asset => {
            if (asset.names.includes('pdf.worker.min.mjs')) return '_astro/pdf.worker.[hash].js';
            return typeof original === 'function' ? original(asset) : original;
          };
        },
      },
      {
        // The shared icon map is imported by the site shell in both builds.
        name: 'exclude-unavailable-tool-icons',
        apply: 'build',
        enforce: 'pre',
        resolveId(source) {
          const tool = source.match(/(?:^|\/)assets\/tool-icons\/([a-z0-9-]+)-(?:32|128)\.png\?url&no-inline$/)?.[1];
          if (tool && toolDefines[toolAvailabilityConstant(tool)] === 'false')
            return '\0unavailable-tool-icon';
        },
        load(id) {
          if (id === '\0unavailable-tool-icon') return 'export default "";';
        },
      },
      guardTranslationProjection(),
      {
        // Assert module ownership even when the bundler merges an experiment into a shared chunk.
        name: 'guard-image-fusion-lab',
        apply: 'build',
        generateBundle(_, bundle) {
          for (const chunk of Object.values(bundle)) {
            if (chunk.type !== 'chunk') continue;
            for (const id of Object.keys(chunk.modules)) {
              if (id.replaceAll('\\', '/').includes('/src/lab/image-fusion/'))
                this.error('Image Fusion Lab leaked into ' + chunk.fileName + ': ' + id);
            }
          }
        },
      },
      {
        // Astro scans islands even when getStaticPaths() is empty. Do not emit
        // the unused Lab hydration entry into either production artifact.
        name: 'exclude-lab-client-entry',
        apply: 'build',
        applyToEnvironment: (environment) => environment.name === 'client',
        options(options) {
          if (!Array.isArray(options.input))
            throw new Error('Expected Astro client entry array');
          return {
            ...options,
            input: options.input.filter(
              (id) =>
                !id.replaceAll('\\', '/').endsWith('/src/lab/LabRuntime.tsx'),
            ),
          };
        },
        generateBundle(_, bundle) {
          for (const item of Object.values(bundle)) {
            const sources = item.type === 'chunk' ? Object.keys(item.modules) : item.originalFileNames ?? [];
            for (const id of sources) {
              if (/(?:^|\/)src\/lab\//.test(id.replaceAll('\\', '/')))
                this.error('DEV Lab resource leaked into ' + item.fileName + ': ' + id);
            }
          }
        },
      },
      {
        // Check actual emitted client modules, including dependencies merged into shared chunks.
        name: 'guard-private-tool-resources',
        apply: 'build',
        applyToEnvironment: environment => environment.name === 'client',
        generateBundle: {
          order: 'post',
          handler(_, bundle) {
            const qrAvailable = toolDefines['import.meta.env.T4F_TOOL_QR_CODE_GENERATOR_AVAILABLE'] === 'true';
            const badgeAvailable = toolDefines['import.meta.env.T4F_TOOL_FURSONA_BADGE_WORKSHOP_AVAILABLE'] === 'true';
            const audioAvailable = toolDefines['import.meta.env.T4F_TOOL_AUDIO_TRIMMER_AVAILABLE'] === 'true';
            const videoAvailable = toolDefines['import.meta.env.T4F_TOOL_VIDEO_FRAME_EXTRACTOR_AVAILABLE'] === 'true';
            const markdownAvailable = toolDefines['import.meta.env.T4F_TOOL_MARKDOWN_EDITOR_AVAILABLE'] === 'true';
            const codeImageAvailable = toolDefines['import.meta.env.T4F_TOOL_CODE_IMAGE_GENERATOR_AVAILABLE'] === 'true';
            const svgConverterAvailable = toolDefines['import.meta.env.T4F_TOOL_SVG_CONVERTER_AVAILABLE'] === 'true';
            const regexAvailable = toolDefines['import.meta.env.T4F_TOOL_REGEX_TESTER_AVAILABLE'] === 'true';
            const uuidAvailable = toolDefines['import.meta.env.T4F_TOOL_UUID_GENERATOR_AVAILABLE'] === 'true';
            const audioPrivate = /\/(?:src\/tools\/audio-trimmer\/(?!definition\.ts$|audio-trimmer\.NOTICE\.txt|licenses\/)|node_modules\/wavesurfer\.js\/)/;
            const qrPrivate = /(?:^|\/)(?:src\/tools\/qr-code-generator\/(?!definition\.ts$)|node_modules\/(?:qrcode|jsqr)\/)/;
            const qrShared = /\/(?:src\/tools\/qr-code-generator\/(?:content\/|engines\/|finders\/|matrix\/|recipe\/|rendering\/|styles\/|(?:background|labels)\.ts$|qrcode\.NOTICE\.txt$)|node_modules\/qrcode\/)/;
            const badgePrivate = /\/(?:src\/tools\/fursona-badge-workshop\/(?!definition\.ts$)|node_modules\/three\/)/;
            const markdownPrivate = /\/(?:src\/tools\/markdown-editor\/(?!definition\.ts$)|node_modules\/(?:@codemirror\/lang-markdown|@lezer\/markdown|dompurify|marked|katex)\/)/;
            const codeImagePrivate = /\/(?:src\/(?:tools\/code-image-generator\/(?!definition\.ts$)|assets\/code-image-presets\/)|node_modules\/(?:@shikijs|@fontsource\/(?:jetbrains-mono|fira-code|ibm-plex-mono)|tm-grammars|oniguruma-to-es|oniguruma-parser)\/)/;
            const svgConverterPrivate = /\/(?:src\/tools\/svg-converter\/(?!definition\.ts$)|node_modules\/(?:imagetracerjs|css-tree|@codemirror\/lang-xml|@lezer\/xml)\/)/;
            const sourcePath = id => id.replaceAll('\\', '/').split('?')[0];
            const creativePath = /(?:^|\/)src\/(?:assets\/creative|ui\/creative-assets)\//;
            const emitted = new Set(Object.values(bundle).flatMap(item => item.type === 'chunk' ? Object.keys(item.modules) : []));
            const publishedOwners = new Set(tools.filter(tool => tool.status === 'published' && tool.regions.includes(region)).map(tool => tool.id));
            const audioEncoding = audioAvailable || publishedOwners.has('video-to-audio');
            const mediaAvailable = audioEncoding || publishedOwners.has('audio-video-to-text') || videoAvailable || publishedOwners.has('telegram-sticker-maker') ||
              publishedOwners.has('discord-to-telegram-sticker');
            const creativeModules = [...emitted].filter(id => creativePath.test(sourcePath(id)));
            const qrWorkspaces = [
              ...(qrAvailable ? ['QrStudio'] : []),
              ...(badgeAvailable ? ['FursonaBadgeWorkshop'] : []),
            ];
            const chunkImporters = new Map();
            for (const chunk of Object.values(bundle)) {
              if (chunk.type !== 'chunk') continue;
              for (const dependency of chunk.imports) {
                const parents = chunkImporters.get(dependency) ?? [];
                parents.push(chunk.fileName);
                chunkImporters.set(dependency, parents);
              }
            }
            const ownedBy = (file, workspaces, seen = new Set()) => {
              if (seen.has(file)) return true;
              if (workspaces.some(stem => file.startsWith('_astro/' + stem + '.'))) return true;
              seen.add(file);
              const parents = chunkImporters.get(file) ?? [];
              return parents.length > 0 && parents.every(parent => ownedBy(parent, workspaces, seen));
            };
            const hasPublishedOwner = (id, seen) => {
              if (seen.has(id)) return false;
              seen.add(id);
              const owner = sourcePath(id).match(/\/src\/tools\/([^/]+)\//)?.[1];
              if (owner && publishedOwners.has(owner)) return true;
              const module = this.getModuleInfo(id);
              return [...(module?.importers ?? []), ...(module?.dynamicImporters ?? [])]
                .some(parent => emitted.has(parent) && hasPublishedOwner(parent, seen));
            };
            for (const id of creativeModules)
              if (!hasPublishedOwner(id, new Set()))
                this.error('Creative collection module without a published consumer: ' + id);
            for (const item of Object.values(bundle))
              if (item.type === 'asset' && item.originalFileNames?.some(path => creativePath.test(sourcePath(path))) && !creativeModules.length)
                this.error('Creative collection asset without a published consumer: ' + item.fileName);
            for (const chunk of Object.values(bundle)) {
              if (chunk.type === 'asset') {
                if (!qrAvailable && (/qr-scan\.worker[.-]/i.test(chunk.fileName) ||
                    chunk.originalFileNames?.some(id => qrPrivate.test(sourcePath(id)) &&
                      !(badgeAvailable && qrShared.test(sourcePath(id)))))) {
                  this.error('Draft QR asset in ' + chunk.fileName);
                }
                continue;
              }
              for (const id of Object.keys(chunk.modules)) {
                const source = sourcePath(id);
                if (markdownPrivate.test(source) &&
                    (!markdownAvailable || !/(?:^|\/)(?:MarkdownEditor|math-preview|katex|highlight)\.[\w-]+\.js$/.test(chunk.fileName))) {
                  this.error('Markdown private module in ' + chunk.fileName + ': ' + source);
                }
                if (!markdownAvailable && !svgConverterAvailable && source.includes('/node_modules/@codemirror/search/')) {
                  this.error('CodeMirror search module without an available consumer: ' + source);
                }
                if (!videoAvailable && /\/src\/tools\/video-frame-extractor\/(?!definition\.ts$)/.test(source)) {
                  this.error('Video Frame Extractor Draft implementation in ' + chunk.fileName + ': ' + source);
                }
                if (!codeImageAvailable && codeImagePrivate.test(source)) {
                  this.error('Code Image Generator Draft module in ' + chunk.fileName + ': ' + source);
                }
                if (!svgConverterAvailable && svgConverterPrivate.test(source)) {
                  this.error('SVG Converter Draft module in ' + chunk.fileName + ': ' + source);
                }
                if (!regexAvailable && /\/(?:src\/tools\/regex-tester\/(?!definition\.ts$)|node_modules\/@eslint-community\/regexpp\/)/.test(source)) {
                  this.error('Regex Tester Draft module in ' + chunk.fileName + ': ' + source);
                }
                if (!uuidAvailable && /\/(?:src\/tools\/uuid-generator\/(?!definition\.ts$)|node_modules\/uuid\/)/.test(source)) {
                  this.error('UUID Generator Draft module in ' + chunk.fileName + ': ' + source);
                }
                if ((!mediaAvailable && source.includes('/node_modules/mediabunny/')) ||
                    (!audioEncoding && source.includes('/node_modules/@mediabunny/'))) {
                  this.error('Media dependency without a published consumer in ' + chunk.fileName + ': ' + source);
                }
                if (!audioAvailable && audioPrivate.test(source)) {
                  this.error('Audio Trimmer Draft implementation in ' + chunk.fileName + ': ' + source);
                }
                if (qrPrivate.test(source) && (qrShared.test(source)
                  ? !ownedBy(chunk.fileName, qrWorkspaces)
                  : !qrAvailable || !chunk.fileName.startsWith('_astro/QrStudio.'))) {
                  this.error('QR private implementation in ' + chunk.fileName + ': ' + source);
                }
                if (badgePrivate.test(source) && !badgeAvailable) {
                  this.error('Draft Badge Workshop implementation in ' + chunk.fileName + ': ' + source);
                }
              }
            }
          },
        },
      },
    ],
  },
});
