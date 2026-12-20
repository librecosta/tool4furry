import {
  defaultSelection, type Dimensions, type Failure, type Phase, type RemovalResult,
  type RunRequest, type Selection, type WorkerMessage,
} from './protocol';
import type { ResourceProgress } from '../image/onnx-assets';

export type InferenceState = {
  phase: Phase;
  selection: Selection;
  sessionReady: boolean;
  source?: Dimensions;
  progress?: ResourceProgress;
  error?: Failure;
  startedAt?: number;
  phaseStartedAt?: number;
  finishedAt?: number;
};

export function removalElapsed(state: InferenceState, now = performance.now()) {
  const end = state.finishedAt ?? now;
  return {
    totalMs: end - (state.startedAt ?? end),
    phaseMs: end - (state.phaseStartedAt ?? end),
  };
}

// One controller per workspace. Its worker owns the only resident ORT session.
export class BackgroundRemoval {
  private state: InferenceState = { phase: 'idle', selection: defaultSelection, sessionReady: false };
  private worker?: Worker;
  private pending?: RunRequest;
  private serial = 0;

  constructor(
    private readonly onChange: (state: InferenceState) => void,
    private readonly onResult: (result: RemovalResult, image: Blob, selection: Selection) => void,
  ) {}

  private update(patch: Partial<InferenceState>) {
    this.state = { ...this.state, ...patch };
    this.onChange(this.state);
  }

  private releaseWorker() {
    // Terminating the worker interrupts its requests and native inference.
    this.pending = undefined;
    this.worker?.terminate();
    this.worker = undefined;
  }

  dispose() {
    this.releaseWorker();
    if (this.state.sessionReady) this.update({ sessionReady: false });
  }

  select(selection: Selection) {
    if (selection.model === this.state.selection.model && selection.backend === this.state.selection.backend) return;
    this.releaseWorker();
    this.update({
      selection, sessionReady: false, phase: 'idle', progress: undefined, error: undefined,
      startedAt: undefined, phaseStartedAt: undefined, finishedAt: undefined,
    });
  }

  replaceSource() {
    const sessionReady = !this.pending && this.state.sessionReady;
    if (this.pending) this.releaseWorker();
    this.update({
      phase: 'idle', sessionReady, source: undefined, progress: undefined, error: undefined,
      startedAt: undefined, phaseStartedAt: undefined, finishedAt: undefined,
    });
  }

  run(image: Blob) {
    if (this.pending) return;
    const request = { ...this.state.selection, image, id: ++this.serial };
    const now = performance.now();
    const phase = this.state.sessionReady ? 'removing-background' : 'preparing-resources';
    this.pending = request;
    this.update({
      phase, source: undefined, progress: undefined, error: undefined,
      startedAt: now, phaseStartedAt: now, finishedAt: undefined,
    });
    if (this.pending !== request) return;
    try {
      const worker = this.worker ?? this.createWorker();
      worker.postMessage(request);
    } catch (error) {
      this.fail({ code: 'worker', message: String(error) });
    }
  }

  cancel() {
    if (!this.pending) return;
    this.releaseWorker();
    this.update({ phase: 'cancelled', sessionReady: false, progress: undefined, finishedAt: performance.now() });
  }

  private fail(error: Failure) {
    this.releaseWorker();
    this.update({ error, phase: 'failed', sessionReady: false, progress: undefined,
      finishedAt: this.state.finishedAt ?? performance.now() });
  }

  private createWorker() {
    const worker = new Worker(new URL('./inference.worker.ts', import.meta.url), { type: 'module' });
    this.worker = worker;
    worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (worker !== this.worker) return;
      if (data.type === 'device-lost') {
        this.fail({ code: 'device-lost', message: data.message });
        return;
      }
      const request = this.pending;
      if (!request || data.id !== request.id) return;

      switch (data.type) {
        case 'phase':
          if (data.phase !== this.state.phase) {
            // The worker enters inference only after its session is initialized.
            this.update({
              phase: data.phase, phaseStartedAt: performance.now(), progress: undefined,
              sessionReady: data.phase === 'removing-background' || this.state.sessionReady,
            });
          }
          break;
        case 'source':
          this.update({ source: data.source });
          break;
        case 'progress':
          this.update({ progress: data.progress });
          break;
        case 'completed':
          try {
            this.onResult(data.result, request.image, { model: request.model, backend: request.backend });
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.fail({ code: error instanceof RangeError ? 'memory' : 'result', message, phase: 'preparing-result' });
            break;
          }
          this.pending = undefined;
          this.update({ phase: 'completed', finishedAt: performance.now() });
          break;
        case 'failed':
          this.fail(data.error);
          break;
      }
    };
    worker.onerror = event => {
      if (worker !== this.worker) return;
      event.preventDefault();
      this.fail({ code: 'worker', message: event.message || 'The inference worker stopped unexpectedly.' });
    };
    worker.onmessageerror = () => {
      if (worker === this.worker) this.fail({ code: 'worker', message: 'The inference worker sent an unreadable result.' });
    };
    return worker;
  }
}
