// @vitest-environment jsdom
import { Tooltip } from '@base-ui/react/tooltip';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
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
  fireEvent.click(card.getByRole('button', { name: 'Download PNG' }));
  expect(files[1].key.spec).toEqual({ size: 513, format: 'png' });
  await settle(files[1]);
  expect(downloaded).toHaveLength(1);
  expect(downloaded[0]).toMatch(/^qr-\d{8}-\d{6}-\d{3}\.png$/);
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

it('allows a download when the advisory scan cannot read the preview', async () => {
  previews.mockRejectedValueOnce(new QrOutputError('scanFailed'));
  renderStudio();
  await advance(275);
  expect(screen.getByRole('img', { name: 'QR preview could not be read' })).toBeTruthy();

  fireEvent.click(button('Download 2D SVG'));
  await settle(files[0]);
  expect(downloaded[0]).toMatch(/\.svg$/);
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

it('keeps quick and advanced error correction on the same encoding settings', () => {
  renderStudio();
  const toolbar = within(screen.getByRole('group', { name: 'Artwork settings' }));
  const encoding = toolbar.getByRole('button', { name: 'Encoding' });
  const encodingCard = () => within(screen.getByRole('dialog', { name: 'Encoding' }));
  const quickCorrection = within(screen.getByRole('group', { name: 'Error correction' }));
  const select = (label: string, value: string) => {
    fireEvent.click(encodingCard().getByRole('combobox', { name: label }));
    const option = screen.getByRole('option', { name: value });
    fireEvent.pointerDown(option, { pointerType: 'mouse' });
    fireEvent.click(option);
  };
  fireEvent.click(encoding);
  select('QR version', '10');
  select('Error correction', 'H');
  expect(quickCorrection.getByRole('button', { name: 'H' }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(encoding);

  fireEvent.click(quickCorrection.getByRole('button', { name: 'Q' }));
  fireEvent.click(encoding);
  expect(encodingCard().getByRole('combobox', { name: 'Error correction' }).textContent).toBe('Q');
  expect(encodingCard().getByRole('combobox', { name: 'QR version' }).textContent).toBe('10');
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

  selectStyle('Image halftone');
  const quickCorrection = within(screen.getByRole('group', { name: 'Error correction' }));
  fireEvent.click(encoding);
  expect(version().textContent).toBe('8');
  setEncoding('QR version', '9');
  setEncoding('Mask', '3');
  fireEvent.click(encoding);
  fireEvent.click(quickCorrection.getByRole('button', { name: 'L' }));

  selectStyle('Lines');
  fireEvent.click(encoding);
  expect(version().textContent).toBe('9');
  expect(card().getByText('QR v9 · 53 × 53 · Mask 3')).toBeTruthy();
  expect(card().getByRole('combobox', { name: 'Error correction' }).textContent).toBe('L');
});

it('validates and regenerates the seed for randomized artwork', () => {
  renderStudio();
  const body = button('Body geometry and color');
  expect(screen.queryByRole('textbox', { name: 'Seed' })).toBeNull();
  fireEvent.click(button('Basic square'));
  fireEvent.click(body);
  fireEvent.click(button('Seeded range'));
  fireEvent.click(body);

  change('Seed', '1024');
  change('Seed', '4294967296');
  expect(field('Seed').getAttribute('aria-invalid')).toBe('true');
  fireEvent.blur(field('Seed'));
  expect(field('Seed').value).toBe('1024');
  fireEvent.click(button('New seed'));
  expect(field('Seed').value).not.toBe('1024');
});

it('keeps the halftone source on cancel and applies an imported image without discarding adjustments', async () => {
  renderStudio();
  fireEvent.click(button('Image halftone'));
  const actions = within(screen.getByRole('group', { name: 'Halftone actions' }));
  const mountains = actions.getByRole<HTMLButtonElement>('button', { name: 'Use mountains' });
  const assets = actions.getByRole('button', { name: 'Browse creative assets' });
  const settings = actions.getByRole('button', { name: 'Image and halftone' });
  const card = () => within(screen.getByRole('dialog', { name: 'Image and halftone' }));
  expect(mountains.disabled).toBe(true);

  fireEvent.click(settings);
  const brightness = () => card().getByRole('slider', { name: 'Brightness' });
  fireEvent.keyDown(brightness(), { key: 'ArrowRight' });
  const adjusted = brightness().getAttribute('aria-valuenow');
  expect(Number(adjusted)).toBeGreaterThan(0);
  fireEvent.click(settings);

  fireEvent.click(assets);
  await act(() => vi.dynamicImportSettled());
  const picker = () => within(screen.getByRole('dialog', { name: 'Choose an image asset' }));
  fireEvent.click(picker().getByRole('radio', { name: 'Winter Wolf' }));
  fireEvent.click(picker().getByRole('button', { name: 'Cancel' }));
  expect(mountains.disabled).toBe(true);
  fireEvent.click(assets);
  const file = new File([], 'mountain-test.png', { type: 'image/png' });
  await act(async () => {
    fireEvent.change(picker().getByLabelText('Local image file'), { target: { files: [file] } });
  });
  expect(screen.queryByRole('dialog', { name: 'Choose an image asset' })).toBeNull();
  expect(mountains.disabled).toBe(false);

  fireEvent.click(settings);
  expect(card().getByText('The selected image is empty.')).toBeTruthy();
  expect(card().getByRole<HTMLButtonElement>('combobox', { name: 'Image fit' }).disabled).toBe(false);
  expect(brightness().getAttribute('aria-valuenow')).toBe(adjusted);
  fireEvent.click(settings);
  fireEvent.click(mountains);
  fireEvent.click(settings);
  expect(mountains.disabled).toBe(true);
  expect(card().getByRole<HTMLButtonElement>('combobox', { name: 'Image fit' }).disabled).toBe(true);
});

it('keeps a customized background when changing styles and restores it on reset', () => {
  renderStudio();
  const background = button('Background and patterns');
  const card = () => within(screen.getByRole('dialog', { name: 'Background and patterns' }));
  const preset = (name: string) => card().getByRole('button', { name });

  fireEvent.click(background);
  fireEvent.click(preset('Cream'));
  fireEvent.click(background);
  fireEvent.click(button('Basic square'));
  fireEvent.click(background);
  expect(preset('Cream').getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(background);

  fireEvent.click(button('Reset style'));
  fireEvent.click(background);
  expect(preset('Sand').getAttribute('aria-pressed')).toBe('true');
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
