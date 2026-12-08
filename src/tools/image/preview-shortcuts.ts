import type { KeyboardEvent } from 'react';
import type { PreviewPoint } from './preview-geometry';

export const editKeys = { pan: 'H', crop: 'C', compare: 'X' } as const;
export const historyKeys = {
  undo: { label: 'Ctrl/⌘+Z', aria: 'Control+Z Meta+Z' },
  redo: { label: 'Ctrl/⌘+Shift+Z / Ctrl+Y', aria: 'Control+Shift+Z Meta+Shift+Z Control+Y' },
} as const;
export const viewKeys = {
  zoomIn: { label: '+ / =', aria: 'Plus =' },
  zoomOut: { label: '−', aria: '-' },
  fit: { label: '0', aria: '0' },
  actual: { label: '1', aria: '1' },
} as const;

const keyboardControl = 'input,select,textarea,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="slider"],[role="spinbutton"],[role="combobox"],[role="menu"],[role="listbox"],[role="dialog"],[role="alertdialog"],[aria-expanded="true"][aria-haspopup]';

export function acceptsCanvasKey(event: KeyboardEvent<HTMLElement>) {
  const target = event.target;
  return !event.defaultPrevented && !event.altKey && !event.nativeEvent.isComposing && event.key !== 'Process' &&
    target instanceof Element && event.currentTarget.contains(target);
}

export function acceptsEditShortcut(event: KeyboardEvent<HTMLElement>) {
  return acceptsCanvasKey(event) && !(event.target as Element).closest(keyboardControl);
}

export function editShortcut(event: KeyboardEvent<HTMLElement>) {
  if (!acceptsEditShortcut(event) || event.ctrlKey || event.metaKey) return;
  return (event.shiftKey ? 'Shift+' : '') + event.key.toUpperCase();
}

export function historyShortcut(event: KeyboardEvent<HTMLElement>): keyof typeof historyKeys | undefined {
  if (!acceptsEditShortcut(event) || !(event.ctrlKey || event.metaKey)) return;
  const key = event.key.toUpperCase();
  if (key === 'Z') return event.shiftKey ? 'redo' : 'undo';
  if (key === 'Y' && event.ctrlKey && !event.shiftKey) return 'redo';
}

const panSteps: ReadonlyMap<string, PreviewPoint> = new Map([
  ['ArrowLeft', { x: -40, y: 0 }], ['ArrowRight', { x: 40, y: 0 }],
  ['ArrowUp', { x: 0, y: -40 }], ['ArrowDown', { x: 0, y: 40 }],
]);

export function handleViewShortcut(event: KeyboardEvent<HTMLElement>,
  { zoom, fit, actual, pan }: { zoom: (factor: number) => void; fit: () => void; actual: () => void; pan: (point: PreviewPoint) => void }) {
  if (!acceptsCanvasKey(event) || event.target !== event.currentTarget || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  const step = panSteps.get(key);
  if (step) pan(step);
  else if (key === '+' || key === '=') zoom(1.25);
  else if (key === '-') zoom(0.8);
  else if (key === '0' || key === 'Home') fit();
  else if (key === '1') actual();
  else return;
  event.preventDefault();
}
