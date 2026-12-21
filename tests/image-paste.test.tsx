// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { pastedImages, useImagePaste } from '../src/tools/image/use-image-paste';

it('only consumes file pastes outside editing controls and does not re-read alternate representations', () => {
  const receive = vi.fn();
  const hook = renderHook(() => useImagePaste(receive));
  const image = new File(['picture'], 'shot.PNG', { type: 'image/png' });
  function paste(target: Element, files: File[]) {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { files, items: files, types: ['text/html', 'Files'] } });
    target.dispatchEvent(event);
    return event.defaultPrevented;
  }
  for (const html of ['<input>', '<textarea></textarea>', '<div contenteditable><b></b></div>', '<div role="textbox"></div>']) {
    const holder = document.createElement('div');
    holder.innerHTML = html;
    document.body.append(holder);
    expect(paste(holder.querySelector('b') ?? holder.firstElementChild!, [image])).toBe(false);
    holder.remove();
  }
  const dialog = document.createElement('div');
  dialog.setAttribute('role', 'dialog');
  const slot = dialog.appendChild(document.createElement('button'));
  document.body.append(dialog);
  expect(paste(slot, [image])).toBe(false);
  slot.addEventListener('paste', event => {
    if (pastedImages(event).length) event.preventDefault();
  });
  expect(paste(slot, [image])).toBe(true);
  dialog.remove();
  expect(paste(document.body, [])).toBe(false);
  expect(paste(document.body, [new File(['a'], 'file.txt')])).toBe(false);
  expect(receive).not.toHaveBeenCalled();
  expect(paste(document.body, [image])).toBe(true);
  expect(paste(document.body, [image])).toBe(true);
  expect(receive.mock.calls.map(([files]) => files)).toEqual([[image], [image]]);
  hook.unmount();
  expect(paste(document.body, [image])).toBe(false);
});
