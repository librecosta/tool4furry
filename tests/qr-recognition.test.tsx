import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { act, fireEvent, render } from '@testing-library/react';
import QRCode from 'qrcode';
import { beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { QrImageRecognition } from '../src/tools/qr-code-generator/QrImageRecognition';
import { recognizeQrImage } from '../src/tools/qr-code-generator/verification/recognition';
import type { ScanRequest } from '../src/tools/qr-code-generator/verification/scan';

const closeBitmap = vi.fn();
const terminate = vi.fn();
const decode = vi.fn();
const fill = vi.fn();
const draw = vi.fn();
const context = { fillStyle: '', fillRect: fill, drawImage: draw, getImageData: vi.fn() };
const scanner = {
  location: window.location,
  onmessage: undefined as ((event: MessageEvent<ScanRequest>) => void) | undefined,
  postMessage: (data: unknown) => receive(data),
};
let receive: (response: unknown) => void;
let canvas: HTMLCanvasElement;
let worker: Worker;
const dispatch = vi.fn();

beforeAll(async () => {
  vi.stubGlobal('self', scanner);
  await import('../src/tools/qr-code-generator/verification/qr-scan.worker');
});

beforeEach(() => {
  vi.clearAllMocks();
  decode.mockResolvedValue({ width: 80, height: 48, close: closeBitmap });
  vi.stubGlobal('createImageBitmap', decode);
  const canvasPrototype: { getContext(type: '2d'): CanvasRenderingContext2D | null } = HTMLCanvasElement.prototype;
  vi.spyOn(canvasPrototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    canvas = this;
    return context as unknown as CanvasRenderingContext2D;
  });
  dispatch.mockImplementation((request: ScanRequest) => {
    queueMicrotask(() => scanner.onmessage?.(new MessageEvent('message', { data: request })));
  });
  vi.stubGlobal('self', scanner);
  vi.stubGlobal('Worker', class {
    constructor() {
      worker = this as unknown as Worker;
      receive = data => worker.onmessage?.(new MessageEvent('message', { data }));
    }
    terminate = terminate;
    postMessage = dispatch;
  });
});

async function fixture(name = 'transparent.png') {
  const bytes = await readFile(join('tests', 'fixtures', 'images', name));
  return new File([bytes], name, { type: 'application/octet-stream' });
}

function symbolPixels(text: string, inverse: boolean) {
  const { modules } = QRCode.create(text);
  const cell = 5;
  const edge = (modules.size + 8) * cell;
  const data = new Uint8ClampedArray(edge * edge * 4).fill(255);
  for (let y = 0; y < edge; y++) for (let x = 0; x < edge; x++) {
    const row = Math.floor(y / cell) - 4;
    const col = Math.floor(x / cell) - 4;
    const dark = row >= 0 && col >= 0 && row < modules.size && col < modules.size && modules.get(row, col);
    const value = Boolean(dark) !== inverse ? 0 : 255;
    const offset = (y * edge + x) * 4;
    data.fill(value, offset, offset + 3);
  }
  return { data, width: edge, height: edge };
}

it.each([false, true])('recognizes exact UTF-8 text via jsQR with inverse=%s', async inverse => {
  const text = '  雪🦊\r\nA  ';
  const pixels = symbolPixels(text, inverse);
  context.getImageData.mockReturnValue(pixels);
  await expect(recognizeQrImage(await fixture(), new AbortController().signal)).resolves.toBe(text);
  expect(decode.mock.calls[0][0].type).toBe('image/png');
  expect(fill).toHaveBeenCalledWith(0, 0, 80, 48);
  expect(dispatch).toHaveBeenCalledWith({ pixels, expected: undefined }, [pixels.data.buffer]);
  expect([canvas.width, canvas.height]).toEqual([0, 0]);
  expect(closeBitmap).toHaveBeenCalledTimes(1);
  expect(terminate).toHaveBeenCalledTimes(1);
});

it.each([
  ['unsupported.gif', 'Choose a static PNG'],
  ['animated.png', 'Choose a static PNG'],
  ['over-edge.png', '8,192 px'],
  ['truncated.png', 'The image could not be read'],
])('rejects %s before native decode or scanning', async (name, message) => {
  await expect(recognizeQrImage(await fixture(name), new AbortController().signal)).rejects.toThrow(message);
  expect(decode).not.toHaveBeenCalled();
  expect(dispatch).not.toHaveBeenCalled();
});

it.each([
  [null, 'No QR code was detected'],
  [{ text: 'A', bytes: Uint8Array.of(66) }, 'losslessly as UTF-8 text'],
  [{ text: 'a'.repeat(2001), bytes: new Uint8Array() }, '2,000 UTF-16 code units'],
])('refuses unmapped scanner output (%#)', async (response, message) => {
  context.getImageData.mockReturnValue(symbolPixels('A', false));
  dispatch.mockImplementation(() => queueMicrotask(() => receive(response)));
  await expect(recognizeQrImage(await fixture(), new AbortController().signal)).rejects.toThrow(message);
  expect(terminate).toHaveBeenCalledTimes(1);
});

it('terminates an in-flight scan and closes browser resources when cancelled', async () => {
  const controller = new AbortController();
  context.getImageData.mockReturnValue(symbolPixels('A', false));
  dispatch.mockImplementation(() => controller.abort());
  await expect(recognizeQrImage(await fixture(), controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  expect(terminate).toHaveBeenCalledTimes(1);
  expect(closeBitmap).toHaveBeenCalledTimes(1);
  expect([canvas.width, canvas.height]).toEqual([0, 0]);
});

it('does not import a result after the original content changes during recognition', async () => {
  const onContent = vi.fn();
  const file = await fixture();
  context.getImageData.mockReturnValue(symbolPixels('new content', false));
  dispatch.mockImplementation(() => {});
  const view = render(<QrImageRecognition locale="en" contentRevision="prior" onContent={onContent} />);
  const input = view.container.querySelector('[data-qr-recognition-input]')!;
  fireEvent.change(input, { target: { files: [file] } });
  await vi.waitFor(() => expect(dispatch).toHaveBeenCalledTimes(1));
  view.rerender(<QrImageRecognition locale="en" contentRevision="kept" onContent={onContent} />);
  await act(async () => receive({ text: 'new content', bytes: new TextEncoder().encode('new content') }));
  expect(terminate).toHaveBeenCalledTimes(1);
  expect(onContent).not.toHaveBeenCalled();
});
