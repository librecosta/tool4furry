import type { Backend, Model, ResourceProgress } from './protocol';

type Part = { path: string; bytes: number };
type Asset = { bytes: number; parts: Part[] };
type Manifest = {
  runtimeVersion: string;
  models: Record<Model, Asset>;
  runtime: Record<Backend, { module: Part; factory: Part; wasm: Asset }>;
};

const prefix = '/__background-remover/';

export function assetUrl(part: Part) {
  return self.location.origin + prefix + part.path;
}

export async function readManifest() {
  const response = await fetch(prefix + 'manifest.json', { redirect: 'error' });
  if (!response.ok) throw new Error('Background removal manifest HTTP ' + response.status);
  return response.json() as Promise<Manifest>;
}

export async function readResources(
  manifest: Manifest, model: Model, backend: Backend, onProgress: (progress: ResourceProgress) => void,
) {
  const weights = manifest.models[model];
  const runtime = manifest.runtime[backend];
  const asyncify = backend === 'webgpu' ? runtime.wasm : undefined;
  const totalBytes = weights.bytes + (asyncify?.bytes ?? 0);
  let totalBytesRead = 0;

  async function read(asset: Asset, current: ResourceProgress['current']) {
    const bytes = new Uint8Array(asset.bytes);
    let cursor = 0;
    let lastReport = -Infinity;
    function report() {
      onProgress({ current, resourceBytesRead: cursor, resourceBytesTotal: asset.bytes, totalBytesRead, totalBytes });
      lastReport = performance.now();
    }
    report();
    for (const part of asset.parts) {
      const end = cursor + part.bytes;
      if (end > bytes.length) throw new Error('Invalid resource segment sizes.');
      const response = await fetch(assetUrl(part), { redirect: 'error' });
      if (!response.ok || !response.body) throw new Error(part.path + ' HTTP ' + response.status);
      const reader = response.body.getReader();
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          if (cursor + value.byteLength > end) throw new Error('Resource segment exceeds the expected length.');
          bytes.set(value, cursor);
          cursor += value.byteLength;
          totalBytesRead += value.byteLength;
          if (performance.now() - lastReport >= 80 || cursor === end) report();
        }
      } catch (error) {
        await reader.cancel().catch(() => {});
        throw error;
      } finally {
        reader.releaseLock();
      }
      if (cursor !== end) throw new Error('Resource segment ended before the expected length.');
    }
    if (cursor !== bytes.length) throw new Error('Incomplete background removal resource.');
    return bytes;
  }

  return {
    modelBytes: await read(weights, 'model'),
    runtime,
    wasmBinary: asyncify && await read(asyncify, 'webgpu-wasm'),
  };
}
