// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { translate } from '../src/i18n/runtime';
import { QrFinderControls } from '../src/tools/qr-code-generator/QrFinderControls';
import { finderIds, finderRegistry, type FinderRef } from '../src/tools/qr-code-generator/finders/catalog';
import type { Paint } from '../src/tools/qr-code-generator/rendering/paint';
import './fixtures/react-cleanup';
import * as qrCodeGeneratorMessages from '../src/i18n/resources/qr-code-generator';
import { installTestMessages } from './fixtures/messages';

installTestMessages([qrCodeGeneratorMessages]);

it('shows every finder and every selected finder parameter without opening a panel', () => {
  function FinderSettings() {
    const [finder, setFinder] = useState<FinderRef>(finderRegistry['standard-square'].defaults);
    return <QrFinderControls locale="en" styleId="standard" finder={finder} paint={{ kind: 'solid', color: '#000000' }} linked={false}
      onChange={setFinder} />;
  }

  const { container } = render(<FinderSettings />);
  const gallery = screen.getByRole('group', { name: 'Finder patterns' });
  expect(within(gallery).getAllByRole('button')).toHaveLength(11);
  for (const name of ['Twin', 'Bullseye', 'Orbit']) {
    expect(within(gallery).queryByRole('button', { name })).toBeNull();
  }
  expect(container.querySelector('details')).toBeNull();

  for (const id of finderIds) {
    const option = within(gallery).getByRole('button', { name: translate('en', finderRegistry[id].title) });
    fireEvent.click(option);
    expect(option.getAttribute('aria-pressed')).toBe('true');
    const controls = Object.values(finderRegistry[id].controls);
    expect(screen.queryAllByRole('slider')).toHaveLength(controls.length);
    for (const control of controls) {
      const field = screen.getByRole('slider', { name: translate('en', control.label) });
      expect(field.getAttribute('aria-valuenow')).toBe(String(control.initial));
    }
  }
});

it('offers both prototype composition tones and resets geometry without clearing the current ink', () => {
  const finder = { ...finderRegistry.dsj.defaults, params: { ...finderRegistry.dsj.defaults.params, barLength: 5 } };
  const onChange = vi.fn<(finder: FinderRef, paint: Paint) => void>();
  render(<QrFinderControls locale="en" styleId="sp1" finder={finder} paint={{ kind: 'solid', color: '#445566' }} linked={false} onChange={onChange} />);
  fireEvent.click(screen.getByRole('button', { name: 'Style blue' }));
  expect(onChange).toHaveBeenLastCalledWith(finder, { kind: 'solid', color: '#0b2d97' });
  fireEvent.click(screen.getByRole('button', { name: 'Ink tone' }));
  expect(onChange).toHaveBeenLastCalledWith(finder, { kind: 'solid', color: '#171a17' });
  fireEvent.click(screen.getByRole('button', { name: 'Reset finder' }));
  expect(onChange).toHaveBeenLastCalledWith(finderRegistry.dsj.defaults, { kind: 'solid', color: '#445566' });
});
