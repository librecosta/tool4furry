import type { Capabilities, Issue, Media, Result, Spec } from './core';

export type Request =
  | { type: 'capabilities' }
  | { type: 'inspect'; file: File }
  | { type: 'extract'; file: File; trackId: number; spec: Spec; budget: number };
type Results = { capabilities: Capabilities; inspect: Media; extract: Result };
export type Response =
  | { type: 'progress'; value: number }
  | { type: 'done'; value: Results[keyof Results] }
  | { type: 'error'; code: Issue };

// The session waits for each job to settle before reusing the worker.
export class MediaWorker {
  private worker?: Worker;

  run<T extends Request>(request: T, signal: AbortSignal, progress?: (fraction: number) => void) {
    return new Promise<Results[T['type']]>((resolve, reject) => {
      signal.throwIfAborted();
      const worker = this.worker ??= new Worker(new URL('./extract.worker.ts', import.meta.url),
        { type: 'module', name: 't4f-video-to-audio' });
      let timer: ReturnType<typeof setTimeout>;
      const clear = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
        worker.onmessage = worker.onerror = null;
      };
      const stop = () => {
        clear();
        this.dispose();
        reject('worker');
      };
      const cancel = () => {
        worker.postMessage('cancel');
        timer = setTimeout(stop, 1500);
      };
      signal.addEventListener('abort', cancel, { once: true });
      worker.onerror = stop;
      worker.onmessage = ({ data }: MessageEvent<Response>) => {
        if (data.type === 'progress') {
          if (!signal.aborted) progress?.(data.value);
          return;
        }
        clear();
        if (data.type === 'error') reject(data.code);
        else resolve(data.value as Results[T['type']]);
      };
      worker.postMessage(request);
    });
  }

  dispose() {
    this.worker?.terminate();
    this.worker = undefined;
  }
}
