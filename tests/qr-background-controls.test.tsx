import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { QrBackgroundControls } from '../src/tools/qr-code-generator/QrBackgroundControls';
import type { HexColor } from '../src/tools/qr-code-generator/rendering/paint';

it('keeps a custom background through carousel alignment and lets the user choose a preset', () => {
  const onChange = vi.fn<(color: HexColor) => void>();

  function BackgroundPicker() {
    const [color, setColor] = useState<HexColor>('#ffffff');
    return <QrBackgroundControls locale="en" color={color} onChange={next => {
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
