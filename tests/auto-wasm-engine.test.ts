// @vitest-environment node
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { AutoWasmEngine } from '../src/tools/auto-wasm/client';
import {
  defaultSettings, maxInputLength, type EngineRequest, type EngineResult, type WorkerResponse,
} from '../src/tools/auto-wasm/protocol';

const request = (code: string): EngineRequest => ({ ...defaultSettings, code });
const result: EngineResult = {
  output: '*a1 += a1 & 0x79D0A0C0 ^ 0xFE2FDFFF;', error: undefined, changed: true,
  statements: 1, simplified: 1, merged: 0, passes: 1,
  verification: { status: 'passed', cases: 256, code: 'sampled-checks' },
};

class WorkerHarness {
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null = null;
  onerror: Worker['onerror'] = null;
  onmessageerror: ((event: MessageEvent) => void) | null = null;
  terminate = vi.fn();
  sent: unknown[] = [];
  postMessage(message: unknown) { this.sent.push(message); }
  deliver(response: WorkerResponse) {
    this.onmessage?.({ data: response } as MessageEvent<WorkerResponse>);
  }
}

afterEach(() => vi.useRealTimers());

it('keeps one Worker, answers the matching request and stops it on demand', async () => {
  const port = new WorkerHarness();
  const factory = vi.fn(() => port);
  const engine = new AutoWasmEngine(factory);

  const first = engine.simplify(request('*a1 += *a2 ^ *a3;'));
  expect(port.sent[0]).toMatchObject({ kind: 'simplify', width: 32, mode: 'normal', code: '*a1 += *a2 ^ *a3;' });
  port.deliver({ kind: 'result', id: (port.sent[0] as { id: number }).id, result });
  expect(await first).toEqual(result);

  const second = engine.simplify(request('y = 1 ^ 1;'));
  expect(factory).toHaveBeenCalledOnce();
  port.deliver({ kind: 'result', id: (port.sent[1] as { id: number }).id, result });
  await second;
  engine.clear();
  expect(port.terminate).toHaveBeenCalledOnce();
});

it('preempts the previous request and rejects the terminated response', async () => {
  const firstPort = new WorkerHarness(), secondPort = new WorkerHarness();
  const engine = new AutoWasmEngine(vi.fn().mockReturnValueOnce(firstPort).mockReturnValueOnce(secondPort));
  const abandoned = expect(engine.simplify(request('a'))).rejects.toMatchObject({ code: 'cancelled' });
  const latest = engine.simplify(request('b'));
  expect(firstPort.terminate).toHaveBeenCalledOnce();
  secondPort.deliver({ kind: 'result', id: (secondPort.sent[0] as { id: number }).id, result });
  await abandoned;
  expect((await latest).output).toBe(result.output);
  engine.clear();
});

it('reports timeout, Worker failure and an oversized input, then restarts', async () => {
  vi.useFakeTimers();
  const first = new WorkerHarness(), second = new WorkerHarness(), third = new WorkerHarness();
  const engine = new AutoWasmEngine(vi.fn()
    .mockReturnValueOnce(first).mockReturnValueOnce(second).mockReturnValueOnce(third), 10);

  const timeout = expect(engine.simplify(request('a'))).rejects.toMatchObject({ code: 'timeout' });
  vi.advanceTimersByTime(10);
  await timeout;
  expect(first.terminate).toHaveBeenCalledOnce();

  const broken = expect(engine.simplify(request('b'))).rejects.toMatchObject({ code: 'worker' });
  second.deliver({ kind: 'failure', id: (second.sent[0] as { id: number }).id });
  await broken;

  const oversized = expect(engine.simplify(request('x'.repeat(maxInputLength + 1)))).rejects
    .toMatchObject({ code: 'too-large' });
  await oversized;

  const latest = engine.simplify(request('c'));
  third.deliver({ kind: 'result', id: (third.sent[0] as { id: number }).id, result });
  expect(await latest).toEqual(result);
  engine.clear();
});

it('ships a compiled engine module and its Go runtime glue', () => {
  const wasm = readFileSync('src/tools/auto-wasm/wasm/auto-wasm.wasm');
  expect(wasm.byteLength).toBeGreaterThan(1_000_000);
  expect(WebAssembly.validate(wasm)).toBe(true);
  const glue = readFileSync('src/tools/auto-wasm/go/wasm_exec.js', 'utf8');
  expect(glue.includes('globalThis.Go = class')).toBe(true);
});
