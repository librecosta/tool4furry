import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const fursonaBadgeWorkshopDefinition: ToolDefinition = {
  id: 'fursona-badge-workshop',
  slug: 'fursona-badge-workshop',
  category: 'creative',
  group: 'design-utilities',
  mode: 'custom',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: localizedToolCopy['fursona-badge-workshop'],
};
