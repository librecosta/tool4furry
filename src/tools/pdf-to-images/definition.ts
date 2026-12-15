import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const definition = {
  id: 'pdf-to-images',
  slug: 'pdf-to-images',
  category: 'documents',
  group: 'pdf-tools',
  roles: ['studio', 'painter'],
  mode: 'form',
  regions: ['cn', 'global'],
  status: 'published',
  copy: localizedToolCopy['pdf-to-images'],
} satisfies ToolDefinition;
