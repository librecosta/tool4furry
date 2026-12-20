type Backend = 'wasm' | 'webgpu';
type Model = 'u2netp' | 'birefnet' | 'migan';
export type ResourceProgress = {
  segments: { value: number; max: number }[];
  totalBytesRead: number;
  totalBytes: number;
};

type Part = { path: string; bytes: number; sha256: string };
type Asset = { bytes: number; sha256: string; parts: Part[] };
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
  if (!response.ok) throw new Error('Image model manifest HTTP ' + response.status);
  return response.json() as Promise<Manifest>;
}

async function verify(bytes: Uint8Array<ArrayBuffer>, expected: string) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if (Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') !== expected)
    throw new Error('Invalid image model resource digest.');
}

export async function readResources(
  manifest: Manifest, model: Model, backend: Backend, onProgress: (progress: ResourceProgress) => void,
  pinned?: Pick<Asset, 'bytes' | 'sha256'>,
) {
  const weights = manifest.models[model];
  if (pinned && (weights?.bytes !== pinned.bytes || weights.sha256 !== pinned.sha256))
    throw new Error('Unexpected model identity.');
  const runtime = manifest.runtime[backend];
  const binary = backend === 'webgpu' || pinned ? runtime.wasm : undefined;
  const totalBytes = weights.bytes + (binary?.bytes ?? 0);
  // Some browser HTTP caches cannot retain a full 16 MiB part.
  let cache: Cache | undefined;
  if (pinned) {
    try { cache = await self.caches?.open('t4f-onnx-v1'); } catch { /* Storage may be disabled. */ }
  }
  const jobs: { part: Part; target: Uint8Array<ArrayBuffer>; progress: ResourceProgress['segments'][number] }[] = [];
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
    const url = assetUrl(part);
    const cached = await cache?.match(url).catch(() => undefined);
    const response = cached ?? await fetch(url, { redirect: 'error' });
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
      if (progress.value !== target.length) throw new Error('Incomplete image model resource.');
      if (pinned) await verify(target, part.sha256);
      if (!cached && cache) await cache.put(url, new Response(target)).catch(() => {});
    } catch (error) {
      if (cached) await cache?.delete(url).catch(() => {});
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      reader.releaseLock();
    }
  }

  const modelBytes = prepare(weights);
  const wasmBinary = binary && prepare(binary);
  report();
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
    while (next < jobs.length) await read(jobs[next++]);
  }));
  if (pinned) await verify(modelBytes, pinned.sha256);
  return { modelBytes, runtime, wasmBinary };
}
