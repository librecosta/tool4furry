import {
  CropIcon, HandIcon, SlidersHorizontalIcon,
} from '@phosphor-icons/react';
import { maskTools } from '../image/mask-tools';
import { editKeys } from '../image/preview-shortcuts';

export const canvasTools = [
  { id: 'view', label: 'background-remover.view', icon: HandIcon, shortcut: editKeys.pan },
  ...maskTools,
] as const;

export const adjustmentTools = [
  { id: 'adjust', label: 'background-remover.mask', icon: SlidersHorizontalIcon, shortcut: undefined },
  { id: 'crop', label: 'background-remover.crop', icon: CropIcon, shortcut: editKeys.crop },
] as const;

export const editingTools = [...canvasTools, ...adjustmentTools] as const;

export type EditingTool = typeof editingTools[number]['id'];
