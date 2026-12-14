import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile, mkdir, open, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';

export const maxFileBytes = 25_000_000;
export const partBytes = 16 * 1024 * 1024;
export const hash = () => createHash('sha256');
const hex = bytes => hash().update(bytes).digest('hex');

export async function digest(path, aggregate) {
  const sha256 = hash();
  let bytes = 0;
  for await (const chunk of createReadStream(path)) {
    bytes += chunk.length;
    sha256.update(chunk);
    aggregate?.update(chunk);
  }
  return { bytes, sha256: sha256.digest('hex') };
}

export async function packageAsset(output, source, name, expectedSha256, maxUnsplitBytes = maxFileBytes - 1) {
  const { bytes, sha256 } = await digest(source);
  if (bytes === 0 || sha256 !== expectedSha256) {
    throw new Error('Unexpected source bytes: ' + source);
  }

  const directory = 'immutable/' + sha256;
  await mkdir(join(output, directory), { recursive: true });
  const parts = [];
  const rebuilt = hash();
  let rebuiltBytes = 0;
  const sourceFile = bytes <= maxUnsplitBytes ? null : await open(source, 'r');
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

export function partName(name, index) {
  return index === undefined ? name : name + '.part-' + String(index).padStart(2, '0') + '.bin';
}

export async function acquireModel(cache, { name, sha256, url }, bytes) {
  const path = join(cache, sha256 + '-' + name);
  const cached = await stat(path).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (cached) return path;

  await mkdir(cache, { recursive: true });
  const temporary = path + '.' + process.pid + '.tmp';
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
    if (!response.ok || !response.body) throw new Error(`HTTP ${response.status} fetching ${url}`);
    await pipeline(response.body, createWriteStream(temporary, { flags: 'wx' }));
    assert.deepEqual(await digest(temporary), {
      bytes, sha256,
    }, 'Model download differs from its pinned identity');
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
  return path;
}
