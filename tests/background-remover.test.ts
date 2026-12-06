import { describe, expect, it, vi } from 'vitest';
import { BackgroundRemoval, type InferenceState } from '../src/tools/background-remover/inference-client';
import { createInitialMask, modelProbability, normalizeInput } from '../src/tools/background-remover/mask';
import type { RunRequest, WorkerMessage } from '../src/tools/background-remover/protocol';

describe('background removal model contracts', () => {
  it('uses image-maximum normalization only for U²-NetP', () => {
    const pixels = new Uint8ClampedArray([128, 64, 32, 255]);
    expect(normalizeInput(pixels, 'u2netp')[0]).toBeCloseTo((1 - 0.485) / 0.229);
    expect(normalizeInput(pixels, 'birefnet')[0]).toBeCloseTo((128 / 255 - 0.485) / 0.229);
  });

  it('retains U²-NetP probability and applies sigmoid exactly once to BiRefNet', () => {
    expect(modelProbability(new Float32Array([0.25]), 1, 'u2netp').values[0]).toBe(0.25);
    expect(modelProbability(new Float32Array([0]), 1, 'birefnet').values[0]).toBe(0.5);
    expect(() => modelProbability(new Float32Array([NaN]), 1, 'u2netp')).toThrow();
  });

  it('inverts the square stretch at pixel centers and preserves the probability grid', () => {
    const grid = { width: 2, height: 2, values: new Float32Array([0, 1, 0, 1]) };
    const mask = createInitialMask({ width: 3, height: 1 }, grid, 'birefnet');
    expect([...mask]).toEqual([0, 128, 255]);
    expect([...grid.values]).toEqual([0, 1, 0, 1]);
  });

  it('remaps Quick Removal continuously after interpolation', () => {
    const grid = { width: 2, height: 1, values: new Float32Array([0, 1]) };
    const mask = createInitialMask({ width: 3, height: 1 }, grid, 'u2netp');
    expect([...mask]).toEqual([0, 143, 255]);
  });
});

it('reuses an idle worker and never delivers the result of a replaced pending task', () => {
  const workers: TestWorker[] = [];
  class TestWorker {
    onmessage?: ({ data }: { data: WorkerMessage }) => void;
    postMessage = vi.fn<(request: RunRequest) => void>();
    terminate = vi.fn();
    constructor() { workers.push(this); }
  }
  vi.stubGlobal('Worker', TestWorker);
  try {
    const initial = new Blob(['first']);
    const next = new Blob(['next']);
    let state: InferenceState | undefined;
    const onResult = vi.fn();
    const controller = new BackgroundRemoval(value => { state = value; }, onResult);
    controller.run(initial);
    const [worker] = workers;
    expect(state?.sessionReady).toBe(false);
    const result = {
      source: { width: 1, height: 1 }, probability: { width: 1, height: 1, values: new Float32Array([1]) },
      initialMask: new Uint8ClampedArray([255]), reusedSession: false,
      runtime: { status: 'ready', backend: 'wasm', cpuFallbackAllowed: false } as const,
    };
    const completed = (id: number) => worker.onmessage?.({ data: { type: 'completed', id, result } });
    const firstId = worker.postMessage.mock.calls[0][0].id;
    worker.onmessage?.({ data: { type: 'phase', id: firstId, phase: 'initializing-model' } });
    expect(state?.sessionReady).toBe(false);
    worker.onmessage?.({ data: { type: 'phase', id: firstId, phase: 'removing-background' } });
    expect(state?.sessionReady).toBe(true);
    completed(firstId);
    expect(onResult).toHaveBeenCalledWith(result, initial, { model: 'u2netp', backend: 'wasm' });
    expect(state?.phase).toBe('completed');

    controller.replaceSource();
    expect(state?.phase).toBe('idle');
    expect(state?.sessionReady).toBe(true);
    controller.run(next);
    expect(workers).toHaveLength(1);
    expect(worker.postMessage.mock.calls[1][0].image).toBe(next);

    controller.replaceSource();
    expect(worker.terminate).toHaveBeenCalledOnce();
    completed(worker.postMessage.mock.calls[1][0].id);
    expect(state?.phase).toBe('idle');
    expect(onResult).toHaveBeenCalledOnce();
    expect(state?.sessionReady).toBe(false);

    const readyWorker = () => {
      controller.run(next);
      const latest = workers.at(-1)!;
      const id = latest.postMessage.mock.calls[0][0].id;
      latest.onmessage?.({ data: { type: 'phase', id, phase: 'removing-background' } });
      expect(state?.sessionReady).toBe(true);
      return latest;
    };
    const wasCancelled = readyWorker();
    controller.cancel();
    expect(wasCancelled.terminate).toHaveBeenCalledOnce();
    expect(state?.sessionReady).toBe(false);

    const oldModel = readyWorker();
    controller.select({ model: 'birefnet', backend: 'wasm' });
    expect(oldModel.terminate).toHaveBeenCalledOnce();
    expect(state?.sessionReady).toBe(false);

    const oldBackend = readyWorker();
    controller.select({ model: 'birefnet', backend: 'webgpu' });
    expect(oldBackend.terminate).toHaveBeenCalledOnce();
    expect(state?.sessionReady).toBe(false);

    const faulted = readyWorker();
    faulted.onmessage?.({ data: { type: 'device-lost', message: 'test device loss' } });
    expect(state?.sessionReady).toBe(false);
    expect(state?.phase).toBe('failed');

    readyWorker();
    controller.dispose();
    expect(state?.sessionReady).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});
