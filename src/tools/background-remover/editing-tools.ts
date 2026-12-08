import {
  CropIcon, HandIcon, SlidersHorizontalIcon,
} from '@phosphor-icons/react';
import { maskTools } from '../image/mask-tools';

export const canvasTools = [
  { id: 'view', label: 'background-remover.view', icon: HandIcon, shortcut: 'H' },
  ...maskTools,
] as const;

export const adjustmentTools = [
  { id: 'adjust', label: 'background-remover.mask', icon: SlidersHorizontalIcon, shortcut: undefined },
  { id: 'crop', label: 'background-remover.crop', icon: CropIcon, shortcut: 'C' },
] as const;

export const editingTools = [...canvasTools, ...adjustmentTools] as const;

export type EditingTool = typeof editingTools[number]['id'];
export const compareShortcut = 'X';
export const historyShortcutLabels = { undo: 'Ctrl/⌘+Z', redo: 'Ctrl/⌘+Shift+Z / Ctrl+Y' };
