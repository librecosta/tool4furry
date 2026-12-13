// @vitest-environment jsdom
import { Dialog } from '@base-ui/react/dialog';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ComboboxField } from '../src/ui/ComboboxField';
import { RadioGroupField } from '../src/ui/RadioGroupField';
import { SwitchField } from '../src/ui/SwitchField';
import './fixtures/react-cleanup';

const fonts = [
  { value: 'inter', label: 'Inter' },
  { value: 'dm-sans', label: 'DM Sans' },
  { value: 'noto-sans-sc', label: '思源黑体' },
  { value: 'archived', label: 'Archived', disabled: true },
];

function FontField() {
  const [value, setValue] = useState('inter');
  return <ComboboxField label="Font family" searchLabel="Search fonts" clearLabel="Clear search"
    emptyLabel="No matching fonts." name="font" options={fonts} value={value} onValueChange={setValue} />;
}

describe('shared choice fields', () => {
  it('toggles a controlled switch from its label and keyboard and relates field feedback', async () => {
    const user = userEvent.setup();
    const onDisabledChange = vi.fn();
    function Harness() {
      const [enabled, setEnabled] = useState(false);
      return (
        <form aria-label="Options">
          <SwitchField label="Live preview" hint="Updates automatically" error="Preview is unavailable"
            name="preview" checked={enabled} onCheckedChange={setEnabled} />
          <SwitchField label="High quality" checked disabled onCheckedChange={onDisabledChange} />
        </form>
      );
    }
    render(<Harness />);
    const toggle = screen.getByRole('switch', {
      name: 'Live preview', description: 'Updates automatically Preview is unavailable',
    });
    expect(toggle.getAttribute('aria-invalid')).toBe('true');
    await user.click(screen.getByText('Live preview'));
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Options' });
    expect(new FormData(form).get('preview')).toBe('on');
    toggle.focus();
    await user.keyboard(' ');
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(new FormData(form).has('preview')).toBe(false);
    await user.click(screen.getByText('High quality'));
    expect(onDisabledChange).not.toHaveBeenCalled();
  });

  it('uses a named radio group with arrow navigation, disabled choices, and field feedback', async () => {
    const user = userEvent.setup();
    const options = [
      { value: 'fast', label: 'Fast', hint: 'Smaller files' },
      { value: 'balanced', label: 'Balanced' },
      { value: 'locked', label: 'Unavailable', disabled: true },
      { value: 'maximum', label: 'Maximum' },
    ];
    function Harness() {
      const [value, setValue] = useState('balanced');
      return <RadioGroupField label="Export quality" error="Choose quality" value={value}
        onValueChange={setValue} options={options} />;
    }
    render(<Harness />);
    const group = screen.getByRole('radiogroup', { name: 'Export quality', description: 'Choose quality' });
    expect(group.getAttribute('aria-orientation')).toBe('vertical');
    const balanced = within(group).getByRole('radio', { name: 'Balanced' });
    expect(balanced.getAttribute('aria-checked')).toBe('true');
    await user.tab();
    expect(document.activeElement).toBe(balanced);
    await user.keyboard('{ArrowDown}');
    const maximum = within(group).getByRole('radio', { name: 'Maximum' });
    expect(document.activeElement).toBe(maximum);
    expect(maximum.getAttribute('aria-checked')).toBe('true');
    const fast = within(group).getByRole('radio', { name: 'Fast', description: 'Smaller files' });
    await user.click(fast);
    expect(fast.getAttribute('aria-checked')).toBe('true');
  });

  it('keeps the selected font when clearing a query and writes only committed values', async () => {
    const user = userEvent.setup();
    render(<form aria-label="Export"><FontField /></form>);
    const trigger = screen.getByRole('combobox', { name: 'Font family Inter' });
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Export' });
    expect(new FormData(form).get('font')).toBe('inter');
    await user.click(trigger);
    const input = await screen.findByRole<HTMLInputElement>('combobox', { name: 'Search fonts' });
    expect(input.value).toBe('');
    expect(screen.getByRole('option', { name: 'Archived' }).getAttribute('aria-disabled')).toBe('true');
    await user.type(input, 'missing');
    expect(screen.getByText('No matching fonts.').closest('[role="status"]')).not.toBeNull();
    expect(new FormData(form).get('font')).toBe('inter');
    const clear = screen.getByRole('button', { name: 'Clear search' });
    await user.tab();
    expect(document.activeElement).toBe(clear);
    await user.keyboard(' ');
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);
    expect(screen.getByRole('option', { name: 'Inter' }).getAttribute('aria-selected')).toBe('true');
    await user.type(input, 'DM');
    await user.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('combobox', { name: 'Font family DM Sans' })));
    expect(new FormData(form).get('font')).toBe('dm-sans');
  });

  it('filters only after composition finishes and restores focus before a parent dialog closes', async () => {
    const user = userEvent.setup();
    render(
      <Dialog.Root>
        <Dialog.Trigger>Open options</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Popup><Dialog.Title>Options</Dialog.Title><FontField /></Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Open options' }));
    const trigger = screen.getByRole('combobox', { name: 'Font family Inter' });
    await user.click(trigger);
    const input = await screen.findByRole('combobox', { name: 'Search fonts' });
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '思源' } });
    expect(screen.getByRole('option', { name: 'Inter' })).toBeTruthy();
    fireEvent.compositionEnd(input, { data: '思源' });
    await waitFor(() => expect(screen.queryByRole('option', { name: 'Inter' })).toBeNull());
    expect(screen.getByRole('option', { name: '思源黑体' })).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    expect(screen.getByRole('dialog', { name: 'Options' })).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open options' })));
  });
});
