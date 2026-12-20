import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const stitcherDefinition = {
  id: 'image-stitcher', slug: 'image-stitcher', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'published', regions: ['cn', 'global'], roles: ['painter', 'operations'],
  copy: localizedToolCopy['image-stitcher'],
} satisfies ToolDefinition;
