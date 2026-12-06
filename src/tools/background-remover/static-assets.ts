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
  const jobs: { part: Part; target: Uint8Array; progress: ResourceProgress['segments'][number] }[] = [];
  let totalBytesRead = 0;
  let lastReport = -Infinity;

  function prepare(asset: Asset) {
    const bytes = new Uint8Array(asset.bytes);
    let offset = 0;
    for (const part of asset.parts) {
      const end = offset + part.bytes;
      jobs.push({ part, target: bytes.subarray(offset, end), progress: { value: 0, max: part.bytes } });
      offset = end;
    }
    if (offset !== bytes.length) throw new Error('Invalid resource segment sizes.');
    return bytes;
  }

  function report() {
    onProgress({ segments: jobs.map(({ progress }) => ({ ...progress })), totalBytesRead, totalBytes });
    lastReport = performance.now();
  }

  async function read({ part, target, progress }: (typeof jobs)[number]) {
    const response = await fetch(assetUrl(part), { redirect: 'error' });
    if (!response.ok || !response.body) throw new Error(part.path + ' HTTP ' + response.status);
    const reader = response.body.getReader();
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const end = progress.value + value.byteLength;
        if (end > target.length) throw new Error('Resource segment exceeds the expected length.');
        target.set(value, progress.value);
        progress.value = end;
        totalBytesRead += value.byteLength;
        if (performance.now() - lastReport >= 80 || end === target.length) report();
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      reader.releaseLock();
    }
    if (progress.value !== target.length) throw new Error('Resource segment ended before the expected length.');
  }

  const modelBytes = prepare(weights);
  const wasmBinary = asyncify && prepare(asyncify);
  report();
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
    while (next < jobs.length) await read(jobs[next++]);
  }));
  return { modelBytes, runtime, wasmBinary };
}
