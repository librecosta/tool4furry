// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import * as image from '../src/i18n/resources/image';
import * as stitcher from '../src/i18n/resources/image-stitcher';
import * as workbench from '../src/i18n/resources/ui-workbench';
import ImageStitcher from '../src/tools/image-stitcher/ImageStitcher';
import { stitchMessages } from '../src/tools/image-stitcher/messages';
import { installTestMessages } from './fixtures/messages';
import { setViewport } from './fixtures/viewport';
import './fixtures/react-cleanup';

installTestMessages([image, stitcher, workbench]);
vi.mock('../src/tools/image/browser-codec', () => ({
  detectCapabilities: async () => ({ webp: { supported: false }, avif: { supported: false } }),
  readImageSource: async (file: File) => ({ file, blob: file, info: { format: 'png' }, width: file.name === 'wide.png' ? 400 : 200, height: 200 }),
  decodeChecked: async () => ({ close() {} }),
}));

afterEach(() => vi.restoreAllMocks());

it('accumulates pointer deltas between renders and commits just one framing change', async () => {
  setViewport();
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('PointerEvent', class extends MouseEvent { pointerId = 1; });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(640);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(480);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 640, 480));
  const canvas2d: { getContext(id: '2d'): Partial<CanvasRenderingContext2D> | null } = HTMLCanvasElement.prototype;
  vi.spyOn(canvas2d, 'getContext').mockReturnValue({
    resetTransform() {}, clearRect() {}, scale() {}, translate() {}, rotate() {}, drawImage() {},
    fillRect() {}, save() {}, restore() {}, beginPath() {}, rect() {}, roundRect() {}, clip() {},
  });

  const t = stitchMessages('en');
  const button = (name: string) => screen.getByRole('button', { name });
  const files = ['wide.png', 'a.png', 'b.png'].map(name => new File(['image'], name, { type: 'image/png' }));
  render(<ImageStitcher locale="en" region="global" />);
  fireEvent.change(screen.getByLabelText(t.choose, { selector: 'input' }), { target: { files } });
  fireEvent.click(await screen.findByRole('button', { name: t.grid }));
  fireEvent.click(screen.getByRole('button', { name: new RegExp('^' + t.cover) }));
  fireEvent.click(button(t.frame));
  fireEvent.click(button(t.actual));
  const canvas = screen.getByRole('region', { name: t.viewport });
  canvas.setPointerCapture = vi.fn();
  // The 400 × 200 photo can travel 100 px either way in a 200 × 200 cell.
  fireEvent.pointerDown(canvas, { clientX: 320, clientY: 240 });
  act(() => {
    for (let x = 315; x > 220; x -= 5) fireEvent.pointerMove(canvas, { clientX: x, clientY: 240 });
    fireEvent.pointerUp(canvas, { clientX: 220, clientY: 240 });
  });
  expect(button(t.positions[5]).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(button(t.done));
  fireEvent.click(button(t.undo));
  fireEvent.click(button(t.frame));
  expect(button(t.center).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(button(t.done));
  fireEvent.click(button(t.redo));
  fireEvent.click(button(t.frame));
  expect(button(t.positions[5]).getAttribute('aria-pressed')).toBe('true');
});
