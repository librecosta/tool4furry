import type { EngineIssue, EngineResult, EngineVerification, WorkerRequest, WorkerResponse } from './protocol';
import wasmUrl from './wasm/auto-wasm.wasm?url&no-inline';
import './go/wasm_exec.js';

// The Go runtime reports readiness on globalThis once main() has installed the
// API object. Booting compiles a multi-megabyte module, so allow real time.
const bootDeadline = 30_000;

let bootAttempt: Promise<void> | undefined;
let chain: Promise<void> = Promise.resolve();

function post(response: WorkerResponse) {
  self.postMessage(response);
}

async function boot() {
  const Go = globalThis.Go;
  if (!Go) throw new Error('Go runtime unavailable');
  const runtime = new Go();
  const response = await fetch(wasmUrl, { redirect: 'error' });
  if (!response.ok) throw new Error('AutoWASM module HTTP ' + response.status);
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), runtime.importObject);
  void runtime.run(instance);
  const deadline = performance.now() + bootDeadline;
  while (!globalThis.autoWasmReady) {
    if (performance.now() > deadline) throw new Error('AutoWASM runtime did not start');
    await new Promise(resolve => setTimeout(resolve, 8));
  }
}

async function simplify({ id, kind: _, ...request }: WorkerRequest) {
  try {
    bootAttempt ??= boot();
    await bootAttempt;
    const api = globalThis.autoWasmApi;
    if (!api) throw new Error('AutoWASM API unavailable');
    const result = JSON.parse(api.simplify(JSON.stringify(request))) as EngineResult;
    if (
      typeof result.output !== 'string' ||
      (result.error !== undefined && typeof result.error.code !== 'string') ||
      (result.warnings !== undefined && !result.warnings.every(warning => typeof warning.code === 'string'))
    )
      throw new Error('Unexpected AutoWASM response');
    post({ kind: 'result', id, result });
  } catch {
    // A failed boot is retryable; the client terminates and replaces the Worker on timeout.
    bootAttempt = undefined;
    post({ kind: 'failure', id });
  }
}

// One engine call at a time: the Go runtime is single threaded.
self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  chain = chain.then(() => simplify(data));
};

export type { EngineIssue, EngineVerification, WorkerResponse };
