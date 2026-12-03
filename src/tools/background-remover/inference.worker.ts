import type { InferenceSession, Tensor } from 'onnxruntime-web';
import { adapterInfo, getAdapter } from './device';
import { applyInitialMask, modelProbability, normalizeInput } from './mask';
import { models, type Failure, type RunRequest, type Runtime, type WorkerMessage, type WorkPhase } from './protocol';
import { assetUrl, readManifest, readResources, runtimeVersion } from './static-assets';

type Ort = typeof import('onnxruntime-web');
let active: { ort: Ort; session: InferenceSession; runtime: Runtime } | undefined;

function surface(width: number, height: number) {
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Unable to allocate an image canvas.');
  return { canvas, ctx };
}

function errorCode(error: unknown, fallback: Failure['code']): Failure['code'] {
  const detail = String(error);
  if (/device\s*(was\s*)?lost|destroyed device/i.test(detail)) return 'device-lost';
  if (/out[\s_-]*of[\s_-]*memory|insufficient memory|bad_alloc|allocation failed|failed to alloc|array buffer allocation/i.test(detail)) {
    return 'memory';
  }
  return fallback;
}

async function run({ id, image, model, backend }: RunRequest) {
  const send = (message: WorkerMessage, transfer: Transferable[] = []) => self.postMessage(message, { transfer });
  const spec = models[model];
  const reusedSession = Boolean(active);
  let phase: WorkPhase = active ? 'removing-background' : 'preparing-resources';
  let code: Failure['code'] = 'image';
  let bitmap: ImageBitmap | undefined;
  let input: Tensor | undefined;
  let outputs: InferenceSession.ReturnType | undefined;

  function step(next: WorkPhase, error: Failure['code']) {
    phase = next;
    code = error;
    send({ id, type: 'phase', phase });
  }

  try {
    if (typeof WebAssembly !== 'object' || typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function') {
      code = 'unsupported';
      throw new Error('This browser does not support local image inference in a worker.');
    }
    bitmap = await createImageBitmap(image, { imageOrientation: 'from-image' });
    const source = { width: bitmap.width, height: bitmap.height };
    send({ id, type: 'source', source });

    if (!active) {
      code = 'unsupported';
      const adapter = backend === 'webgpu' ? await getAdapter() : undefined;
      if (backend === 'webgpu' && !adapter) throw new Error('No WebGPU adapter is available. Select WASM to retry.');

      step('preparing-resources', 'resource');
      const manifest = await readManifest();
      const { modelBytes, runtime, wasmBinary } = await readResources(
        manifest, model, backend, progress => send({ id, type: 'progress', progress }),
      );

      step('initializing-model', 'initialization');
      const url = assetUrl(runtime.module);
      const ort: Ort = await import(/* @vite-ignore */ url);
      if (ort.env.versions.web !== runtimeVersion) throw new Error('Unexpected ONNX Runtime JS version.');
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.proxy = false;
      // Keep CPU WASM on ORT's own streaming initialization path.
      ort.env.wasm.wasmPaths = {
        mjs: assetUrl(runtime.factory),
        ...(wasmBinary ? {} : { wasm: assetUrl(runtime.wasm.parts[0]) }),
      };
      if (wasmBinary) ort.env.wasm.wasmBinary = wasmBinary;

      const cpuFallbackAllowed = backend === 'webgpu' && model === 'birefnet';
      const session = await ort.InferenceSession.create(modelBytes, {
        executionProviders: [backend],
        graphOptimizationLevel: 'all',
        logSeverityLevel: 2,
        ...(backend === 'webgpu' && !cpuFallbackAllowed
          ? { extra: { session: { disable_cpu_ep_fallback: '1' } } }
          : {}),
      }).finally(() => {
        if (wasmBinary) delete ort.env.wasm.wasmBinary;
      });

      const device = adapter ? await ort.env.webgpu.device as GPUDevice | undefined : undefined;
      if (device) {
        void device.lost.then(info => send({ type: 'device-lost', message: info.message || 'WebGPU device lost.' }));
      }
      const info = device?.adapterInfo ?? adapter?.info;
      const details = device && info ? adapterInfo(info, device.features, device.limits) : undefined;
      active = { ort, session, runtime: { status: 'ready', backend, cpuFallbackAllowed, adapter: details } };
      send({ id, type: 'runtime', runtime: active.runtime });
    }

    const { ort, session, runtime } = active;
    step('removing-background', 'inference');
    const { size } = spec;
    const resized = surface(size, size).ctx;
    resized.fillStyle = '#000';
    resized.fillRect(0, 0, size, size);
    resized.imageSmoothingQuality = 'medium';
    resized.drawImage(bitmap, 0, 0, size, size);
    const rgb = normalizeInput(resized.getImageData(0, 0, size, size).data, model);
    input = new ort.Tensor('float32', rgb, [1, 3, size, size]);
    outputs = await session.run({ [spec.input]: input }, [spec.output]);
    const output = outputs[spec.output];
    if (output.type !== 'float32' || output.dims.length !== 4 ||
        output.dims.some((value, index) => value !== [1, 1, size, size][index])) {
      throw new Error('The ONNX mask does not match the model output contract.');
    }
    const probability = modelProbability(await output.getData() as Float32Array, size, model);

    step('preparing-result', 'result');
    const { canvas, ctx } = surface(source.width, source.height);
    ctx.drawImage(bitmap, 0, 0);
    const pixels = ctx.getImageData(0, 0, source.width, source.height);
    const initialMask = applyInitialMask(pixels.data, source, probability, model);
    ctx.putImageData(pixels, 0, 0);
    const png = await canvas.convertToBlob({ type: 'image/png' });
    canvas.width = 0;
    canvas.height = 0;
    send({ id, type: 'completed', result: { source, probability, initialMask, png, reusedSession, runtime } },
      [probability.values.buffer, initialMask.buffer]);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    send({ id, type: 'failed', error: { code: errorCode(error, code), phase, message } });
  } finally {
    bitmap?.close();
    input?.dispose();
    for (const output of Object.values(outputs ?? {})) output.dispose();
  }
}

self.onmessage = ({ data }: MessageEvent<RunRequest>) => { void run(data); };
