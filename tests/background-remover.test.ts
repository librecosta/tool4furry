import { describe, expect, it, vi } from 'vitest';
import { BackgroundRemoval, type InferenceState } from '../src/tools/background-remover/inference-client';
import { applyInitialMask, modelProbability, normalizeInput } from '../src/tools/background-remover/mask';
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

  it('inverts the square stretch at pixel centers and multiplies source alpha without altering RGB', () => {
    const grid = { width: 2, height: 2, values: new Float32Array([0, 1, 0, 1]) };
    const rgba = new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 128, 70, 80, 90, 0]);
    const mask = applyInitialMask(rgba, { width: 3, height: 1 }, grid, 'birefnet');
    expect([...mask]).toEqual([0, 128, 255]);
    expect([...rgba]).toEqual([10, 20, 30, 0, 40, 50, 60, 64, 70, 80, 90, 0]);
    expect([...grid.values]).toEqual([0, 1, 0, 1]);
  });

  it('remaps Quick Removal continuously after interpolation', () => {
    const grid = { width: 2, height: 1, values: new Float32Array([0, 1]) };
    const rgba = new Uint8ClampedArray(12).fill(255);
    const mask = applyInitialMask(rgba, { width: 3, height: 1 }, grid, 'u2netp');
    expect([...mask]).toEqual([0, 143, 255]);
    expect([rgba[3], rgba[7], rgba[11]]).toEqual([0, 143, 255]);
  });
});

it('clears a replaced image result, reuses an idle worker and ignores a replaced pending task', () => {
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
    const controller = new BackgroundRemoval(value => { state = value; });
    controller.run(initial);
    const [worker] = workers;
    const result = {
      source: { width: 1, height: 1 }, probability: { width: 1, height: 1, values: new Float32Array([1]) },
      initialMask: new Uint8ClampedArray([255]), png: new Blob(), reusedSession: false,
      runtime: { status: 'ready', backend: 'wasm', cpuFallbackAllowed: false } as const,
    };
    const completed = (id: number) => worker.onmessage?.({ data: { type: 'completed', id, result } });
    completed(worker.postMessage.mock.calls[0][0].id);
    expect(state?.lastResult?.image).toBe(initial);

    controller.replaceSource();
    expect(state).toMatchObject({ phase: 'idle', lastResult: undefined });
    controller.run(next);
    expect(workers).toHaveLength(1);
    expect(worker.postMessage.mock.calls[1][0].image).toBe(next);

    controller.replaceSource();
    expect(worker.terminate).toHaveBeenCalledOnce();
    completed(worker.postMessage.mock.calls[1][0].id);
    expect(state).toMatchObject({ phase: 'idle', lastResult: undefined });
  } finally {
    vi.unstubAllGlobals();
  }
});
