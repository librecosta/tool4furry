import type { ToolDefinition } from '../types';

export const fursonaColorAdvisorDefinition: ToolDefinition = {
  id: 'fursona-color-advisor',
  slug: 'fursona-color-advisor',
  category: 'creative',
  group: 'design-utilities',
  mode: 'custom',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: {
    en: { title: 'Fursona Color Advisor', description: 'Try colors on eight character templates and share your palette as a color reference card.' },
    zh: { title: '兽设配色助手', description: '在八种角色模板上实时试配颜色，制作可分享的角色配色卡。' },
  },
};
