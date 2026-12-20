import type { InferenceSession, Tensor } from 'onnxruntime-web';
import { assetUrl, readManifest, readResources, type ResourceProgress } from '../image/onnx-assets';
import { migan } from './model.mjs';
import { prediction, prepare, type Failure, type Pixels, type Repair } from './repair';
import { quickRepair } from './telea';

export type Request = { id: number; job: Repair; cpu: boolean };
export type Reply =
  | { id: number; type: 'progress'; progress?: ResourceProgress }
  | { id: number; type: 'done'; rgb: Pixels }
  | { id: number; type: 'error'; reason: Failure }
  | { type: 'fallback' };

type Ort = typeof import('onnxruntime-web');
let active: { ort: Ort; session: InferenceSession } | undefined;

function send(message: Reply) {
  self.postMessage(message, { transfer: message.type === 'done' ? [message.rgb.buffer] : [] });
}

async function load(id: number, backend: 'webgpu' | 'wasm') {
  const manifest = await readManifest();
  const resources = await readResources(manifest, 'migan', backend,
    progress => send({ id, type: 'progress', progress }), migan);
  return { ...resources, version: manifest.runtimeVersion };
}

async function open(id: number, cpu: boolean) {
  const adapter = cpu ? undefined : await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
  if (!cpu && !adapter) throw new Error('adapter');
  const backend = cpu ? 'wasm' : 'webgpu';
  // A bad model download cannot be fixed by switching execution providers.
  const { modelBytes, runtime, wasmBinary, version } = await load(id, backend).catch(() => {
    throw new Error('resources');
  });
  send({ id, type: 'progress' });
  const url = assetUrl(runtime.module);
  const ort: Ort = await import(/* @vite-ignore */ url);
  if (ort.env.versions.web !== version) throw new Error('version');
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  ort.env.wasm.numThreads = cpu && self.crossOriginIsolated && typeof SharedArrayBuffer === 'function'
    && navigator.hardwareConcurrency >= 4 && (memory === undefined || memory > 4) ? 4 : 1;
  ort.env.wasm.proxy = false;
  ort.env.wasm.wasmPaths = { mjs: assetUrl(runtime.factory) };
  ort.env.wasm.wasmBinary = wasmBinary;
  if (adapter) ort.env.webgpu.device = await adapter.requestDevice();
  const session = await ort.InferenceSession.create(modelBytes, {
    executionProviders: [backend], graphOptimizationLevel: 'all', logSeverityLevel: 2,
    ...(!cpu && { extra: { session: { disable_cpu_ep_fallback: '1' } } }),
  }).finally(() => { delete ort.env.wasm.wasmBinary; });
  if (adapter) {
    const device = await ort.env.webgpu.device as GPUDevice;
    void device.lost.then(() => send({ type: 'fallback' }));
  }
  return { ort, session };
}

async function run({ id, job, cpu }: Request) {
  let input: Tensor | undefined;
  let output: Tensor | undefined;
  let phase: Failure = 'failed';
  try {
    if (job.engine === 'quick') {
      send({ id, type: 'done', rgb: quickRepair(job) });
      return;
    }
    const { region, x } = prepare(job);
    phase = 'resources';
    active ??= await open(id, cpu);
    phase = 'failed';
    const { session, ort } = active;
    input = new ort.Tensor('float32', x, [1, 4, 512, 512]);
    output = (await session.run({ x: input }, ['y'])).y;
    if (output.type !== 'float32' || output.dims.join(',') !== '1,3,512,512') throw new Error('output');
    const rgb = prediction(job, region, await output.getData() as Float32Array);
    send({ id, type: 'done', rgb });
  } catch (error) {
    const reason = error instanceof Error ? error.message : '';
    if (reason === 'empty' || reason === 'alpha' || reason === 'context' || reason === 'resources') {
      send({ id, type: 'error', reason });
    } else if (job.engine === 'ai' && !cpu) {
      send({ type: 'fallback' });
    } else {
      send({ id, type: 'error', reason: phase });
    }
  } finally {
    input?.dispose();
    output?.dispose();
  }
}

self.onmessage = ({ data }: MessageEvent<Request>) => { void run(data); };
