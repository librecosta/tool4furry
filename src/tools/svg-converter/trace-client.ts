import { fail } from '../general/bounds';
import type { RasterPixels, TraceSettings, VectorResult } from './vector';

export function traceInWorker({ data, width, height }: RasterPixels, settings: TraceSettings, signal: AbortSignal): Promise<VectorResult> {
  signal.throwIfAborted();
  const worker = new Worker(new URL('./vectorize.worker.ts', import.meta.url), { type: 'module' });
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timeout);
      signal.removeEventListener('abort', abort);
      worker.terminate();
    };
    const rejectTrace = (kind?: string) => {
      stop();
      try {
        if (kind === 'budget') fail("svg-converter.tooManyPathsReduceTheNumberOf");
        if (kind === 'empty') fail("svg-converter.noVisibleShapesWereFoundAdjustThe");
        if (kind === 'timeout') fail("svg-converter.tracingTimedOutReduceColorsOrDetail");
        fail("svg-converter.tracingFailedRetryOrSelectAnotherImage");
      } catch (error) { reject(error); }
    };
    const abort = () => { stop(); reject(signal.reason); };
    const timeout = setTimeout(() => rejectTrace('timeout'), 60_000);
    worker.onmessage = ({ data }: MessageEvent<VectorResult | { error: string }>) => {
      if ('error' in data) { rejectTrace(data.error); return; }
      stop();
      resolve(data);
    };
    worker.onerror = () => rejectTrace();
    worker.onmessageerror = () => rejectTrace();
    signal.addEventListener('abort', abort, { once: true });
    try { worker.postMessage({ source: { data, width, height }, settings }, [data.buffer as ArrayBuffer]); }
    catch { rejectTrace(); }
  });
}
