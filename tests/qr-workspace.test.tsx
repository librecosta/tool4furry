// @vitest-environment jsdom
import { Tooltip } from '@base-ui/react/tooltip';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { QrOptionRow } from '../src/tools/qr-code-generator/QrOptionRow';
import QrStudio from '../src/tools/qr-code-generator/QrStudio';
import type { QrBackground, QrPhotoResource } from '../src/tools/qr-code-generator/background';
import type { ExportedFile } from '../src/tools/qr-code-generator/delivery/files';
import type { FileKey } from '../src/tools/qr-code-generator/delivery/spec';
import { QrOutputError, type QrDesign } from '../src/tools/qr-code-generator/rendering/artwork';
import './fixtures/react-cleanup';
import * as qrCodeGeneratorMessages from '../src/i18n/resources/qr-code-generator';
import * as uiCreativeAssetsMessages from '../src/i18n/resources/ui-creative-assets';
import * as uiDateTimeMessages from '../src/i18n/resources/ui-date-time';
import * as generalMessages from '../src/i18n/resources/general';
import { installTestMessages } from './fixtures/messages';

installTestMessages([qrCodeGeneratorMessages, uiCreativeAssetsMessages, uiDateTimeMessages, generalMessages]);

type Job = { design: QrDesign; key: FileKey; signal: AbortSignal; resolve: (value: ExportedFile) => void; reject: (error: Error) => void };
const { files, previews } = vi.hoisted(() => ({ files: [] as Job[], previews: vi.fn() }));
vi.mock('../src/tools/qr-code-generator/delivery/files', async importOriginal => {
  const original = await importOriginal<typeof import('../src/tools/qr-code-generator/delivery/files')>();
  return {
    ...original,
    verifyPreview: previews,
    createExportFile: (design: QrDesign, key: FileKey, signal: AbortSignal) =>
      new Promise<ExportedFile>((resolve, reject) => { files.push({ design, key, signal, resolve, reject }); }),
  };
});

vi.mock('../src/tools/qr-code-generator/use-qr-background', () => {
  const photo: QrPhotoResource = {
    href: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYGAAAAAEAAH2FzhVAAAAAElFTkSuQmCC',
    width: 1, height: 1,
  };
  return {
    useQrBackground: (background: QrBackground) => ({
      photo: background.photo ? photo : undefined,
      status: background.photo ? 'ready' : 'idle',
      selectLocal: vi.fn(), clearLocal: vi.fn(),
    }),
  };
});

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const renderStudio = () => render(<Tooltip.Provider><QrStudio region="global" locale="en" /></Tooltip.Provider>);
const field = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name });
const change = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });
const advance = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const settle = (job: Job) => act(async () => job.resolve({ key: job.key, blob: new Blob(['qr'], { type: 'image/png' }) }));
const downloaded: string[] = [];

function chooseContentType(name: string) {
  fireEvent.click(button('Content type'));
  fireEvent.click(screen.getByRole('menuitemradio', { name }));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = () => 'blob:preview';
    static revokeObjectURL = vi.fn();
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    downloaded.push(this.download);
  });
  files.length = 0;
  downloaded.length = 0;
  previews.mockReset().mockResolvedValue(undefined);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('debounces URL editing and preserves the exact URL in the generated preview', async () => {
  renderStudio();
  const value = 'https://example.com/Case%2f?x=A%2B#Part';
  change('URL', value);
  await advance(399);
  expect(previews).not.toHaveBeenCalled();
  await advance(1);
  await advance(275);
  expect(previews).toHaveBeenCalledTimes(1);
  expect(previews.mock.calls[0][0].payload.text).toBe(value);
});

it('lists the nine QR content types without an image recognition action', () => {
  renderStudio();
  fireEvent.click(button('Content type'));
  const menu = within(screen.getByRole('menu', { name: 'Content type' }));
  expect(menu.getAllByRole('menuitemradio').map(option => option.textContent)).toEqual([
    'URL', 'Text', 'Wi-Fi', 'vCard', 'Email', 'Phone', 'SMS', 'Location', 'Event',
  ]);
  expect(menu.queryByRole('menuitem')).toBeNull();
  expect(screen.queryByLabelText('Image containing a QR code')).toBeNull();
});

it('keeps the current design and export when a content draft is cancelled, then invalidates the export on apply', async () => {
  renderStudio();
  fireEvent.click(button('Basic square'));
  fireEvent.click(within(screen.getByRole('group', { name: 'Error correction' })).getByRole('button', { name: 'H' }));
  change('Output size (pixels)', '640');
  fireEvent.click(button('Download 2D SVG'));
  const prior = files[0];
  expect(prior.design.payload.text).toBe('https://example.com');

  chooseContentType('Email');
  let editor = within(screen.getByRole('dialog', { name: 'Email' }));
  fireEvent.change(editor.getByRole('textbox', { name: 'Recipient' }), { target: { value: 'draft@example.com' } });
  await advance(275);
  expect(previews.mock.lastCall?.[0].payload.text).toBe('https://example.com');
  fireEvent.click(editor.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('dialog', { name: 'Email' })).toBeNull();
  expect(field('URL').value).toBe('https://example.com');
  expect(prior.signal.aborted).toBe(false);

  await advance(300);
  chooseContentType('Email');
  editor = within(screen.getByRole('dialog', { name: 'Email' }));
  const recipient = editor.getByRole<HTMLInputElement>('textbox', { name: 'Recipient' });
  expect(recipient.value).toBe('hello@example.com');
  fireEvent.change(recipient, { target: { value: 'confirmed@example.com' } });
  fireEvent.click(editor.getByRole('button', { name: 'Apply' }));
  expect(screen.queryByRole('dialog', { name: 'Email' })).toBeNull();
  expect(button('Edit QR content').textContent).toBe('confirmed@example.com');
  expect(prior.signal.aborted).toBe(true);
  await settle(prior);
  expect(downloaded).toEqual([]);
  expect(button('Basic square').getAttribute('aria-pressed')).toBe('true');
  expect(within(screen.getByRole('group', { name: 'Error correction' }))
    .getByRole('button', { name: 'H' }).getAttribute('aria-pressed')).toBe('true');

  fireEvent.click(button('Download 2D SVG'));
  const current = files[1];
  expect(current.design.payload.text).toBe('mailto:confirmed@example.com?subject=Hello&body=Welcome');
  expect(current.key.spec).toEqual({ size: 640, format: 'svg' });
  await settle(current);
  expect(downloaded).toHaveLength(1);
});

it('preserves raw mixed line endings and spaces through multiline paste, editing, encoding and export', async () => {
  renderStudio();
  chooseContentType('Text');
  const editor = within(screen.getByRole('dialog', { name: 'Text' }));
  const input = editor.getByRole<HTMLTextAreaElement>('textbox', { name: 'Content' });
  const pasted = '  第一行\rSecond\nThird\r\nFourth 🦊  ';
  input.setSelectionRange(0, input.value.length);
  fireEvent.paste(input, { clipboardData: { getData: () => pasted } });
  expect(input.value).toBe('  第一行\nSecond\nThird\nFourth 🦊  ');
  fireEvent.change(input, { target: { value: input.value.replace('Third', 'Updated') } });
  fireEvent.click(editor.getByRole('button', { name: 'Apply' }));

  const expected = pasted.replace('Third', 'Updated');
  await advance(275);
  expect(previews.mock.lastCall?.[0].payload.text).toBe(expected);
  expect(previews.mock.lastCall?.[0].payload.bytes).toEqual(new TextEncoder().encode(expected));
  fireEvent.click(button('Download 2D PNG'));
  expect(files[0].design.payload.text).toBe(expected);
});

it('conceals Wi-Fi passwords and the full encoded payload until explicitly revealed', async () => {
  renderStudio();
  const writeText = vi.fn().mockResolvedValue(undefined);
  const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

  try {
    chooseContentType('Wi-Fi');
    const editor = within(screen.getByRole('dialog', { name: 'Wi-Fi' }));
    const password = editor.getByLabelText<HTMLInputElement>(/^Password/);
    const secret = 'example;password';
    expect(password.type).toBe('password');
    fireEvent.change(password, { target: { value: secret } });
    fireEvent.click(editor.getByRole('button', { name: 'Show password' }));
    expect(password.type).toBe('text');
    fireEvent.click(editor.getByRole('button', { name: 'Hide password' }));
    expect(password.type).toBe('password');
    fireEvent.click(editor.getByRole('button', { name: 'Apply' }));
    expect(button('Edit QR content').textContent).toBe('LibreCosta-Guest');
    expect(screen.queryByText(secret)).toBeNull();

    fireEvent.click(button('View encoded content'));
    let inspector = within(screen.getByRole('dialog', { name: 'View encoded content' }));
    expect(inspector.queryByLabelText('Encoded content')).toBeNull();
    expect(inspector.queryByRole('button', { name: 'Copy encoded content' })).toBeNull();
    fireEvent.click(inspector.getByRole('button', { name: 'Reveal encoded content' }));
    const payload = 'WIFI:T:WPA;S:LibreCosta-Guest;P:example\\;password;;';
    expect(inspector.getByLabelText('Encoded content').textContent).toBe(payload);
    expect(inspector.queryByText(/UTF-8 bytes · QR version/)).toBeNull();
    const copy = inspector.getByRole('button', { name: 'Copy encoded content' });
    expect(document.activeElement).toBe(copy);
    await act(async () => fireEvent.click(copy));
    expect(writeText).toHaveBeenCalledWith(payload);
    expect(copy.getAttribute('data-copied')).toBe('true');
    expect(inspector.getByRole('status').textContent).toBe('Copied');
    await advance(1500);
    expect(copy.hasAttribute('data-copied')).toBe(false);
    writeText.mockRejectedValueOnce(new Error('Clipboard blocked'));
    await act(async () => fireEvent.click(copy));
    expect(inspector.getByRole('alert').textContent).toMatch(/Select the text/);
    expect(inspector.getByLabelText('Encoded content').textContent).toBe(payload);

    fireEvent.click(button('View encoded content'));
    fireEvent.click(button('View encoded content'));
    inspector = within(screen.getByRole('dialog', { name: 'View encoded content' }));
    expect(inspector.queryByLabelText('Encoded content')).toBeNull();
  } finally {
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
    else Reflect.deleteProperty(navigator, 'clipboard');
  }
});

it('also treats raw Text containing a Wi-Fi payload as sensitive', () => {
  renderStudio();
  chooseContentType('Text');
  const editor = within(screen.getByRole('dialog', { name: 'Text' }));
  const payload = '  WIFI:T:WPA;S:Guest;P:example123;;';
  fireEvent.change(editor.getByRole('textbox', { name: 'Content' }), { target: { value: payload } });
  fireEvent.click(editor.getByRole('button', { name: 'Apply' }));
  expect(button('Edit QR content').textContent).toBe('Wi-Fi content');
  fireEvent.click(button('View encoded content'));
  const inspector = within(screen.getByRole('dialog', { name: 'View encoded content' }));
  expect(inspector.queryByLabelText('Encoded content')).toBeNull();
  fireEvent.click(inspector.getByRole('button', { name: 'Reveal encoded content' }));
  expect(inspector.getByLabelText('Encoded content').textContent).toBe(payload);
});

it('keeps the original payload when structured content cannot fit the pinned encoding capacity', async () => {
  renderStudio();
  change('URL', 'https://a.co');
  fireEvent.click(button('Generate QR code'));
  fireEvent.click(button('Encoding'));
  const encoding = within(screen.getByRole('dialog', { name: 'Encoding' }));
  fireEvent.click(encoding.getByRole('combobox', { name: 'QR version' }));
  const option = screen.getByRole('option', { name: '1' });
  fireEvent.pointerDown(option, { pointerType: 'mouse' });
  fireEvent.click(option);
  expect(encoding.getByText(/QR v1 · 21 × 21 · Mask/)).toBeTruthy();
  fireEvent.click(button('Encoding'));
  fireEvent.click(button('Download 2D PNG'));

  chooseContentType('vCard');
  const editor = within(screen.getByRole('dialog', { name: 'vCard' }));
  fireEvent.click(editor.getByRole('button', { name: 'Apply' }));
  expect(editor.getByRole('alert').textContent).toMatch(/exceeds QR capacity/);
  expect(files[0].signal.aborted).toBe(false);
  await advance(275);
  expect(previews.mock.lastCall?.[0].payload.text).toBe('https://a.co');
  fireEvent.click(editor.getByRole('button', { name: 'Cancel' }));
  expect(field('URL').value).toBe('https://a.co');
  await settle(files[0]);
  expect(downloaded).toHaveLength(1);
});

it('shows the current preview verdict with focusable hover help and clears it as soon as the content changes', async () => {
  const checking = 'Checking QR preview…';
  const readable = 'QR preview can be scanned';
  const unreadable = 'QR preview could not be read';
  renderStudio();
  expect(screen.getByRole('img', { name: checking })).toBeTruthy();

  await advance(275);
  expect(screen.queryByRole('img', { name: checking })).toBeNull();
  const badge = screen.getByRole('img', { name: readable });
  expect(badge.tabIndex).toBe(0);
  expect(screen.queryByText(readable)).toBeNull();
  fireEvent.mouseEnter(badge);
  fireEvent.mouseMove(badge);
  await advance(150);
  expect(screen.getByText(readable)).toBeTruthy();
  expect(screen.getByText('For reference only. Scan with your phone to confirm.')).toBeTruthy();

  previews.mockRejectedValueOnce(new QrOutputError('scanFailed'));
  change('URL', 'https://example.com/different');
  expect(screen.queryByRole('img', { name: readable })).toBeNull();
  expect(screen.queryByRole('img', { name: checking })).toBeNull();
  fireEvent.click(button('Generate QR code'));
  expect(screen.getByRole('img', { name: checking })).toBeTruthy();
  await advance(275);
  expect(screen.getByRole('img', { name: unreadable })).toBeTruthy();
  expect(screen.queryByRole('img', { name: checking })).toBeNull();
});

it('ignores a preview verification that completes after the artwork changes', async () => {
  let finishOldCheck!: () => void;
  previews.mockImplementationOnce(() => new Promise<void>(resolve => { finishOldCheck = resolve; }));
  renderStudio();
  await advance(275);
  const oldSignal = previews.mock.calls[0][3];

  change('URL', 'https://example.com/new-qr');
  fireEvent.click(button('Generate QR code'));
  expect(oldSignal.aborted).toBe(true);
  await act(async () => finishOldCheck());
  expect(screen.queryByRole('img', { name: 'QR preview can be scanned' })).toBeNull();

  await advance(275);
  expect(previews.mock.calls[1][0].payload.text).toBe('https://example.com/new-qr');
  expect(screen.getByRole('img', { name: 'QR preview can be scanned' })).toBeTruthy();
});

it('shares advanced export settings with quick downloads and discards stale output', async () => {
  renderStudio();
  const advanced = within(screen.getByRole('group', { name: 'Artwork settings' }))
    .getByRole('button', { name: 'Advanced export' });
  const exportCard = () => screen.getByRole('dialog', { name: 'Advanced export' });
  expect(screen.queryByRole('dialog', { name: 'Advanced export' })).toBeNull();
  expect(screen.queryByRole('textbox', { name: 'JPEG quality (%)' })).toBeNull();

  fireEvent.click(button('Download 2D PNG'));
  expect(files[0].key.spec).toEqual({ size: 512, format: 'png' });
  expect(downloaded).toEqual([]);
  change('Output size (pixels)', '513');
  expect(files[0].signal.aborted).toBe(true);
  await settle(files[0]);
  expect(downloaded).toEqual([]);

  fireEvent.click(advanced);
  const card = within(exportCard());
  expect(card.getByRole<HTMLInputElement>('textbox', { name: 'Output size (px)' }).value).toBe('513');
  const presets = within(card.getByRole('group', { name: 'Size presets' }));
  expect(presets.getAllByRole('button')).toHaveLength(6);
  fireEvent.click(card.getByRole('button', { name: 'Download PNG' }));
  expect(files[1].key.spec).toEqual({ size: 513, format: 'png' });
  await settle(files[1]);
  expect(downloaded).toHaveLength(1);
  expect(downloaded[0]).toMatch(/^qr-\d{8}-\d{6}-\d{3}\.png$/);
  expect(card.queryByText(/file verif/i)).toBeNull();

  fireEvent.click(presets.getByRole('button', { name: '1024 px' }));
  expect(field('Output size (pixels)').value).toBe('1024');
  expect(presets.getByRole('button', { name: '1024 px' }).getAttribute('aria-pressed')).toBe('true');
  change('Output size (px)', '640');
  change('JPEG quality (%)', '75');
  fireEvent.click(advanced);
  expect(screen.queryByRole('dialog', { name: 'Advanced export' })).toBeNull();
  expect(field('Output size (pixels)').value).toBe('640');
  fireEvent.click(button('Download 2D JPEG'));
  expect(files[2].key.spec).toEqual({ size: 640, format: 'jpeg', quality: 0.75 });
  expect(downloaded).toHaveLength(1);
  await settle(files[2]);
  expect(downloaded).toHaveLength(2);
  change('URL', 'https://example.com/replacement');
  expect(button('Download 2D PNG').disabled).toBe(true);
});

it('lets the user cancel export and retry without saving the cancelled result', async () => {
  const view = renderStudio();
  fireEvent.click(button('Download 2D SVG'));
  fireEvent.click(button('Advanced export'));
  fireEvent.click(button('Cancel export'));
  expect(files[0].signal.aborted).toBe(true);
  await settle(files[0]);
  expect(screen.queryByText(/verification cancelled/i)).toBeNull();
  expect(downloaded).toEqual([]);
  fireEvent.click(button('Advanced export'));
  fireEvent.click(button('Download 2D SVG'));
  expect(files).toHaveLength(2);
  view.unmount();
  expect(files[1].signal.aborted).toBe(true);
});

it('downloads from both export controls when the advisory scan cannot read the preview', async () => {
  previews.mockRejectedValueOnce(new QrOutputError('scanFailed'));
  renderStudio();
  await advance(275);
  expect(screen.getByRole('img', { name: 'QR preview could not be read' })).toBeTruthy();

  fireEvent.click(button('Download 2D SVG'));
  expect(files[0].key.spec).toEqual({ size: 512, format: 'svg' });
  await settle(files[0]);
  expect(downloaded[0]).toMatch(/\.svg$/);

  fireEvent.click(button('Advanced export'));
  const card = within(screen.getByRole('dialog', { name: 'Advanced export' }));
  fireEvent.click(card.getByRole('button', { name: 'Download JPEG' }));
  expect(files[1].key.spec).toEqual({ size: 512, format: 'jpeg', quality: 0.9 });
  await settle(files[1]);
  expect(downloaded[1]).toMatch(/\.jpg$/);
  expect(card.queryByRole('status')).toBeNull();
  expect(screen.queryByText(/could not recover the full text|file verification failed/i)).toBeNull();
});

it('shows an error when no file could be generated and allows a retry', async () => {
  renderStudio();
  fireEvent.click(button('Download 2D PNG'));
  await act(async () => files[0].reject(new QrOutputError('deliveryFailed')));
  expect(screen.getByRole('alert').textContent).toBe('Could not generate the file. Retry or try another format.');
  expect(downloaded).toEqual([]);

  fireEvent.click(button('Download 2D SVG'));
  expect(screen.queryByRole('alert')).toBeNull();
  await settle(files[1]);
  expect(downloaded[0]).toMatch(/\.svg$/);
});

it('opens the finder catalog and selected parameters together from the settings toolbar', () => {
  const { container } = renderStudio();
  const toolbar = screen.getByRole('group', { name: 'Artwork settings' });
  const trigger = within(toolbar).getByRole('button', { name: 'Finder patterns' });
  expect(screen.queryByRole('group', { name: 'Finder patterns' })).toBeNull();
  expect(container.querySelector('[data-qr-parameters] [data-qr-finder]')).toBeNull();

  fireEvent.click(trigger);
  const panel = screen.getByRole('dialog', { name: 'Finder patterns' });
  const catalog = within(panel).getByRole('group', { name: 'Finder patterns' });
  expect(within(catalog).getAllByRole('button')).toHaveLength(11);
  expect(within(panel).queryByRole('heading', { name: /Finder parameters/ })).toBeNull();
  fireEvent.keyDown(within(catalog).getByRole('button', { name: 'Standard finder' }), { key: 'ArrowRight' });
  expect(within(catalog).getByRole('button', { name: 'Square' }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(within(catalog).getByRole('button', { name: 'Planet' }));
  expect(within(panel).getByRole('slider', { name: 'Orbit radius' })).toBeTruthy();
  expect(within(panel).getByRole('button', { name: 'Finder color' })).toBeTruthy();
  fireEvent.click(trigger);
  expect(screen.queryByRole('dialog', { name: 'Finder patterns' })).toBeNull();

  fireEvent.click(trigger);
  expect(screen.getByRole('button', { name: 'Planet' }).getAttribute('aria-pressed')).toBe('true');
  expect(within(toolbar).getAllByRole('button')).toHaveLength(5);
  expect(within(toolbar).getByRole('button', { name: 'Background and patterns' })).toBeTruthy();
});

it('opens encoding separately and shares its error correction with the workspace controls', () => {
  const { container } = renderStudio();
  const toolbar = within(screen.getByRole('group', { name: 'Artwork settings' }));
  const encoding = toolbar.getByRole('button', { name: 'Encoding' });
  const advanced = toolbar.getByRole('button', { name: 'Advanced export' });
  const encodingCard = () => within(screen.getByRole('dialog', { name: 'Encoding' }));
  const quickCorrection = within(screen.getByRole('group', { name: 'Error correction' }));
  const select = (label: string, value: string) => {
    fireEvent.click(encodingCard().getByRole('combobox', { name: label }));
    const option = screen.getByRole('option', { name: value });
    fireEvent.pointerDown(option, { pointerType: 'mouse' });
    fireEvent.click(option);
  };
  expect(screen.queryByRole('combobox', { name: 'QR version' })).toBeNull();

  fireEvent.click(encoding);
  const card = encodingCard();
  expect(screen.queryByRole('dialog', { name: 'Advanced export' })).toBeNull();
  expect(card.getByRole('combobox', { name: 'Mask' })).toBeTruthy();
  expect(card.getByRole('slider', { name: 'Quiet zone' })).toBeTruthy();
  select('QR version', '10');
  expect(card.getByText(/QR v10 · 57 × 57 · Mask [0-7]/)).toBeTruthy();
  select('Error correction', 'H');
  expect(quickCorrection.getByRole('button', { name: 'H' }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(encoding);

  fireEvent.click(quickCorrection.getByRole('button', { name: 'Q' }));
  fireEvent.click(encoding);
  expect(encodingCard().getByRole('combobox', { name: 'Error correction' }).textContent).toBe('Q');
  expect(encodingCard().getByRole('combobox', { name: 'QR version' }).textContent).toBe('10');
  fireEvent.click(encoding);
  fireEvent.click(advanced);
  expect(screen.queryByRole('dialog', { name: 'Encoding' })).toBeNull();
  expect(screen.getByRole('dialog', { name: 'Advanced export' })).toBeTruthy();
  expect(container.querySelector('[data-qr-parameters]')).toBeNull();
});

it('applies the style defaults until encoding settings are explicitly chosen', () => {
  renderStudio();
  const encoding = button('Encoding');
  const card = () => within(screen.getByRole('dialog', { name: 'Encoding' }));
  const version = () => card().getByRole('combobox', { name: 'QR version' });
  const setEncoding = (field: string, value: string) => {
    fireEvent.click(card().getByRole('combobox', { name: field }));
    const option = screen.getByRole('option', { name: value });
    fireEvent.pointerDown(option, { pointerType: 'mouse' });
    fireEvent.click(option);
  };
  const selectStyle = (name: string) => fireEvent.click(button(name));

  selectStyle('Lines');
  const quickCorrection = within(screen.getByRole('group', { name: 'Error correction' }));
  expect(quickCorrection.getByRole('button', { name: 'Q' }).getAttribute('aria-pressed')).toBe('true');
  selectStyle('Image halftone');
  fireEvent.click(button('Reset style'));
  fireEvent.click(encoding);
  expect(version().textContent).toBe('8');
  expect(card().getByText(/QR v8 · 49 × 49 · Mask [0-7]/)).toBeTruthy();
  fireEvent.click(encoding);

  selectStyle('Lines');
  fireEvent.click(encoding);
  expect(version().textContent).toBe('Auto');
  setEncoding('QR version', '9');
  setEncoding('Mask', '3');
  fireEvent.click(encoding);
  fireEvent.click(quickCorrection.getByRole('button', { name: 'L' }));

  selectStyle('Image halftone');
  fireEvent.click(encoding);
  expect(version().textContent).toBe('9');
  expect(card().getByText('QR v9 · 53 × 53 · Mask 3')).toBeTruthy();
  expect(card().getByRole('combobox', { name: 'Error correction' }).textContent).toBe('L');
  setEncoding('QR version', 'Auto');
  fireEvent.click(encoding);

  selectStyle('Lines');
  selectStyle('Image halftone');
  fireEvent.click(button('Reset style'));
  fireEvent.click(encoding);
  expect(version().textContent).toBe('Auto');
});

it('only applies a different enabled QR option', () => {
  const onValueChange = vi.fn();
  const options = [{ value: 'current', label: 'Current' }, { value: 'other', label: 'Other' }] as const;
  const row = (disabled: boolean) => <QrOptionRow label="Pattern" value="current" options={options}
    onValueChange={onValueChange} disabled={disabled} />;
  const { rerender } = render(row(false));

  expect(button('Current').getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(button('Current'));
  expect(onValueChange).not.toHaveBeenCalled();
  fireEvent.click(button('Other'));
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith('other');
  expect(button('Current').getAttribute('aria-pressed')).toBe('true');

  rerender(row(true));
  expect(button('Other').disabled).toBe(true);
  fireEvent.click(button('Other'));
  expect(onValueChange).toHaveBeenCalledTimes(1);
});

it('uses inline pattern and body choices and exposes a seed only for randomized drawing', () => {
  renderStudio();
  const patterns = button('Background and patterns');
  const body = button('Body geometry and color');
  const patternCard = () => within(screen.getByRole('dialog', { name: 'Background and patterns' }));
  const patternRow = (name: string) => patternCard()
    .getByRole('group', { name });
  const bodyRow = (name: string) => within(screen.getByRole('dialog', { name: 'Body geometry and color' }))
    .getByRole('group', { name });
  const choice = (row: HTMLElement, name: string) => within(row).getByRole<HTMLButtonElement>('button', { name });
  expect(screen.queryByRole('textbox', { name: 'Seed' })).toBeNull();
  fireEvent.click(patterns);
  expect(patternCard().getByRole('group', { name: 'Background presets' })).toBeTruthy();
  expect(choice(patternRow('Timing pattern'), 'Artistic').disabled).toBe(true);
  fireEvent.click(patterns);

  fireEvent.click(button('Basic square'));
  fireEvent.click(patterns);
  fireEvent.click(choice(patternRow('Timing pattern'), 'Standard'));
  expect(choice(patternRow('Timing pattern'), 'Standard').getAttribute('aria-pressed')).toBe('true');
  expect(choice(patternRow('Alignment pattern'), 'Artistic').getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(patterns);

  fireEvent.click(body);
  fireEvent.click(choice(bodyRow('Module shape'), 'Circle'));
  expect(choice(bodyRow('Module shape'), 'Circle').getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(choice(bodyRow('Fill material'), 'Linear gradient'));
  expect(screen.getByRole('slider', { name: 'Gradient angle' })).toBeTruthy();
  fireEvent.click(choice(bodyRow('Size strategy'), 'Seeded range'));
  expect(screen.getByRole('slider', { name: 'Minimum size' })).toBeTruthy();
  fireEvent.click(body);
  change('Seed', '1024');
  expect(field('Seed').value).toBe('1024');
  change('Seed', '4294967296');
  expect(field('Seed').getAttribute('aria-invalid')).toBe('true');
  fireEvent.blur(field('Seed'));
  expect(field('Seed').value).toBe('1024');
  fireEvent.click(button('New seed'));
  expect(field('Seed').value).not.toBe('1024');

  fireEvent.click(body);
  fireEvent.click(choice(bodyRow('Size strategy'), 'Fixed'));
  expect(screen.queryByRole('textbox', { name: 'Seed' })).toBeNull();
  fireEvent.click(body);
  fireEvent.click(button('Image halftone'));
  expect(field('Seed')).toBeTruthy();
  fireEvent.click(patterns);
  expect(choice(patternRow('Alignment pattern'), 'Blend with image').getAttribute('aria-pressed')).toBe('true');
});

it('moves image sources and live halftone settings into the C2 workspace actions', async () => {
  const { container } = renderStudio();
  expect(screen.queryByRole('group', { name: 'Halftone actions' })).toBeNull();

  fireEvent.click(button('Image halftone'));
  const actions = within(screen.getByRole('group', { name: 'Halftone actions' }));
  const mountains = actions.getByRole<HTMLButtonElement>('button', { name: 'Use mountains' });
  const assets = actions.getByRole('button', { name: 'Browse creative assets' });
  const settings = actions.getByRole('button', { name: 'Image and halftone' });
  const card = () => within(screen.getByRole('dialog', { name: 'Image and halftone' }));
  expect(actions.getAllByRole('button')).toHaveLength(3);
  expect(mountains.disabled).toBe(true);
  expect(container.querySelector('[data-qr-parameters]')).toBeNull();
  expect(screen.queryByRole('combobox', { name: 'Image fit' })).toBeNull();

  fireEvent.click(settings);
  expect(card().queryByText('Built-in mountains')).toBeNull();
  expect(card().queryByText('Image source')).toBeNull();
  expect(card().getByRole<HTMLButtonElement>('combobox', { name: 'Image fit' }).disabled).toBe(true);
  expect(card().getAllByRole('slider')).toHaveLength(5);
  const brightness = () => card().getByRole('slider', { name: 'Brightness' });
  fireEvent.keyDown(brightness(), { key: 'ArrowRight' });
  expect(brightness().getAttribute('aria-valuenow')).toBe('0.01');
  fireEvent.click(settings);

  fireEvent.click(assets);
  await act(() => vi.dynamicImportSettled());
  const picker = screen.getByRole('dialog', { name: 'Choose an image asset' });
  expect(within(picker).getByRole('radiogroup', { name: 'Image assets' })).toBeTruthy();
  expect(within(picker).getByRole('button', { name: 'Import local image' })).toBeTruthy();
  const file = new File([], 'mountain-test.png', { type: 'image/png' });
  await act(async () => {
    fireEvent.change(within(picker).getByLabelText('Local image file'), { target: { files: [file] } });
  });
  expect(screen.queryByRole('dialog', { name: 'Choose an image asset' })).toBeNull();
  expect(mountains.disabled).toBe(false);

  fireEvent.click(settings);
  expect(card().queryByText(file.name)).toBeNull();
  expect(card().getByText('The selected image is empty.')).toBeTruthy();
  expect(card().getByRole<HTMLButtonElement>('combobox', { name: 'Image fit' }).disabled).toBe(false);
  expect(brightness().getAttribute('aria-valuenow')).toBe('0.01');
  fireEvent.click(settings);
  fireEvent.click(mountains);
  fireEvent.click(settings);
  expect(mountains.disabled).toBe(true);
  expect(card().getByRole<HTMLButtonElement>('combobox', { name: 'Image fit' }).disabled).toBe(true);
  expect(card().queryByText('Image ready')).toBeNull();
  fireEvent.click(settings);
  fireEvent.click(button('Standard QR'));
  expect(screen.queryByRole('group', { name: 'Halftone actions' })).toBeNull();
});

it('uses one style carousel and resets the active style from the view toolbar', () => {
  const view = renderStudio();
  const carousel = screen.getByRole('group', { name: 'Art style' });
  expect(within(carousel).getAllByRole('button')).toHaveLength(11);
  expect(screen.queryByRole('heading', { name: 'All controls' })).toBeNull();
  expect(screen.queryByRole('group', { name: 'All styles' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Scan image' })).toBeNull();
  fireEvent.keyDown(within(carousel).getByRole('button', { name: 'Standard QR' }), { key: 'ArrowRight' });
  expect(within(carousel).getByRole('button', { name: 'Basic square' }).getAttribute('aria-pressed')).toBe('true');
  const composition = within(carousel).getByRole('button', { name: 'Composition' });
  fireEvent.click(composition);
  expect(composition.getAttribute('aria-pressed')).toBe('true');
  const settings = within(screen.getByRole('group', { name: 'Artwork settings' })).getByRole('button', { name: 'Body geometry and color' });
  expect(screen.queryByRole('slider', { name: 'X stroke width' })).toBeNull();
  fireEvent.click(settings);
  const popup = screen.getByRole('dialog', { name: 'Body geometry and color' });
  expect(within(popup).getByRole('slider', { name: 'X stroke width' })).toBeTruthy();
  fireEvent.click(settings);
  const background = button('Background and patterns');
  const color = () => within(screen.getByRole('dialog', { name: 'Custom color' }))
    .getByRole<HTMLInputElement>('textbox', { name: 'HEX' });
  fireEvent.click(background);
  fireEvent.click(button('Custom color'));
  const defaultColor = color().value;
  fireEvent.change(color(), { target: { value: '#ffcc33' } });
  expect(color().value.toLowerCase()).toBe('#ffcc33');
  fireEvent.click(background);
  const toolbar = screen.getByRole('group', { name: 'View actions' });
  fireEvent.click(within(toolbar).getByRole('button', { name: 'Reset style' }));
  fireEvent.click(background);
  fireEvent.click(button('Custom color'));
  expect(color().value).toBe(defaultColor);
  fireEvent.click(background);
  expect(within(carousel).getByRole('button', { name: 'Composition' }).getAttribute('aria-pressed')).toBe('true');
  expect(view.container.querySelector('[data-qr-parameters] details')).toBeNull();
  fireEvent.click(button('Show size presets'));
  fireEvent.click(button('1024'));
  fireEvent.click(button('Advanced export'));
  expect(field('Output size (px)').value).toBe('1024');
  fireEvent.click(button('Advanced export'));
  fireEvent.click(screen.getByRole('tab', { name: 'AI' }));
  expect(screen.getByText('AI Studio is coming later')).toBeTruthy();
  fireEvent.click(screen.getByRole('tab', { name: '2D' }));
  expect(field('Output size (pixels)').value).toBe('1024');
  expect(screen.queryByRole('dialog', { name: 'Body geometry and color' })).toBeNull();
  fireEvent.click(button('Body geometry and color'));
  expect(screen.getByRole('slider', { name: 'X stroke width' })).toBeTruthy();
});

it('starts with the Twilight Bokeh background over Sand and restores it when resetting a style', () => {
  renderStudio();
  const background = button('Background and patterns');
  const card = () => within(screen.getByRole('dialog', { name: 'Background and patterns' }));
  const opacity = () => card().getByRole('slider', { name: 'Image opacity' });
  const preset = (name: string) => within(card().getByRole('group', { name: 'Background presets' }))
    .getByRole('button', { name });

  fireEvent.click(background);
  expect(preset('Sand').getAttribute('aria-pressed')).toBe('true');
  expect(opacity().getAttribute('aria-valuenow')).toBe('50');
  fireEvent.keyDown(opacity(), { key: 'ArrowRight' });
  fireEvent.click(preset('Cream'));
  fireEvent.click(background);

  fireEvent.click(button('Basic square'));
  fireEvent.click(background);
  expect(preset('Cream').getAttribute('aria-pressed')).toBe('true');
  expect(opacity().getAttribute('aria-valuenow')).toBe('51');
  fireEvent.click(background);
  fireEvent.click(button('Reset style'));

  fireEvent.click(background);
  expect(preset('Sand').getAttribute('aria-pressed')).toBe('true');
  expect(opacity().getAttribute('aria-valuenow')).toBe('50');
  fireEvent.click(background);
  fireEvent.click(button('Download 2D SVG'));
  expect(files[0].key.artwork.background.photo?.source).toEqual({ kind: 'asset', id: 'twilight-bokeh', revision: 1 });
});

it('lets finder paint be set independently, links it to body paint and restores the independent gradient', () => {
  renderStudio();
  const finder = button('Finder patterns');
  const body = button('Body geometry and color');
  const panel = (name: string) => within(screen.getByRole('dialog', { name }));
  const material = (name: string) => within(panel(name).getByRole('group', { name: /material/i }));
  const sync = () => panel('Body geometry and color').getByRole('checkbox', { name: 'Sync with finder patterns' });

  fireEvent.click(finder);
  fireEvent.click(material('Finder patterns').getByRole('button', { name: 'Radial gradient' }));
  expect(panel('Finder patterns').getByRole('slider', { name: 'Gradient radius' })).toBeTruthy();
  fireEvent.click(finder);

  fireEvent.click(body);
  fireEvent.click(material('Body geometry and color').getByRole('button', { name: 'Linear gradient' }));
  fireEvent.click(sync());
  fireEvent.click(body);
  fireEvent.click(finder);
  expect(panel('Finder patterns').getByText('Color follows the body')).toBeTruthy();
  expect(panel('Finder patterns').queryByRole('slider', { name: 'Gradient radius' })).toBeNull();
  fireEvent.click(finder);

  fireEvent.click(body);
  fireEvent.click(sync());
  fireEvent.click(body);
  fireEvent.click(finder);
  expect(panel('Finder patterns').getByRole('slider', { name: 'Gradient radius' })).toBeTruthy();
  fireEvent.click(finder);

  fireEvent.click(button('Gradient'));
  fireEvent.click(body);
  const bodyPanel = panel('Body geometry and color');
  expect(bodyPanel.getByRole('combobox', { name: 'Gradient range' }).textContent).toBe('Entire QR code');
  expect(bodyPanel.queryByRole('checkbox', { name: 'Sync with finder patterns' })).toBeNull();
});

it('exports artwork alone only from advanced export and discards a pending file when the scope changes', async () => {
  renderStudio();
  const advanced = button('Advanced export');
  fireEvent.click(advanced);
  const panel = within(screen.getByRole('dialog', { name: 'Advanced export' }));
  const scope = panel.getByRole('checkbox', { name: 'Export QR artwork only' });
  fireEvent.click(panel.getByRole('button', { name: 'Download SVG' }));
  fireEvent.click(scope);
  expect(files[0].signal.aborted).toBe(true);
  await settle(files[0]);
  expect(downloaded).toEqual([]);
  expect(panel.getByRole('button', { name: 'JPEG matte color' })).toBeTruthy();

  fireEvent.click(panel.getByRole('button', { name: 'Download SVG' }));
  expect(files[1].key.spec).toEqual({ size: 512, format: 'svg', onlyQr: true });
  await settle(files[1]);
  fireEvent.click(advanced);

  fireEvent.click(button('Download 2D SVG'));
  expect(files[2].key.spec).toEqual({ size: 512, format: 'svg' });
  await settle(files[2]);
  expect(downloaded).toHaveLength(2);
});
