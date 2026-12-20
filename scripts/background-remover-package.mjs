import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acquireModel, digest, hash, maxFileBytes, packageAsset, partBytes, partName } from './model-assets.mjs';
import { removalAssetBytes } from '../src/tools/background-remover/asset-sizes.mjs';
import { migan } from '../src/tools/image-object-remover/model.mjs';

const ort = new URL('../node_modules/onnxruntime-web/', import.meta.url);
const licenses = new URL('../src/tools/background-remover/licenses/', import.meta.url);
const cache = fileURLToPath(new URL('../.local/background-remover-sources/', import.meta.url));
export const removalAssetPrefix = '__background-remover';
export { maxFileBytes };
const runtimeVersion = '1.31.1';

const objectTool = new URL('../src/tools/image-object-remover/', import.meta.url);
const backgroundModels = {
  u2netp: {
    name: 'u2netp.onnx',
    sha256: '7f0a4b283b4ff11c256fa9eb98b82a69af3e5e6dd5f187f941ea5379d5a87ed8',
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

// Both editors share the immutable ORT URLs, regardless of the published model subset.
function inventory(background, objects) {
  const models = { ...(background && backgroundModels), ...(objects && { migan }) };
  const notices = [
    'onnxruntime-web-1.31.1-MIT.txt', 'onnxruntime-web-1.31.1-ThirdPartyNotices.txt',
    ...(background ? ['NOTICE.txt', 'u2net-upstream-apache-2.0.txt', 'birefnet-studio-mit.txt'] : []),
  ].map(file => new URL(file, licenses));
  if (objects) notices.push(new URL('licenses/migan-weights-MIT.txt', objectTool), new URL('licenses/migan-NOTICE.txt', objectTool));
  return { models, notices };
}

export function acquireBirefnet() {
  return acquireModel(cache, backgroundModels.birefnet, removalAssetBytes.models.birefnet);
}

function runtimeFiles(backend) {
  const stem = 'ort-wasm-simd-threaded' + (backend === 'wasm' ? '' : '.asyncify');
  return ['ort.' + backend + '.min.mjs', stem + '.mjs', stem + '.wasm'];
}

export async function packageRemovalAssets(output, birefnetPath, objects) {
  const { models: modelSources, notices } = inventory(Boolean(birefnetPath), objects);
  const { version } = JSON.parse(await readFile(new URL('package.json', ort), 'utf8'));
  assert.equal(version, runtimeVersion, 'Unexpected ONNX Runtime Web version');
  const sources = {
    u2netp: fileURLToPath(new URL('../src/tools/background-remover/models/u2netp.onnx', import.meta.url)),
    birefnet: birefnetPath,
    migan: fileURLToPath(new URL('models/' + migan.name, objectTool)),
  };
  const models = {};
  for (const [id, { name, sha256 }] of Object.entries(modelSources)) {
    models[id] = await packageAsset(output, sources[id], name, sha256);
    assert.equal(models[id].bytes, modelSources[id].bytes ?? removalAssetBytes.models[id], 'Update the model resource size: ' + id);
  }

  const runtime = {};
  for (const [backend, hashes] of Object.entries(runtimeHashes)) {
    const [module, factory, wasm] = await Promise.all(runtimeFiles(backend).map((name, index) =>
      packageAsset(output, fileURLToPath(new URL('dist/' + name, ort)), name, hashes[index])));
    assert.equal(module.bytes + factory.bytes + wasm.bytes, removalAssetBytes.runtime[backend], 'Update the runtime resource size: ' + backend);
    runtime[backend] = { module: module.parts[0], factory: factory.parts[0], wasm };
  }

  await mkdir(join(output, 'licenses'), { recursive: true });
  await Promise.all(notices.map(file => copyFile(file, join(output, 'licenses', basename(file.pathname)))));
  // Publish the manifest only after its content-addressed files pass verification.
  const temporary = join(output, 'manifest.' + process.pid + '.tmp');
  await writeFile(temporary, JSON.stringify({ runtimeVersion, models, runtime }, null, 2) + '\n');
  await rename(temporary, join(output, 'manifest.json'));
  const pieces = [...Object.values(models).flatMap(asset => asset.parts),
    ...Object.values(runtime).flatMap(asset => [asset.module, asset.factory, ...asset.wasm.parts])];
  console.log(`Verified ${pieces.length} image model assets. Largest file: ${Math.max(...pieces.map(part => part.bytes))} bytes.`);
}

export async function verifyRemovalAssets(output, background, objects) {
  const { models: modelSources, notices } = inventory(background, objects);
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
    await verifyAsset(manifest.models[id], name, sha256, modelSources[id].bytes ?? removalAssetBytes.models[id]);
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
  for (const file of notices) {
    const path = 'licenses/' + basename(file.pathname);
    assert.deepEqual(await readFile(join(output, path)), await readFile(file), 'License differs: ' + file);
    expected.add(path);
  }
  const entries = await readdir(output, { recursive: true, withFileTypes: true });
  const actual = entries.filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name).slice(output.length + 1).replaceAll('\\', '/'));
  assert.deepEqual(actual.sort(), [...expected].sort(), 'Unexpected image model static files');
}
