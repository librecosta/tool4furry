import { EraserIcon, PaintBrushIcon, SelectionPlusIcon, SelectionSlashIcon } from '@phosphor-icons/react';
import type { MaskDirection } from './mask-edits';

export const maskTools = [
  { id: 'erase', label: 'image-mask.erase', icon: EraserIcon, shortcut: 'E' },
  { id: 'restore', label: 'image-mask.restore', icon: PaintBrushIcon, shortcut: 'B' },
  { id: 'magic-erase', label: 'image-mask.magicErase', icon: SelectionSlashIcon, shortcut: 'W' },
  { id: 'magic-restore', label: 'image-mask.magicRestore', icon: SelectionPlusIcon, shortcut: 'Shift+W' },
] as const;

export type MaskTool = typeof maskTools[number]['id'];
export const defaultBrush = { size: 38, hardness: 75 };
export const brushLimits = { size: { min: 1, max: 500 }, hardness: { min: 0, max: 100 } };
export const defaultColorSettings = { scope: 'connected', tolerance: 12 } as const;

export function magicDirection(tool: string): MaskDirection | undefined {
  if (tool === 'magic-erase') return 'erase';
  if (tool === 'magic-restore') return 'restore';
}
