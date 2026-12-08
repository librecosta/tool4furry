import type { AnimationRequest, AnimationResponse } from './animation.worker';
import { StickerFailure } from './spec';

type Phase = Extract<AnimationResponse, { kind: 'progress' }>['phase'];
export class AnimationClient {
  private worker?: Worker;

  async run<K extends AnimationRequest['kind']>(
    request: Extract<AnimationRequest, { kind: K }>, signal: AbortSignal, onProgress?: (phase: Phase) => void,
  ): Promise<Extract<AnimationResponse, { kind: K }>> {
    signal.throwIfAborted();
    const worker = this.worker ??= new Worker(new URL('./animation.worker.ts', import.meta.url), { type: 'module' });
    let abort: (() => void) | undefined;
    try {
      return await new Promise((resolve, reject) => {
        abort = () => reject(signal.reason);
        signal.addEventListener('abort', abort, { once: true });
        worker.onmessage = ({ data }: MessageEvent<AnimationResponse>) => {
          if (data.kind === 'progress') onProgress?.(data.phase);
          else if (data.kind === 'error') reject(data.issue ? new StickerFailure('empty-foreground', data.message) : new Error(data.message));
          else resolve(data as Extract<AnimationResponse, { kind: K }>);
        };
        worker.onerror = event => { event.preventDefault(); reject(new Error(event.message)); };
        worker.postMessage(request);
      });
    } catch (error) {
      this.close();
      throw error;
    } finally {
      if (abort) signal.removeEventListener('abort', abort);
      worker.onmessage = worker.onerror = null;
    }
  }

  close() {
    this.worker?.terminate();
    this.worker = undefined;
  }
}
