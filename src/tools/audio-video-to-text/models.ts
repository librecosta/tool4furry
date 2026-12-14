import type { Model, NativeSegment, NativeTokens, Update } from './transcript';

type Asset = { bytes: number; parts: { path: string; bytes: number; sha256: string }[] };
type Manifest = { model: Asset; runtime: string; tokens?: Asset };
const root = '/__asr/';

export async function loadModel(model: Model, send: (message: Update) => void, signal: AbortSignal) {
  const response = await fetch(root + model + '.json', { signal, redirect: 'error' });
  if (!response.ok) throw new Error('Missing model manifest');
  const manifest: Manifest = await response.json();
  const total = manifest.model.bytes + (manifest.tokens?.bytes ?? 0);
  send({ type: 'loading', loaded: 0, total });
  // Large immutable parts can exceed the browser's HTTP cache entry limit.
  // Only the verified part is copied into Cache Storage, never the full model.
  const cache = await self.caches?.open('t4f-asr-v1').catch(() => undefined);
  let loaded = 0, percent = 0;
  async function read(asset: Asset) {
    const bytes = new Uint8Array(asset.bytes);
    let offset = 0;
    async function part(item: Asset['parts'][number], start: number) {
      const url = root + item.path;
      const cached = await cache?.match(url).catch(() => undefined);
      const response = cached ?? await fetch(url, { signal, redirect: 'error' });
      if (!response.ok || !response.body) throw new Error('Missing model part');
      const reader = response.body.getReader();
      const dest = bytes.subarray(start, start + item.bytes);
      let written = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        dest.set(value, written);
        written += value.length;
        loaded += value.length;
        if (Math.floor(100 * loaded / total) !== percent) {
          percent = Math.floor(100 * loaded / total);
          send({ type: 'loading', loaded, total });
        }
      }
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', dest));
      if (written !== item.bytes || Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') !== item.sha256) {
        if (cached) await cache?.delete(url);
        throw new Error('Invalid model part');
      }
      if (cache && !cached) {
        // A storage quota failure does not invalidate the in-memory bytes.
        await cache.put(url, new Response(dest)).catch(() => undefined);
      }
    }
    for (let i = 0; i < asset.parts.length; i += 2) {
      await Promise.all(asset.parts.slice(i, i + 2).map(item => {
        const start = offset;
        offset += item.bytes;
        return part(item, start);
      }));
    }
    if (offset !== bytes.length) throw new Error('Incomplete model');
    return bytes;
  }
  const weights = await read(manifest.model);
  const tokens = manifest.tokens && await read(manifest.tokens);
  return { weights, tokens, runtime: manifest.runtime };
}

type Answer = { segments: NativeSegment[]; detected?: string };

export class Whisper {
  private worker: Worker;
  constructor(runtime: string) {
    this.worker = new Worker(root + 'whisper.js?' + runtime);
  }
  private call(data: object, transfer: Transferable[] = []) {
    return new Promise<Answer>((resolve, reject) => {
      this.worker.onerror = reject;
      this.worker.onmessage = ({ data }) => data.failed ? reject(new Error('Whisper failed')) : resolve(data);
      this.worker.postMessage(data, transfer);
    });
  }
  init(weights: Uint8Array<ArrayBuffer>) { return this.call({ weights }, [weights.buffer]); }
  infer(samples: Float32Array<ArrayBuffer>, language: string) {
    return this.call({ samples, language }, [samples.buffer]);
  }
  async release() {
    try { await this.call({ release: true }); }
    finally { this.worker.terminate(); }
  }
}

type Stream = {
  handle: number;
  acceptWaveform(rate: number, samples: Float32Array): void;
  inputFinished(): void;
  free(): void;
};
export type Recognizer = {
  createStream(): Stream;
  isReady(stream: Stream): boolean;
  decode(stream: Stream): void;
  getResult(stream: Stream): NativeTokens;
  isEndpoint(stream: Stream): boolean;
  reset(stream: Stream): void;
  free(): void;
};

export async function initZipformer(runtime: string, weights: Uint8Array, tokens: Uint8Array): Promise<Recognizer> {
  const lib = await import(/* @vite-ignore */ root + runtime + 'index.js');
  const mod = await lib.initASRModule();
  mod.FS_createDataFile('/', 'encoder.onnx', weights, true, false);
  mod.FS_createDataFile('/', 'tokens.txt', tokens, true, false);
  try {
    const config = lib.createOnlineRecognizerConfig(lib.OnlineRecognizerTypes.Zipformer2CTC);
    return lib.createOnlineRecognizer(mod, config);
  } finally {
    mod.FS_unlink('/encoder.onnx');
    mod.FS_unlink('/tokens.txt');
  }
}
