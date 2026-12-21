// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import type { QrBackground } from '../src/tools/qr-code-generator/background';
import { QrBackgroundControls } from '../src/tools/qr-code-generator/QrBackgroundControls';
import type { HexColor } from '../src/tools/qr-code-generator/rendering/paint';
import type { useQrBackground } from '../src/tools/qr-code-generator/use-qr-background';
import './fixtures/react-cleanup';
import * as qrCodeGeneratorMessages from '../src/i18n/resources/qr-code-generator';
import * as uiCreativeAssetsMessages from '../src/i18n/resources/ui-creative-assets';
import { installTestMessages } from './fixtures/messages';

installTestMessages([qrCodeGeneratorMessages, uiCreativeAssetsMessages]);

const emptyBackground: QrBackground = { base: 'solid', photo: null };
const source: ReturnType<typeof useQrBackground> = {
  firstFrame: undefined,
  status: 'idle', error: undefined, photo: undefined, selectLocal: vi.fn(), clearLocal: vi.fn(), retry: undefined,
};

it('keeps a custom background through carousel alignment and lets the user choose a preset', () => {
  const onChange = vi.fn<(color: HexColor) => void>();

  function BackgroundPicker() {
    const [color, setColor] = useState<HexColor>('#ffffff');
    return <QrBackgroundControls locale="en" color={color} background={emptyBackground} source={source} onBackground={() => {}} onColor={next => {
      setColor(next);
      onChange(next);
    }} />;
  }

  render(<BackgroundPicker />);
  const rail = screen.getByRole('group', { name: 'Background presets' });
  const white = within(rail).getByRole('button', { name: 'White' });
  const cream = within(rail).getByRole('button', { name: 'Cream' });
  expect(white.getAttribute('aria-pressed')).toBe('true');

  fireEvent.click(screen.getByRole('button', { name: 'Custom color' }));
  const custom = screen.getByRole('textbox', { name: 'HEX' });
  fireEvent.change(custom, { target: { value: '#182332' } });
  expect(onChange).toHaveBeenCalledExactlyOnceWith('#182332');
  expect(white.getAttribute('aria-pressed')).toBe('false');
  expect(white.tabIndex).toBe(0);

  fireEvent(rail, new Event('scrollend'));
  expect(onChange).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button', { name: 'Custom color' }));
  fireEvent.keyDown(white, { key: 'ArrowRight' });
  expect(onChange).toHaveBeenLastCalledWith('#FAF4E8');
  expect(cream.getAttribute('aria-pressed')).toBe('true');
});

it('keeps the photo layer independent of the background base', async () => {
  const onBackground = vi.fn<(background: QrBackground) => void>();
  function BackgroundPicker() {
    const [background, setBackground] = useState(emptyBackground);
    return <QrBackgroundControls locale="en" color="#FFFFFF" onColor={() => {}} background={background}
      source={source} onBackground={next => { setBackground(next); onBackground(next); }} />;
  }

  render(<BackgroundPicker />);
  fireEvent.click(screen.getByRole('button', { name: 'Transparent' }));
  expect(screen.queryByRole('group', { name: 'Background presets' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Choose image' }));
  const picker = await screen.findByRole('dialog', { name: 'Choose background image' });
  fireEvent.click(within(picker).getByRole('radio', { name: 'Twilight Bokeh' }));
  fireEvent.click(within(picker).getByRole('button', { name: 'Use image' }));

  expect(onBackground).toHaveBeenLastCalledWith({ base: 'transparent', photo: {
    source: { kind: 'asset', id: 'twilight-bokeh', revision: 1 }, fit: 'cover', x: 0, y: 0, zoom: 1, opacity: 0.35,
  } });
  expect(screen.getByRole('slider', { name: 'Image opacity' }).getAttribute('aria-valuenow')).toBe('35');
  fireEvent.click(screen.getByRole('button', { name: 'Contain' }));
  expect(onBackground).toHaveBeenLastCalledWith(expect.objectContaining({ base: 'transparent', photo: expect.objectContaining({ fit: 'contain' }) }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove background image' }));
  expect(onBackground).toHaveBeenLastCalledWith({ base: 'transparent', photo: null });
  expect(screen.queryByRole('slider', { name: 'Image opacity' })).toBeNull();
});
