import { detectRemovalDevice } from '../background-remover/device';
import { BackgroundRemoval, type InferenceState } from '../background-remover/inference-client';
import type { Backend, Failure, Model, RemovalResult } from '../background-remover/protocol';
import { paintMaskedForeground } from '../image/masked-foreground';

export class BadgeCutout {
  private device?: ReturnType<typeof detectRemovalDevice>;
  private inferenceJob?: { state: (value: InferenceState) => void; result: (value: RemovalResult) => void };
  private readonly inference = new BackgroundRemoval(
    state => this.inferenceJob?.state(state), result => this.inferenceJob?.result(result),
  );

  async run(blob: Blob, bitmap: ImageBitmap, model: Model, signal: AbortSignal, report: (state: InferenceState) => void) {
    const { adapter } = await (this.device ??= detectRemovalDevice());
    signal.throwIfAborted();
    const backend = adapter && !adapter.fallback ? 'webgpu' : 'wasm';
    let result: RemovalResult;
    try {
      result = await this.remove(blob, model, backend, signal, report);
    } catch (error) {
      signal.throwIfAborted();
      if (backend !== 'webgpu' || !['unsupported', 'initialization', 'device-lost']
        .includes((error as Failure | undefined)?.code ?? '')) throw error;
      result = await this.remove(blob, model, 'wasm', signal, report);
    }
    signal.throwIfAborted();
    const { width, height } = bitmap;
    if (result.source.width !== width || result.source.height !== height || result.initialMask.length !== width * height)
      throw new Error('The mask does not match the source dimensions.');
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    try {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas 2D is unavailable.');
      paintMaskedForeground(context, bitmap, result.initialMask, width, { x: 0, y: 0, width, height });
      return await createImageBitmap(canvas);
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  private async remove(blob: Blob, model: Model, backend: Backend, signal: AbortSignal, report: (state: InferenceState) => void) {
    const cancel = () => this.inference.cancel();
    signal.addEventListener('abort', cancel, { once: true });
    try {
      this.inference.select({ model, backend });
      return await new Promise<RemovalResult>((resolve, reject) => {
        this.inferenceJob = { result: resolve, state: state => {
          report(state);
          if (state.phase === 'cancelled') reject(signal.reason);
          if (state.phase === 'failed') reject(state.error);
        } };
        this.inference.run(blob);
      });
    } finally {
      signal.removeEventListener('abort', cancel);
      this.inferenceJob = undefined;
    }
  }

  dispose() { this.inference.dispose(); }
}
