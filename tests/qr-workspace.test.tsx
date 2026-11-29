import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import QrFoundation from '../src/tools/qr-code-generator/QrFoundation';
import type { VerifiedFile } from '../src/tools/qr-code-generator/delivery/files';
import type { FileKey } from '../src/tools/qr-code-generator/delivery/spec';

type Job = { key: FileKey; signal: AbortSignal; resolve: (value: VerifiedFile) => void };
const { files, previews } = vi.hoisted(() => ({ files: [] as Job[], previews: vi.fn() }));
vi.mock('../src/tools/qr-code-generator/delivery/files', async importOriginal => {
  const original = await importOriginal<typeof import('../src/tools/qr-code-generator/delivery/files')>();
  return {
    ...original,
    verifyPreview: previews,
    createVerifiedFile: (_: unknown, key: FileKey, signal: AbortSignal) =>
      new Promise<VerifiedFile>(resolve => { files.push({ key, signal, resolve }); }),
  };
});

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const field = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name });
const change = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });
const settle = (job: Job) => act(async () => job.resolve({ key: job.key, blob: new Blob(['png'], { type: 'image/png' }) }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = () => 'blob:preview';
    static revokeObjectURL = vi.fn();
  });
  files.length = 0;
  previews.mockReset().mockResolvedValue(undefined);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('debounces the preview independently and invalidates a late or delivered file after edits', async () => {
  render(<QrFoundation region="global" locale="en" />);
  change('Text or URL', ' second ');
  change('Text or URL', ' third ');
  await act(async () => { await vi.advanceTimersByTimeAsync(275); });
  expect(previews).toHaveBeenCalledTimes(1);
  expect(previews.mock.calls[0][0].payload.text).toBe(' third ');
  expect(screen.queryByRole('button', { name: 'Download file' })).toBeNull();
  fireEvent.click(button('Verify file'));
  expect(files[0].key.spec).toEqual({ size: 512, format: 'png' });
  change('Output size (px)', '513');
  expect(files[0].signal.aborted).toBe(true);
  await settle(files[0]);
  expect(screen.queryByRole('button', { name: 'Download file' })).toBeNull();
  fireEvent.click(button('Verify file'));
  expect(files[1].key.spec.size).toBe(513);
  await settle(files[1]);
  expect(button('Download file').disabled).toBe(false);
  change('Text or URL', 'new QR');
  expect(screen.queryByRole('button', { name: 'Download file' })).toBeNull();
});

it('lets the user cancel verification and retry without releasing the old result', async () => {
  const view = render(<QrFoundation region="global" locale="en" />);
  fireEvent.click(button('Verify file'));
  fireEvent.click(button('Cancel verification'));
  expect(files[0].signal.aborted).toBe(true);
  await settle(files[0]);
  expect(screen.getByText('File verification cancelled.')).toBeTruthy();
  fireEvent.click(button('Verify file'));
  expect(files).toHaveLength(2);
  view.unmount();
  expect(files[1].signal.aborted).toBe(true);
});

it('restores an old share only through the explicit action and keeps original newlines', async () => {
  render(<QrFoundation region="global" locale="en" />);
  const content = ' 雪\r\nA ';
  const share = Buffer.from(JSON.stringify({
    version: 1, content, terrain: { id: 'dunes', revision: 1, seed: 100 },
    artwork: { id: 'aeolian', revision: 1 }, qr: { errorCorrectionLevel: 'Q' },
  })).toString('base64url');
  fireEvent.click(screen.getByText('Restore content from an older recipe'));
  change('Older share fragment', share);
  expect(field('Text or URL').value).toBe('https://example.com');
  fireEvent.click(button('Restore text and error correction'));
  expect(field('Text or URL').value).toBe(' 雪 A ');
  await act(async () => { await vi.advanceTimersByTimeAsync(275); });
  expect(previews.mock.calls[0][0].payload.text).toBe(content);
  expect(previews.mock.calls[0][0].matrix.ecc).toBe('Q');
});
