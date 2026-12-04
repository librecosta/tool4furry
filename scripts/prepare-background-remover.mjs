import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, mkdir, open, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { removalAssetBytes } from '../src/tools/background-remover/asset-sizes.mjs';

const [modelDir, ...extra] = process.argv.slice(2);
if (!modelDir || extra.length) {
  throw new Error('Usage: node scripts/prepare-background-remover.mjs <local directory containing both ONNX files>');
}

const output = fileURLToPath(new URL('../.local/background-remover/', import.meta.url));
const ort = new URL('../node_modules/onnxruntime-web/', import.meta.url);
const { version } = JSON.parse(await readFile(new URL('package.json', ort), 'utf8'));
if (version !== '1.31.1') throw new Error('Expected ONNX Runtime Web 1.31.1');

const maxFileBytes = 25_000_000;
const partBytes = 16 * 1024 * 1024;
const hash = () => createHash('sha256');
const hex = bytes => hash().update(bytes).digest('hex');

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

async function packageAsset(source, name, expectedSha256) {
  const { bytes, sha256 } = await digest(source);
  if (bytes === 0 || (expectedSha256 && sha256 !== expectedSha256)) {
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
      const part = sourceFile ? name + '.part-' + String(parts.length).padStart(2, '0') : name;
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

const sources = {
  u2netp: ['u2netp.onnx', '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8'],
  birefnet: ['model_fp16.onnx', 'eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516'],
};
const models = {};
for (const [id, [name, sha256]] of Object.entries(sources)) {
  models[id] = await packageAsset(resolve(modelDir, name), name, sha256);
  if (models[id].bytes !== removalAssetBytes.models[id]) throw new Error('Update first-use size for ' + id);
}

const runtime = {};
const runtimeHashes = {
  wasm: [
    '30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3',
    '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d',
  ],
  webgpu: [
    '59cf781530e1a16df2a291d78798e3ec1152467edaec402d6f9599d85047c302',
    'ca319e9539cd0f1e291cf56074760121eaf39650f5dbf84b6e52c07f4b2944ec',
  ],
};
const fromOrt = (name, sha256) => packageAsset(fileURLToPath(new URL('dist/' + name, ort)), name, sha256);
for (const backend of Object.keys(runtimeHashes)) {
  const stem = 'ort-wasm-simd-threaded' + (backend === 'wasm' ? '' : '.asyncify');
  const [factoryHash, wasmHash] = runtimeHashes[backend];
  runtime[backend] = {
    module: (await fromOrt('ort.' + backend + '.min.mjs')).parts[0],
    factory: (await fromOrt(stem + '.mjs', factoryHash)).parts[0],
    wasm: await fromOrt(stem + '.wasm', wasmHash),
  };
  const { module, factory, wasm } = runtime[backend];
  if (module.bytes + factory.bytes + wasm.bytes !== removalAssetBytes.runtime[backend]) {
    throw new Error('Update first-use runtime size for ' + backend);
  }
}

// Publish the manifest only after all of its content-addressed files pass verification.
const manifest = { runtimeVersion: version, models, runtime };
const manifestTemporary = join(output, 'manifest.' + process.pid + '.tmp');
await writeFile(manifestTemporary, JSON.stringify(manifest, null, 2) + '\n');
await rename(manifestTemporary, join(output, 'manifest.json'));
const pieces = [...Object.values(models).flatMap(asset => asset.parts),
  ...Object.values(runtime).flatMap(asset => [asset.module, asset.factory, ...asset.wasm.parts])];
console.log(`Verified ${pieces.length} local assets. Largest file: ${Math.max(...pieces.map(part => part.bytes))} bytes.`);
