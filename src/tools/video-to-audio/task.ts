import type { AudioInfo } from '../media/audio-timing';
import type { Peaks, OutputBlock } from '../media/pcm';
import type { Capabilities, Clip, Issue, Media, Result, Spec, Stage, Track } from './core';

export type Request =
  | { type: 'capabilities' }
  | { type: 'inspect'; file: File }
  | { type: 'overview'; file: File; track: Track }
  | { type: 'play'; file: File; track: Track; info: AudioInfo; from: number; to: number }
  | { type: 'extract'; file: File; trackId: number; spec: Spec; budget: number; clip?: Clip; handle?: FileSystemFileHandle };
type Results = { capabilities: Capabilities; inspect: Media; extract: Result; overview: Peaks; play: void };
export type Response =
  | { type: 'progress'; value: number }
  | { type: 'stage'; value: Stage }
  | { type: 'timing'; info: AudioInfo }
  | { type: 'samples'; block: OutputBlock }
  | { type: 'done'; value: Results[keyof Results] }
  | { type: 'error'; code: Issue };

type Events = {
  progress?: (fraction: number) => void;
  stage?: (stage: Stage) => void;
  timing?: (info: AudioInfo) => void;
  samples?: (block: OutputBlock) => Promise<void>;
};

// The session waits for each job to settle before reusing the worker.
export class MediaWorker {
  private worker?: Worker;

  run<T extends Request>(request: T, signal: AbortSignal, events: Events = {}) {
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
          if (!signal.aborted) events.progress?.(data.value);
          return;
        }
        if (data.type === 'stage') {
          if (!signal.aborted) events.stage?.(data.value);
          return;
        }
        if (data.type === 'timing') {
          if (!signal.aborted) events.timing?.(data.info);
          return;
        }
        if (data.type === 'samples') {
          if (!signal.aborted) void events.samples!(data.block).then(() => {
            if (!signal.aborted) worker.postMessage('ack');
          }, stop);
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

// Each audition or waveform belongs to one dialog and can be stopped independently of exports.
export async function preview<T extends Extract<Request, { type: 'overview' | 'play' }>>(
  request: T, signal: AbortSignal, events: Events,
) {
  const worker = new MediaWorker();
  try {
    return await worker.run(request, signal, events);
  } finally {
    worker.dispose();
  }
}
