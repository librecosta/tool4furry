import { maxInputLength, type EngineRequest, type EngineResult, type WorkerResponse } from './protocol';

type WorkerPort = Pick<Worker, 'terminate' | 'onerror' | 'onmessageerror'> & {
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null;
  postMessage(message: unknown): void;
};

export class AutoWasmError extends Error {
  constructor(public readonly code: 'unavailable' | 'too-large' | 'worker' | 'timeout' | 'cancelled') {
    super(code);
  }
}

function createWorker(): WorkerPort {
  if (typeof Worker === 'undefined') throw new AutoWasmError('unavailable');
  return new Worker(new URL('./auto-wasm.worker.ts', import.meta.url), { type: 'module', name: 't4f-auto-wasm' });
}

type Pending = {
  timer: ReturnType<typeof setTimeout>;
  resolve(result: EngineResult): void;
  reject(error: AutoWasmError): void;
};

/**
 * One reusable, tool-owned Worker around the compiled engine. The Go runtime
 * keeps its heap between calls; cancellation and timeouts terminate it and the
 * next call boots a fresh instance.
 */
export class AutoWasmEngine {
  private worker?: WorkerPort;
  private pending?: Pending;
  private sequence = 0;

  constructor(private readonly factory = createWorker, private readonly deadline = 30_000) {}

  async simplify(request: EngineRequest): Promise<EngineResult> {
    if (request.code.length > maxInputLength) throw new AutoWasmError('too-large');
    // A newer request replaces the running one; an idle runtime keeps its heap.
    if (this.pending) this.clear('cancelled');
    const id = ++this.sequence;
    return new Promise<EngineResult>((resolve, reject) => {
      try {
        const worker = this.start();
        const timer = setTimeout(() => this.clear('timeout'), this.deadline);
        this.pending = { timer, resolve, reject };
        worker.postMessage({ kind: 'simplify', id, ...request });
      } catch (error) {
        this.clear('worker');
        reject(error instanceof AutoWasmError ? error : new AutoWasmError('worker'));
      }
    });
  }

  clear(code: AutoWasmError['code'] = 'cancelled') {
    const worker = this.worker;
    this.worker = undefined;
    if (worker) {
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      worker.terminate();
    }
    const pending = this.pending;
    this.pending = undefined;
    if (pending) {
      clearTimeout(pending.timer);
      pending.reject(new AutoWasmError(code));
    }
  }

  private start() {
    if (this.worker) return this.worker;
    const worker = this.factory();
    this.worker = worker;
    worker.onmessage = ({ data }) => {
      if (this.worker !== worker || !this.pending) return;
      const pending = this.pending;
      this.pending = undefined;
      clearTimeout(pending.timer);
      if (data.kind === 'result') pending.resolve(data.result);
      else {
        this.clear('worker');
        pending.reject(new AutoWasmError('worker'));
      }
    };
    worker.onerror = event => {
      event.preventDefault();
      if (this.worker === worker) this.clear('worker');
    };
    worker.onmessageerror = () => {
      if (this.worker === worker) this.clear('worker');
    };
    return worker;
  }
}
