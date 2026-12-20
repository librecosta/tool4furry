import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const videoToAudioDefinition = {
  id: 'video-to-audio',
  slug: 'video-to-audio',
  category: 'creative',
  group: 'audio-processing',
  roles: ['composer', 'animator'],
  mode: 'form',
  status: 'published',
  regions: ['cn', 'global'],
  copy: localizedToolCopy['video-to-audio'],
} satisfies ToolDefinition;
