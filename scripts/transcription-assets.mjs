import { createReadStream, existsSync } from 'node:fs';
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acquireModel, digest, packageAsset, partBytes } from './model-assets.mjs';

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

// The production hook has no access path to the unapproved Sherpaw package.
export async function publishTranscriptionAssets(dir) {
  const output = fileURLToPath(new URL('__asr/', dir));
  const manifest = await whisper(output);
  await writeFile(join(output, 'whisper.json'), JSON.stringify(manifest));
}

// Local evaluation only. Never download or publish the prebuilt ASR runtime.
const local = join(sources, 'sherpaw');
export const localZipformer = existsSync(join(local, 'prebuilt/asr.wasm'));
const sherpaw = {
  'index.js': 'ecf01608ea7b3a2b08d26c6d86581ad4384d8f712e33c6a304a7fc1cf88b8506',
  'tokens-wFJ0vjND.js': 'be7f117999d459d6f2e3f215491c239c0360fa825e1d1786a2f0f01ffa7dcba3',
  'asr-B3QtWJoU.js': 'c247f53a86fb4d253e3f51e2e5698a7c96195043a6c775d68dc5a1bb925cc2ab',
  'prebuilt/asr.wasm': 'e0dbc36b03561a45a0e41d9da7f4974ceaf4c550cec5a9b8ea50cef84a2f4f43',
};
async function zipformer(output) {
  const runtime = 'immutable/' + sherpaw['prebuilt/asr.wasm'] + '/';
  for (const [file, sha256] of Object.entries(sherpaw)) {
    const target = join(output, runtime, file);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(local, file), target);
    if ((await digest(target)).sha256 !== sha256) throw new Error('Unexpected Sherpaw asset: ' + file);
  }
  const model = await packageAsset(output, join(local, 'model.int8.onnx'), 'model.int8.onnx',
    '68c9c943840f7d9cf3e8a4970ba50f404feb5277f611fa82b7e72267786fa84a', partBytes);
  const tokens = await packageAsset(output, join(local, 'tokens.txt'), 'tokens.txt',
    '6fed8c6c248516f38e7faa19404b57413e8ce259f1cbc1fa4aebc86eac32fdfd');
  return { model, tokens, runtime };
}

function isolate(req, res, next) {
  const path = req.url.split('?')[0];
  if (/^\/(?:[\w-]+\/)?tools\/audio-video-to-text\/?$/.test(path)) {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  } else if (path === '/__asr/whisper.js' || path === '/src/tools/audio-video-to-text/transcribe.worker.ts'
    || path.startsWith('/_astro/transcribe.worker-')) {
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  }
  next();
}

export function transcriptionAssets(region) {
  const output = fileURLToPath(new URL('../.local/asr-dev/' + region, import.meta.url));
  const files = new Set();
  const manifests = new Map();
  async function prepare(name) {
    const data = await (name === 'whisper' ? whisper(output) : zipformer(output));
    for (const asset of [data.model, data.tokens]) {
      for (const part of asset?.parts ?? []) files.add(part.path);
    }
    if (name === 'whisper') {
      files.add('immutable/' + data.runtime + '/main.js');
      files.add('whisper.js');
      files.add('NOTICE.txt');
    } else {
      for (const file of Object.keys(sherpaw))
        files.add(data.runtime + file);
    }
    return JSON.stringify(data);
  }
  return {
    name: 'transcription-assets',
    apply: 'serve',
    configurePreviewServer(server) {
      server.middlewares.use(isolate);
    },
    configureServer(server) {
      server.middlewares.use(isolate);
      server.middlewares.use('/__asr/', async (req, res, next) => {
        const path = req.url.split('?')[0].slice(1);
        if (req.socket.remoteAddress !== '127.0.0.1' && req.socket.remoteAddress !== '::1')
          return res.writeHead(403).end();
        try {
          if (path === 'whisper.json' || (localZipformer && path === 'zipformer.json')) {
            const name = path.split('.')[0];
            if (!manifests.has(name)) manifests.set(name, prepare(name));
            res.setHeader('Cache-Control', 'no-store');
            res.setHeader('Content-Type', 'application/json');
            res.end(await manifests.get(name));
            return;
          }
          if (!files.has(path)) return res.writeHead(404).end();
          const file = join(output, path);
          const type = path.endsWith('.js') ? 'text/javascript' : path.endsWith('.wasm') ? 'application/wasm'
            : path.endsWith('.txt') ? 'text/plain; charset=utf-8' : 'application/octet-stream';
          res.writeHead(200, {
            'Content-Type': type, 'Content-Length': (await stat(file)).size,
            'Cache-Control': path.startsWith('immutable/') ? 'public, max-age=31536000, immutable' : 'no-store',
          });
          const stream = createReadStream(file);
          res.on('close', () => stream.destroy());
          stream.on('error', () => res.destroy()).pipe(res);
        } catch (error) {
          manifests.delete(path.split('.')[0]);
          next(error);
        }
      });
    },
  };
}
