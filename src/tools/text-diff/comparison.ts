import { LocalError } from '../general/bounds';
import type { DiffResult } from './core';

export type DiffRequest = { left: string; right: string; ignore: boolean };
export type DiffResponse = { result: DiffResult } | { error: 'timeout' | 'resource' };
export interface DiffWorker {
  onmessage: ((event: MessageEvent<DiffResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent) => void) | null;
  postMessage(data: DiffRequest): void;
  terminate(): void;
}
function createWorker(): DiffWorker {
  if (typeof Worker === 'undefined') throw new LocalError("text-diff.thisBrowserDoesNotSupportBackgroundText");
  return new Worker(new URL('./diff.worker.ts', import.meta.url), { type: 'module', name: 't4f-text-diff' });
}
/** One cancellable comparison, with termination rather than queued obsolete work. */
export function runComparison(input: DiffRequest, signal: AbortSignal, factory = createWorker): Promise<DiffResult> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
    let worker: DiffWorker | undefined, timer: ReturnType<typeof setTimeout> | undefined, settled = false;
    const finish = (result?: DiffResult, error?: unknown) => {
      if (settled) return;
      settled = true; clearTimeout(timer); signal.removeEventListener('abort', abort);
      if (worker) { worker.onmessage = worker.onerror = worker.onmessageerror = null; worker.terminate(); }
      if (error) reject(error); else resolve(result!);
    };
    const abort = () => finish(undefined, new DOMException('Aborted', 'AbortError'));
    const failure = () => finish(undefined, new LocalError("text-diff.backgroundComparisonFailedRetryOrCompareA"));
    signal.addEventListener('abort', abort, { once: true });
    try {
      worker = factory();
      worker.onmessage = ({ data }) => {
        if ('result' in data) finish(data.result);
        else finish(undefined, data.error === 'timeout'
          ? new LocalError("text-diff.comparisonTimedOutCompareASmallerRange")
          : new LocalError("text-diff.textComparisonExceededThisDeviceSAvailable"));
      };
      worker.onerror = event => { event.preventDefault(); failure(); };
      worker.onmessageerror = failure;
      // Covers startup, tokenization and response cloning as well as edit search.
      timer = setTimeout(() => finish(undefined, new LocalError("text-diff.backgroundComparisonTimedOutCompareASmaller")), 5000);
      worker.postMessage(input);
    } catch (error) {
      finish(undefined, error instanceof LocalError ? error : new LocalError("text-diff.couldNotStartBackgroundComparisonRetryOr"));
    }
  });
}
