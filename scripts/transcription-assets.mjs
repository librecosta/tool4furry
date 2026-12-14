import { createReadStream } from 'node:fs';
import { copyFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acquireModel, packageAsset, partBytes } from './model-assets.mjs';

const sources = fileURLToPath(new URL('../.local/asr-sources/', import.meta.url));
const tool = fileURLToPath(new URL('../src/tools/audio-video-to-text/', import.meta.url));
const base = {
  name: 'ggml-base-q5_1.bin',
  url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base-q5_1.bin',
  sha256: '422f1ae452ade6f30a004d7e5c6a43195e4433bc370bf23fac9cc591f01a8898',
};
const runtimeHash = '156774eecbbc01f2608862909e240055686d414a95f48f21e31f4151ef2422d7';

async function whisper(output) {
  const source = await acquireModel(sources, base, 59_707_625);
  const model = await packageAsset(output, source, base.name, base.sha256, partBytes);
  const runtime = await packageAsset(output, join(tool, 'vendor/main.js.snapshot'), 'main.js', runtimeHash);
  await copyFile(join(tool, 'vendor/NOTICE.txt'), join(output, 'NOTICE.txt'));
  await copyFile(join(tool, 'whisper.js'), join(output, 'whisper.js'));
  return { model, runtime: runtime.sha256 };
}

export async function publishTranscriptionAssets(dir) {
  const output = fileURLToPath(new URL('__asr/', dir));
  const manifest = await whisper(output);
  await writeFile(join(output, 'whisper.json'), JSON.stringify(manifest));
}

const page = /^\/(?:[\w-]+\/)?tools\/audio-video-to-text\/?(?:\?|$)/;
const worker = '/_astro/transcribe.worker-';

function isolate(path, res) {
  if (page.test(path)) {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  } else if (path === '/__asr/whisper.js' || path === '/src/tools/audio-video-to-text/transcribe.worker.ts'
    || path.startsWith(worker)) {
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  }
}

// Astro static preview strips user Vite plugins. Returning the unchanged URL
// from bypass lets Vite serve the built file locally, without a proxy target.
const previewHeaders = {
  bypass(req, res) {
    const path = req.url.split('?')[0];
    isolate(path, res);
    if (path === '/__asr/whisper.json') res.setHeader('Cache-Control', 'no-store');
    if (path === '/__asr/whisper.js') res.setHeader('Cache-Control', 'no-cache');
    if (path.startsWith('/__asr/immutable/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return req.url;
  },
};

export const transcriptionPreview = {
  proxy: { [page.source]: previewHeaders, [worker]: previewHeaders, '/__asr/': previewHeaders },
};

export function transcriptionAssets(region) {
  const output = fileURLToPath(new URL('../.local/asr-dev/' + region, import.meta.url));
  const files = new Set();
  let manifest;
  async function prepare() {
    const data = await whisper(output);
    files.add('whisper.js');
    files.add('NOTICE.txt');
    for (const part of data.model.parts) files.add(part.path);
    files.add('immutable/' + data.runtime + '/main.js');
    return JSON.stringify(data);
  }
  return {
    name: 'transcription-assets',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        isolate(req.url.split('?')[0], res);
        next();
      });
      server.middlewares.use('/__asr/', async (req, res, next) => {
        const path = req.url.split('?')[0].slice(1);
        if (req.socket.remoteAddress !== '127.0.0.1' && req.socket.remoteAddress !== '::1')
          return res.writeHead(403).end();
        try {
          if (path === 'whisper.json') {
            manifest ??= prepare();
            res.setHeader('Cache-Control', 'no-store');
            res.setHeader('Content-Type', 'application/json');
            res.end(await manifest);
            return;
          }
          if (!files.has(path)) return res.writeHead(404).end();
          const file = join(output, path);
          const type = path.endsWith('.js') ? 'text/javascript'
            : path.endsWith('.txt') ? 'text/plain; charset=utf-8' : 'application/octet-stream';
          res.writeHead(200, {
            'Content-Type': type, 'Content-Length': (await stat(file)).size,
            'Cache-Control': path.startsWith('immutable/') ? 'public, max-age=31536000, immutable' : 'no-store',
          });
          const stream = createReadStream(file);
          res.on('close', () => stream.destroy());
          stream.on('error', () => res.destroy()).pipe(res);
        } catch (error) {
          manifest = undefined;
          next(error);
        }
      });
    },
  };
}
