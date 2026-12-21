import { useEffect, useEffectEvent } from 'react';
import { matchesAccept } from '../../ui/file-constraints';
import { imageAccept } from './formats';

// Use the FileList once, never reinterpret the same items as HTML or URLs.
export function pastedImages(event: ClipboardEvent, accept = imageAccept) {
  if (event.defaultPrevented || (event.target instanceof Element &&
    event.target.closest('input,textarea,select,[contenteditable],[role=textbox],[role=combobox],[role=menu],[role=slider]'))) return [];
  return Array.from(event.clipboardData?.files ?? []).filter(file => matchesAccept(file, accept));
}

export function useImagePaste(
  receive: ((files: File[], target: EventTarget | null) => void) | undefined,
  accept = imageAccept,
) {
  const paste = useEffectEvent((event: ClipboardEvent) => {
    // A dialog can consume a paste at its own focused asset slot. Never
    // let an unhandled dialog paste reach the workbench underneath.
    if (!receive || (event.target instanceof Element && event.target.closest('[role=dialog]'))) return;
    const files = pastedImages(event, accept);
    if (!files.length) return;
    event.preventDefault();
    receive(files, event.target);
  });
  useEffect(() => {
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  }, []);
}
