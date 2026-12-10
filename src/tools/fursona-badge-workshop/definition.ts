import type { ToolDefinition } from '../types';

export const fursonaBadgeWorkshopDefinition: ToolDefinition = {
  id: 'fursona-badge-workshop',
  slug: 'fursona-badge-workshop',
  category: 'creative',
  group: 'design-utilities',
  mode: 'custom',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: {
    zh: { title: '兽牌工坊', description: '编辑兽牌正反面，实时预览三维兽牌和挂绳。' },
    en: { title: 'Fursona Badge Workshop', description: 'Design both sides of a badge and preview it with a lanyard in 3D.' },
  },
};
