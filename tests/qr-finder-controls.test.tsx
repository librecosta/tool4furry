import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { QrFinderControls } from '../src/tools/qr-code-generator/QrFinderControls';
import { finderIds, finderRegistry, type FinderRef } from '../src/tools/qr-code-generator/finders/catalog';
import type { HexColor } from '../src/tools/qr-code-generator/rendering/paint';

it('shows every finder and every selected finder parameter without opening a panel', () => {
  function FinderSettings() {
    const [finder, setFinder] = useState<FinderRef>(finderRegistry['standard-square'].defaults);
    return <QrFinderControls locale="en" styleId="standard" finder={finder} ink="#000000"
      onChange={setFinder} />;
  }

  const { container } = render(<FinderSettings />);
  const gallery = screen.getByRole('group', { name: 'Finder patterns' });
  expect(within(gallery).getAllByRole('button')).toHaveLength(14);
  expect(container.querySelector('details')).toBeNull();

  for (const id of finderIds) {
    const option = gallery.querySelector<HTMLButtonElement>(`[data-qr-finder-option="${id}"]`);
    expect(option).not.toBeNull();
    fireEvent.click(option!);
    const controls = Object.values(finderRegistry[id].controls);
    expect(screen.queryAllByRole('slider')).toHaveLength(controls.length);
    for (const control of controls) {
      const field = screen.getByRole('slider', { name: control.label.en });
      expect(field.getAttribute('aria-valuenow')).toBe(String(control.initial));
    }
  }
});

it('offers both prototype composition tones and resets geometry without clearing the current ink', () => {
  const finder = { ...finderRegistry.dsj.defaults, params: { ...finderRegistry.dsj.defaults.params, barLength: 5 } };
  const onChange = vi.fn<(finder: FinderRef, ink: HexColor) => void>();
  render(<QrFinderControls locale="en" styleId="sp1" finder={finder} ink="#445566" onChange={onChange} />);
  fireEvent.click(screen.getByRole('button', { name: 'Style blue' }));
  expect(onChange).toHaveBeenLastCalledWith(finder, '#0b2d97');
  fireEvent.click(screen.getByRole('button', { name: 'Ink tone' }));
  expect(onChange).toHaveBeenLastCalledWith(finder, '#171a17');
  fireEvent.click(screen.getByRole('button', { name: 'Reset finder' }));
  expect(onChange).toHaveBeenLastCalledWith(finderRegistry.dsj.defaults, '#445566');
});
