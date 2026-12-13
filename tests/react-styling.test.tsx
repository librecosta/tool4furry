// @vitest-environment jsdom
import { act, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot, type Root } from 'react-dom/client';
import { expect, it } from 'vitest';
import WorkbenchShell from '../src/workbench/WorkbenchShell';
import { getLabMessages } from '../src/lab/messages';
import { setViewport } from './fixtures/viewport';

it('hydrates a narrow Canvas without replacing the workspace or parameter draft', async () => {
  const resize = setViewport(true);
  const view = <WorkbenchShell mode="canvas" labels={getLabMessages('en')}
    right={<input aria-label="Parameter draft" defaultValue="source" />}>
    <input aria-label="Canvas state" defaultValue="kept" />
  </WorkbenchShell>;
  const host = document.createElement('div');
  host.innerHTML = renderToString(view);
  document.body.append(host);
  const canvas = host.querySelector('[data-canvas-viewport]');
  const main = host.querySelector('input');
  const errors: unknown[] = [];
  let root: Root | undefined;
  try {
    await act(async () => { root = hydrateRoot(host, view, { onRecoverableError: error => errors.push(error) }); });
    expect(errors).toEqual([]);
    expect(host.querySelector('[data-canvas-viewport]')).toBe(canvas);
    expect(host.querySelector('input[aria-label="Canvas state"]')).toBe(main);
    const opener = host.querySelector<HTMLButtonElement>('[aria-controls][aria-expanded]')!;
    expect(opener.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(opener);
    const draft = host.querySelector<HTMLInputElement>('input[aria-label="Parameter draft"]')!;
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();
    draft.value = 'retained';
    act(() => resize(false));
    act(() => resize(true));
    expect(host.querySelectorAll('input[aria-label="Parameter draft"]')).toHaveLength(1);
    expect(host.querySelector('input[aria-label="Parameter draft"]')).toBe(draft);
    expect(draft.value).toBe('retained');
  } finally {
    await act(async () => root?.unmount());
    host.remove();
  }
});
