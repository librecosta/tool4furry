// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/ui/Button';
import { EmptyState } from '../src/ui/EmptyState';
import { InlineAlert } from '../src/ui/InlineAlert';
import { Meter } from '../src/ui/Meter';
import { Progress } from '../src/ui/Progress';
import { Skeleton } from '../src/ui/Skeleton';
import { Spinner } from '../src/ui/Spinner';
import './fixtures/react-cleanup';

describe('shared feedback primitives', () => {
  it('keeps the progress name and actual measurement in sync', () => {
    const { rerender } = render(<Progress label="Encoding" description="Current file" value={30} max={50} locale="en" />);
    const bar = screen.getByRole('progressbar', { name: 'Encoding', description: 'Current file' });
    expect(bar.getAttribute('aria-valuenow')).toBe('30');
    expect(bar.getAttribute('aria-valuemax')).toBe('50');
    expect(within(bar).getByText('60%')).toBeTruthy();
    rerender(<Progress label="Encoding" value={Number.NaN} />);
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(bar.hasAttribute('aria-valuetext')).toBe(false);
    expect(within(bar).queryByText(/%/)).toBeNull();
    rerender(<Progress label="Encoding" value={0} showLabel={false} showValue={false} />);
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(within(bar).queryByText('Encoding')).toBeNull();
  });

  it('reports meters as bounded measurements and supports units', () => {
    render(<Meter label="Storage" description="Current quota" min={0} max={25} value={18} tone="warning"
      locale="en" format={{ style: 'unit', unit: 'gigabyte' }} />);
    const meter = screen.getByRole('meter', { name: 'Storage', description: 'Current quota' });
    expect(meter.getAttribute('aria-valuemin')).toBe('0');
    expect(meter.getAttribute('aria-valuemax')).toBe('25');
    expect(meter.getAttribute('aria-valuenow')).toBe('18');
    expect(meter.getAttribute('aria-valuetext')).toBe('18 GB');
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('keeps decorative loading hidden and preserves the loading button name', async () => {
    const run = vi.fn();
    render(
      <>
        <div aria-busy="true"><Skeleton shape="circle" /></div>
        <Spinner label="Preparing preview" />
        <Button loading onClick={run}>Export</Button>
      </>,
    );
    expect(screen.getByRole('status', { name: 'Preparing preview' })).toBeTruthy();
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Export' });
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.querySelector('[aria-hidden="true"]')).toBeTruthy();
    await userEvent.click(button);
    expect(run).not.toHaveBeenCalled();
  });

  it('keeps empty actions actionable and announcements explicit', async () => {
    const choose = vi.fn();
    render(
      <>
        <EmptyState title="No files yet" action={<Button onClick={choose}>Choose file</Button>} />
        <InlineAlert tone="warning">Read this note</InlineAlert>
        <InlineAlert tone="positive" announce="polite">Saved</InlineAlert>
        <InlineAlert tone="danger" announce="assertive">File unavailable</InlineAlert>
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Choose file' }));
    expect(choose).toHaveBeenCalledOnce();
    expect(screen.getByText('No files yet')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Saved');
    expect(screen.getByRole('alert').textContent).toBe('File unavailable');
    expect(screen.getByText('Read this note').closest('[role]')).toBeNull();
  });
});
