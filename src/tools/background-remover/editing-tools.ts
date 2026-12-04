import {
  CropIcon, EraserIcon, HandIcon, PaintBrushIcon, SelectionPlusIcon, SelectionSlashIcon, SlidersHorizontalIcon,
} from '@phosphor-icons/react';
import type { MaskDirection } from './mask-edits';

export const canvasTools = [
  { id: 'view', label: 'background-remover.view', icon: HandIcon, shortcut: 'H' },
  { id: 'erase', label: 'background-remover.erase', icon: EraserIcon, shortcut: 'E' },
  { id: 'restore', label: 'background-remover.restore', icon: PaintBrushIcon, shortcut: 'B' },
  { id: 'magic-erase', label: 'background-remover.magicErase', icon: SelectionSlashIcon, shortcut: 'W' },
  { id: 'magic-restore', label: 'background-remover.magicRestore', icon: SelectionPlusIcon, shortcut: 'Shift+W' },
] as const;

export const adjustmentTools = [
  { id: 'adjust', label: 'background-remover.mask', icon: SlidersHorizontalIcon, shortcut: undefined },
  { id: 'crop', label: 'background-remover.crop', icon: CropIcon, shortcut: 'C' },
] as const;

export const editingTools = [...canvasTools, ...adjustmentTools] as const;

export type EditingTool = typeof editingTools[number]['id'];
export const compareShortcut = 'X';
export const historyShortcutLabels = { undo: 'Ctrl/⌘+Z', redo: 'Ctrl/⌘+Shift+Z / Ctrl+Y' };
export const brushLimits = { size: { min: 1, max: 500 }, hardness: { min: 0, max: 100 } };

export function magicDirection(tool: EditingTool): MaskDirection | undefined {
  if (tool === 'magic-erase') return 'erase';
  if (tool === 'magic-restore') return 'restore';
}
