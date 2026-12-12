// @vitest-environment jsdom
import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ContextMenu, DropdownMenu, MenuItem, MenuSeparator } from '../src/ui/ActionMenu';
import { Button } from '../src/ui/Button';
import { Accordion, Collapsible } from '../src/ui/Disclosure';
import './fixtures/react-cleanup';

describe('shared disclosure', () => {
  it('updates the controlled Accordion in single and multiple mode and keeps the draft mounted', async () => {
    function Example({ multiple }: { multiple?: boolean }) {
      const [open, setOpen] = useState(['appearance']);
      return <Accordion label="Settings" value={open} onValueChange={setOpen} multiple={multiple} items={[
        { value: 'appearance', title: 'Appearance', content: <input aria-label="Draft label" /> },
        { value: 'export', title: 'Export', content: 'Export settings' },
        { value: 'advanced', title: 'Advanced', content: 'Advanced options', disabled: true },
      ]} />;
    }

    const user = userEvent.setup();
    const { rerender } = render(<Example />);
    const appearance = screen.getByRole('button', { name: 'Appearance' });
    const exportButton = screen.getByRole('button', { name: 'Export' });
    const advanced = screen.getByRole('button', { name: 'Advanced' });
    const draft = screen.getByRole('textbox', { name: 'Draft label' }) as HTMLInputElement;
    await user.type(draft, 'Kept draft');
    expect(appearance.getAttribute('aria-expanded')).toBe('true');
    await user.click(exportButton);
    expect(exportButton.getAttribute('aria-expanded')).toBe('true');
    expect(appearance.getAttribute('aria-expanded')).toBe('false');
    expect(draft.closest('[inert]')).not.toBeNull();
    await user.click(advanced);
    expect(advanced.getAttribute('aria-expanded')).toBe('false');
    rerender(<Example multiple />);
    appearance.focus();
    await user.keyboard('{Enter}');
    expect(appearance.getAttribute('aria-expanded')).toBe('true');
    expect(exportButton.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('textbox', { name: 'Draft label' })).toBe(draft);
    expect(draft.value).toBe('Kept draft');
  });

  it('retains the Collapsible panel without making its closed contents interactive', async () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return <Collapsible label="Output" open={open} onOpenChange={setOpen}>
        <input aria-label="Format" />
      </Collapsible>;
    }
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Output' });
    expect(screen.queryByRole('textbox')).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard(' ');
    const input = screen.getByRole('textbox');
    const panel = document.getElementById(trigger.getAttribute('aria-controls')!);
    expect(panel?.contains(input)).toBe(true);
    await user.click(trigger);
    expect(panel?.hasAttribute('inert')).toBe(true);
    await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull());
    expect(panel?.contains(input)).toBe(true);
  });
});

describe('shared menus', () => {
  it('opens a Dropdown Menu from the keyboard, ignores disabled actions, and returns focus on Escape', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    const onDisabled = vi.fn();
    render(<DropdownMenu trigger={<Button>Actions</Button>}>
      <MenuItem label="Copy" shortcut="C" onSelect={onCopy} />
      <MenuSeparator />
      <MenuItem label="Paste" onSelect={onDisabled} disabled />
    </DropdownMenu>);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    await user.tab();
    await user.keyboard('{ArrowDown}');
    const popup = await screen.findByRole('menu', { name: 'Actions' });
    expect(within(popup).getByRole('separator')).toBeTruthy();
    await user.click(within(popup).getByRole('menuitem', { name: 'Paste' }));
    expect(onDisabled).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    await user.keyboard('{Enter}');
    await user.click(await screen.findByRole('menuitem', { name: 'Copy' }));
    expect(onCopy).toHaveBeenCalledOnce();
  });

  it('opens the Context Menu by the platform keyboard shortcut and restores focus', async () => {
    const user = userEvent.setup();
    render(<ContextMenu label="Preview" actions={<MenuItem label="Duplicate" />}>
      Example image
    </ContextMenu>);
    const region = screen.getByRole('group', { name: 'Preview' });
    await user.tab();
    expect(document.activeElement).toBe(region);
    await user.keyboard('{Shift>}{F10}{/Shift}');
    await screen.findByRole('menu', { name: 'Preview' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(region));
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
