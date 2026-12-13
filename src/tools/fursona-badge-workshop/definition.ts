import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const fursonaBadgeWorkshopDefinition: ToolDefinition = {
  id: 'fursona-badge-workshop',
  slug: 'fursona-badge-workshop',
  category: 'creative',
  group: 'design-utilities',
  mode: 'custom',
  status: 'published',
  roles: ['painter', 'operations', 'studio'],
  audiences: ['creator'],
  contexts: ['studio'],
  regions: ['cn', 'global'],
  copy: localizedToolCopy['fursona-badge-workshop'],
};
