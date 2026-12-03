import type { Backend, Model, ResourceProgress } from './protocol';

type Part = { path: string; bytes: number; sha256: string };
type Asset = { bytes: number; sha256: string; parts: Part[] };
type Manifest = {
  runtimeVersion: string;
  models: Record<Model, Asset>;
  runtime: Record<Backend, { module: Part; factory: Part; wasm: Asset }>;
};

const prefix = '/__background-remover/';
export const runtimeVersion = '1.31.1';

export function assetUrl(part: Part) {
  if (!/^immutable\/[a-f0-9]{64}\/[a-zA-Z0-9_.-]+\.(?:mjs|onnx|wasm)(?:\.part-\d+)?$/.test(part.path)) {
    throw new Error('Invalid background removal asset path.');
  }
  return new URL(prefix + part.path, self.location.origin).href;
}

export async function readManifest() {
  const response = await fetch(prefix + 'manifest.json', { redirect: 'error' });
  if (!response.ok) throw new Error('Background removal manifest HTTP ' + response.status);
  const manifest: Manifest = await response.json();
  if (manifest.runtimeVersion !== runtimeVersion) throw new Error('Unexpected ONNX Runtime asset version.');
  return manifest;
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
          if (performance.now() - lastReport >= 80 || cursor === asset.bytes) report();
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
