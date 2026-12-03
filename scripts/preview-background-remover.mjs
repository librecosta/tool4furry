// Isolated DEV smoke entry using the same Lab component and asset middleware.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { backgroundRemoverDevAssets } from './background-remover-dev.mjs';
import { devOrigins } from '../src/config/dev-origins.mjs';

const requireFromAstro = createRequire(import.meta.resolve('astro'));
const { build, preview } = await import(pathToFileURL(requireFromAstro.resolve('vite')).href);

const input = new URL('../.local/background-remover-preview/', import.meta.url);
await mkdir(input, { recursive: true });
await writeFile(new URL('index.html', input), `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
    <title>Background Remover · DEV</title></head>
  <body><main id="preview"></main>
    <script type="module">
      import { createElement } from 'react';
      import { createRoot } from 'react-dom/client';
      import BackgroundRemovalLab from '../../src/lab/BackgroundRemovalLab.tsx';
      createRoot(document.getElementById('preview')).render(createElement(BackgroundRemovalLab, { locale: 'en' }));
    </script>
  </body>
</html>
`);

const config = {
  root: fileURLToPath(input),
  configFile: false,
  publicDir: false,
  appType: 'mpa',
  worker: { format: 'es' },
};
await build(config);
const origin = new URL(devOrigins.global);
const server = await preview({
  ...config,
  preview: { host: origin.hostname, port: Number(origin.port), strictPort: true },
  plugins: [{
    name: backgroundRemoverDevAssets.name,
    configurePreviewServer: backgroundRemoverDevAssets.configureServer,
  }],
});
server.printUrls();
