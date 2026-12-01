import { useState, type SubmitEvent } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { SegmentedControl } from '../src/ui/SegmentedControl';

const items = [
  { label: 'Quick', value: false },
  { label: 'Advanced', value: true },
] as const;

it('keeps native button keyboard activation without submitting its surrounding form', async () => {
  const user = userEvent.setup();
  const submit = vi.fn((event: SubmitEvent<HTMLFormElement>) => event.preventDefault());

  function Example() {
    const [advanced, setAdvanced] = useState(false);
    return (
      <form onSubmit={submit}>
        <SegmentedControl label="Mode" value={advanced} items={items} onValueChange={setAdvanced} />
      </form>
    );
  }

  render(<Example />);
  const options = within(screen.getByRole('group', { name: 'Mode' }));
  const quick = options.getByRole('button', { name: 'Quick', pressed: true });
  const advanced = options.getByRole('button', { name: 'Advanced', pressed: false });

  await user.tab();
  expect(document.activeElement).toBe(quick);
  await user.tab();
  expect(document.activeElement).toBe(advanced);
  await user.keyboard('[Space]');
  expect(options.getByRole('button', { name: 'Advanced', pressed: true })).toBe(advanced);
  await user.tab({ shift: true });
  await user.keyboard('[Enter]');
  expect(options.getByRole('button', { name: 'Quick', pressed: true })).toBe(quick);
  expect(submit).not.toHaveBeenCalled();
});

it('reports changes to its owner and respects item and group disabled states', async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const disabledItems = [items[0], { ...items[1], disabled: true }] as const;
  const { rerender } = render(
    <SegmentedControl label="Mode" value={false} items={disabledItems} onValueChange={change} density="compact" />,
  );
  expect(screen.getByRole('group', { name: 'Mode' }).getAttribute('data-density')).toBe('compact');
  await user.click(screen.getByRole('button', { name: 'Advanced' }));
  expect(change).not.toHaveBeenCalled();

  rerender(<SegmentedControl label="Mode" value={false} items={items} disabled onValueChange={change} />);
  await user.click(screen.getByRole('button', { name: 'Advanced' }));
  expect(change).not.toHaveBeenCalled();

  rerender(<SegmentedControl label="Mode" value={false} items={items} onValueChange={change} />);
  await user.click(screen.getByRole('button', { name: 'Advanced' }));
  expect(change).toHaveBeenCalledExactlyOnceWith(true);
  expect(screen.getByRole('button', { name: 'Quick', pressed: true })).toBeTruthy();
});
