import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile, mkdir, open, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import { removalAssetBytes } from '../src/tools/background-remover/asset-sizes.mjs';

const ort = new URL('../node_modules/onnxruntime-web/', import.meta.url);
const licenses = new URL('../src/tools/background-remover/licenses/', import.meta.url);
const cache = fileURLToPath(new URL('../.local/background-remover-sources/', import.meta.url));
export const removalAssetPrefix = '__background-remover';
export const maxFileBytes = 25_000_000;
const partBytes = 16 * 1024 * 1024;
const runtimeVersion = '1.31.1';
const hash = () => createHash('sha256');
const hex = bytes => hash().update(bytes).digest('hex');

const modelSources = {
  u2netp: {
    name: 'u2netp.onnx',
    sha256: '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8',
    // Local research identity. Add a versioned URL after provenance and distribution review.
    url: null,
  },
  birefnet: {
    name: 'model_fp16.onnx',
    sha256: 'eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516',
    url: 'https://huggingface.co/studioludens/birefnet-lite-512/resolve/962e67969ec6acec9c19fab76acee4f5e22e990c/onnx/model_fp16.onnx',
  },
};

const runtimeHashes = {
  wasm: [
    'c21d9c326d453a4a61398270c804d5979e118540597cb0c07f7b3d64e6098234',
    '30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3',
    '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d',
  ],
  webgpu: [
    '329cd956772397a1aedd668e911195d39afefb182f6fc14aafa4f08ac8d8f379',
    '59cf781530e1a16df2a291d78798e3ec1152467edaec402d6f9599d85047c302',
    'ca319e9539cd0f1e291cf56074760121eaf39650f5dbf84b6e52c07f4b2944ec',
  ],
};

const noticeFiles = [
  'NOTICE.txt', 'u2net-upstream-apache-2.0.txt', 'birefnet-studio-mit.txt',
  'onnxruntime-web-1.31.1-MIT.txt', 'onnxruntime-web-1.31.1-ThirdPartyNotices.txt',
];

async function digest(path, aggregate) {
  const sha256 = hash();
  let bytes = 0;
  for await (const chunk of createReadStream(path)) {
    bytes += chunk.length;
    sha256.update(chunk);
    aggregate?.update(chunk);
  }
  return { bytes, sha256: sha256.digest('hex') };
}

async function packageAsset(output, source, name, expectedSha256) {
  const { bytes, sha256 } = await digest(source);
  if (bytes === 0 || sha256 !== expectedSha256) {
    throw new Error('Unexpected source bytes: ' + source);
  }

  const directory = 'immutable/' + sha256;
  await mkdir(join(output, directory), { recursive: true });
  const parts = [];
  const rebuilt = hash();
  let rebuiltBytes = 0;
  const sourceFile = bytes < maxFileBytes ? null : await open(source, 'r');
  try {
    const stride = sourceFile ? partBytes : bytes;
    for (let offset = 0; offset < bytes; offset += stride) {
      const length = Math.min(stride, bytes - offset);
      const part = partName(name, sourceFile ? parts.length : undefined);
      const path = directory + '/' + part;
      const destination = join(output, path);
      const temporary = destination + '.' + process.pid + '.tmp';
      let expected = sha256;
      if (sourceFile) {
        const buffer = Buffer.allocUnsafe(length);
        let filled = 0;
        while (filled < length) {
          const { bytesRead } = await sourceFile.read(buffer, filled, length - filled, offset + filled);
          if (!bytesRead) throw new Error('Short source read: ' + source);
          filled += bytesRead;
        }
        expected = hex(buffer);
        await writeFile(temporary, buffer);
      } else {
        await copyFile(source, temporary);
      }
      const actual = await digest(temporary, rebuilt);
      if (actual.bytes !== length || actual.bytes >= maxFileBytes || actual.sha256 !== expected) {
        throw new Error('Invalid static asset: ' + path);
      }
      await rename(temporary, destination);
      parts.push({ path, ...actual });
      rebuiltBytes += actual.bytes;
    }
  } finally {
    await sourceFile?.close();
  }
  if (rebuiltBytes !== bytes || rebuilt.digest('hex') !== sha256 || (await stat(source)).size !== bytes) {
    throw new Error('Reassembly differs from source: ' + source);
  }
  return { bytes, sha256, parts };
}

function partName(name, index) {
  return index === undefined ? name : name + '.part-' + String(index).padStart(2, '0') + '.bin';
}

export async function acquireReleaseModels() {
  for (const [id, source] of Object.entries(modelSources)) {
    if (!source.url) throw new Error('Missing approved production model URL for Background Remover: ' + id);
  }
  await mkdir(cache, { recursive: true });
  const paths = {};
  for (const [id, { name, sha256, url }] of Object.entries(modelSources)) {
    const path = join(cache, sha256 + '-' + name);
    const cached = await stat(path).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (!cached) {
      const temporary = path + '.' + process.pid + '.tmp';
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
        if (!response.ok || !response.body) throw new Error(`HTTP ${response.status} fetching ${url}`);
        await pipeline(response.body, createWriteStream(temporary, { flags: 'wx' }));
        await verifyModel(id, temporary);
        await rename(temporary, path);
      } finally {
        await rm(temporary, { force: true });
      }
    }
    await verifyModel(id, path);
    paths[id] = path;
  }
  return paths;
}

async function verifyModel(id, path) {
  assert.deepEqual(await digest(path), {
    bytes: removalAssetBytes.models[id], sha256: modelSources[id].sha256,
  }, 'Model size or SHA-256 differs from its pinned identity: ' + id);
}

function runtimeFiles(backend) {
  const stem = 'ort-wasm-simd-threaded' + (backend === 'wasm' ? '' : '.asyncify');
  return ['ort.' + backend + '.min.mjs', stem + '.mjs', stem + '.wasm'];
}

export async function packageRemovalAssets(output, { modelDirectory, releaseModels }) {
  const { version } = JSON.parse(await readFile(new URL('package.json', ort), 'utf8'));
  assert.equal(version, runtimeVersion, 'Unexpected ONNX Runtime Web version');
  const models = {};
  for (const [id, { name, sha256 }] of Object.entries(modelSources)) {
    models[id] = await packageAsset(output, releaseModels?.[id] ?? join(modelDirectory, name), name, sha256);
    assert.equal(models[id].bytes, removalAssetBytes.models[id], 'Update the model resource size: ' + id);
  }

  const runtime = {};
  for (const [backend, hashes] of Object.entries(runtimeHashes)) {
    const [module, factory, wasm] = await Promise.all(runtimeFiles(backend).map((name, index) =>
      packageAsset(output, fileURLToPath(new URL('dist/' + name, ort)), name, hashes[index])));
    assert.equal(module.bytes + factory.bytes + wasm.bytes, removalAssetBytes.runtime[backend], 'Update the runtime resource size: ' + backend);
    runtime[backend] = { module: module.parts[0], factory: factory.parts[0], wasm };
  }

  if (releaseModels) {
    await mkdir(join(output, 'licenses'));
    await Promise.all(noticeFiles.map(file => copyFile(new URL(file, licenses), join(output, 'licenses', file))));
  }
  // Publish the manifest only after its content-addressed files pass verification.
  const temporary = join(output, 'manifest.' + process.pid + '.tmp');
  await writeFile(temporary, JSON.stringify({ runtimeVersion, models, runtime }, null, 2) + '\n');
  await rename(temporary, join(output, 'manifest.json'));
  const pieces = [...Object.values(models).flatMap(asset => asset.parts),
    ...Object.values(runtime).flatMap(asset => [asset.module, asset.factory, ...asset.wasm.parts])];
  console.log(`Verified ${pieces.length} Background Remover assets. Largest file: ${Math.max(...pieces.map(part => part.bytes))} bytes.`);
}

export async function verifyRemovalAssets(output) {
  const manifest = JSON.parse(await readFile(join(output, 'manifest.json'), 'utf8'));
  assert.equal(manifest.runtimeVersion, runtimeVersion);
  assert.deepEqual(Object.keys(manifest.models), Object.keys(modelSources));
  assert.deepEqual(Object.keys(manifest.runtime), Object.keys(runtimeHashes));
  const expected = new Set(['manifest.json']);

  async function verifyAsset(asset, name, sha256, bytes) {
    const split = bytes >= maxFileBytes;
    const stride = split ? partBytes : bytes;
    assert.equal(asset.parts.length, Math.ceil(bytes / stride), 'Invalid part count: ' + name);
    assert.equal(asset.bytes, bytes);
    assert.equal(asset.sha256, sha256);
    const aggregate = hash();
    for (const [index, part] of asset.parts.entries()) {
      const path = 'immutable/' + sha256 + '/' + partName(name, split ? index : undefined);
      assert.equal(part.path, path, 'Unexpected part path/order: ' + name);
      assert.equal(part.bytes, Math.min(stride, bytes - index * stride));
      assert.deepEqual(await digest(join(output, path), aggregate), { bytes: part.bytes, sha256: part.sha256 });
      expected.add(path);
    }
    assert.equal(aggregate.digest('hex'), sha256, 'Reassembled SHA-256 differs: ' + name);
  }

  for (const [id, { name, sha256 }] of Object.entries(modelSources)) {
    await verifyAsset(manifest.models[id], name, sha256, removalAssetBytes.models[id]);
  }
  for (const [backend, [moduleHash, factoryHash, wasmHash]] of Object.entries(runtimeHashes)) {
    const { module, factory, wasm } = manifest.runtime[backend];
    const [moduleName, factoryName, wasmName] = runtimeFiles(backend);
    for (const [part, name, sha256] of [[module, moduleName, moduleHash], [factory, factoryName, factoryHash]]) {
      assert(part.bytes > 0 && part.bytes < maxFileBytes, 'Invalid runtime JS size: ' + name);
      await verifyAsset({ ...part, parts: [part] }, name, sha256, part.bytes);
    }
    await verifyAsset(wasm, wasmName, wasmHash, removalAssetBytes.runtime[backend] - module.bytes - factory.bytes);
  }
  for (const file of noticeFiles) {
    const path = 'licenses/' + file;
    assert.deepEqual(await readFile(join(output, path)), await readFile(new URL(file, licenses)), 'License differs: ' + file);
    expected.add(path);
  }
  const entries = await readdir(output, { recursive: true, withFileTypes: true });
  const actual = entries.filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name).slice(output.length + 1).replaceAll('\\', '/'));
  assert.deepEqual(actual.sort(), [...expected].sort(), 'Unexpected Background Remover static files');
}
