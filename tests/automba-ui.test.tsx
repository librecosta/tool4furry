import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tooltip } from '@base-ui/react/tooltip';
import { beforeEach, expect, it, vi } from 'vitest';
import { EditorView } from '@codemirror/view';
import type { EngineRequest, EngineResult } from '../src/tools/automba/protocol';
import { setViewport } from './setup';
import { editorDOM } from './fixtures/editor-dom';

const state = vi.hoisted(() => ({ engines: [] as {
  calls: EngineRequest[]; cleared: number;
  pending?: { resolve(value: EngineResult): void; reject(error: unknown): void };
}[] }));

vi.mock('../src/tools/automba/client', () => {
  class AutoMBAError extends Error {
    constructor(public readonly code: string) { super(code); }
  }
  class AutoMBAEngine {
    calls: EngineRequest[] = [];
    cleared = 0;
    pending?: { resolve(value: EngineResult): void; reject(error: unknown): void };
    constructor() { state.engines.push(this); }
    simplify(request: EngineRequest) {
      this.calls.push(request);
      return new Promise<EngineResult>((resolve, reject) => { this.pending = { resolve, reject }; });
    }
    clear() { this.cleared++; }
  }
  return { AutoMBAEngine, AutoMBAError };
});

vi.mock('../src/tools/general/ui', async (original) => ({
  ...(await original<typeof import('../src/tools/general/ui')>()),
  saveBlob: vi.fn(),
}));

const AutoMBA = (await import('../src/tools/automba/AutoMBA')).default;
const { saveBlob } = await import('../src/tools/general/ui');
const { AutoMBAError } = await import('../src/tools/automba/client');

const answer = (patch: Partial<EngineResult> = {}): EngineResult => ({
  output: 'y = a1 + 1 ^ 0xFF;', changed: true, statements: 2, simplified: 1, merged: 0, passes: 1,
  steps: [{ line: 2, before: 'a1 + 1 ^ 0xFF', after: 'a1 + 1 ^ 0xFF', reason: 'kept' }],
  ...patch,
});

const clipboard = vi.fn().mockResolvedValue(undefined);
beforeEach(() => {
  editorDOM();
  setViewport();
  vi.clearAllMocks();
  state.engines.length = 0;
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: clipboard } });
});

function setup(locale: 'zh' | 'en' = 'en') {
  return render(<Tooltip.Provider>
    <AutoMBA locale={locale} region="cn" />
  </Tooltip.Provider>);
}

const engine = () => state.engines.at(-1)!;
const output = () => EditorView.findFromDOM(screen.getByRole('textbox', { name: 'Simplified output' })!)!
  .state.doc.toString();
const input = (text: string) => act(() => {
  const view = EditorView.findFromDOM(screen.getByRole('textbox', { name: 'C / MBA input' }))!;
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text }, userEvent: 'input.paste' });
});
// The module and Go runtime load on the first explicit run.
const start = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Simplify' }));
  await waitFor(() => expect(engine().calls).toHaveLength(1));
};

it('runs the local engine on request, then shows statistics, steps and delivery', async () => {
  setup();
  expect(engine().calls).toHaveLength(0);
  expect(output()).toBe('');
  await start();
  expect(engine().calls[0]).toMatchObject({ width: 32, mode: 'normal', signed: true, extendedC: true });
  expect(engine().calls[0].code).toContain('0xFC07DCEF');
  expect(output()).toBe('');
  await act(async () => engine().pending!.resolve(answer()));
  await waitFor(() => expect(output()).toBe('y = a1 + 1 ^ 0xFF;'));
  expect(screen.getByText('2 statements · 1 simplified · 0 merged')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Steps' }));
  expect(screen.getByText('Kept')).toBeTruthy();
  expect(screen.getByText('Per-statement before and after for the current run.')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Copy result' }));
  await waitFor(() => expect(clipboard).toHaveBeenLastCalledWith('y = a1 + 1 ^ 0xFF;'));
  expect(await screen.findByText('Copied')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Download C' }));
  expect(vi.mocked(saveBlob).mock.calls[0][1]).toBe('automba.c');
});

it('localizes engine codes, warnings and the sampled equivalence result', async () => {
  setup();
  await start();
  await act(async () => engine().pending!.resolve(answer({
    output: '', error: { code: 'no-matching-statement' },
    warnings: [{ code: 'unparsed-expression', detail: 'sub_1(*a1)' }],
  })));
  expect(await screen.findByText('No statement matched the root variables.')).toBeTruthy();
  expect(screen.getByText('sub_1(*a1)')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Copy result' })).toHaveProperty('disabled', true);

  input('*a1 += *a2 ^ *a3;');
  await waitFor(() => expect(engine().calls).toHaveLength(2));
  await act(async () => engine().pending!.resolve(answer({
    output: '*a1 += *a2 ^ *a3;',
    changed: false,
    warnings: [{ code: 'dead-code-skipped' }],
    verification: { status: 'passed', cases: 256, code: 'sampled-checks', detail: 'v1, *a2' },
  })));
  expect(await screen.findByText('Dead-code removal would have deleted every statement, so it was skipped.')).toBeTruthy();
  expect(await screen.findByText('Passed 256 sampled differential checks.')).toBeTruthy();
  expect(screen.getByText(/Not compared: v1, \*a2/)).toBeTruthy();
  expect(screen.getByText('The input is already in its simplified form.')).toBeTruthy();
});

it('switches mode and width, gates root merge controls, and reports a timeout instead of a stale result', async () => {
  const user = userEvent.setup();
  setup();
  await start();
  await act(async () => engine().pending!.resolve(answer()));
  await waitFor(() => expect(output()).toBe('y = a1 + 1 ^ 0xFF;'));

  expect(screen.getByRole('textbox', { name: 'Root variables' })).toHaveProperty('disabled', true);
  expect(screen.getByRole('note').textContent).toContain('Normal · Simplifies each statement in place');
  const temporary = () => screen.getByRole('checkbox', { name: 'Keep call and load temporaries' });
  expect(temporary().hasAttribute('data-disabled')).toBe(true);
  await user.click(screen.getByRole('combobox', { name: 'Mode' }));
  await user.click(await screen.findByRole('option', { name: 'Root merge' }));
  await waitFor(() => expect(engine().calls.at(-1)!.mode).toBe('refs'));
  expect(screen.getByRole('note').textContent).toContain('Root merge · Inlines aggressively by root variables');
  expect(screen.getByRole('textbox', { name: 'Root variables' })).toHaveProperty('disabled', false);
  expect(temporary().hasAttribute('data-disabled')).toBe(false);

  await act(async () => engine().pending!.resolve(answer()));
  fireEvent.click(screen.getByRole('button', { name: '64' }));
  await waitFor(() => expect(engine().calls.at(-1)!.width).toBe(64));
  await act(async () => engine().pending!.reject(new AutoMBAError('timeout')));
  expect(await screen.findByText('The engine did not finish in time. Use a smaller input or turn off extra passes.')).toBeTruthy();
  expect(output()).toBe('');
});

it('stops sending work when the input is cleared', async () => {
  setup();
  await start();
  await act(async () => engine().pending!.resolve(answer()));
  input('');
  await waitFor(() => expect(output()).toBe(''));
  expect(engine().calls).toHaveLength(1);
});
