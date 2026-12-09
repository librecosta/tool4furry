import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const fursonaColorAdvisorDefinition: ToolDefinition = {
  id: 'fursona-color-advisor',
  slug: 'fursona-color-advisor',
  category: 'creative',
  group: 'design-utilities',
  mode: 'custom',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: localizedToolCopy['fursona-color-advisor'],
};
