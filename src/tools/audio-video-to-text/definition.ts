import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const audioVideoToTextDefinition = {
  id: 'audio-video-to-text',
  slug: 'audio-video-to-text',
  category: 'creative',
  group: 'audio-processing',
  roles: ['composer', 'animator', 'operations'],
  mode: 'form',
  regions: ['cn', 'global'],
  status: 'published',
  copy: localizedToolCopy['audio-video-to-text'],
} satisfies ToolDefinition;
