import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const objectRemoverDefinition = {
  id: 'image-object-remover', slug: 'image-object-remover', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'published', regions: ['cn', 'global'], roles: ['painter', 'operations'],
  copy: localizedToolCopy['image-object-remover'],
} satisfies ToolDefinition;
