import type { ToolDefinition } from '../types';

export const objectRemoverDefinition = {
  id: 'image-object-remover', slug: 'image-object-remover', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'draft', regions: ['cn', 'global'], roles: ['painter', 'operations'],
  copy: {
    en: {
      title: 'Image Object Remover',
      description: 'Brush over an object to remove it with AI, or use Local Repair for small marks and scratches.',
      summary: 'Remove objects and blemishes from images in your browser.',
    },
    zh: {
      title: '图片物体消除',
      description: '涂抹选中多余的物体，用 AI 消除补全背景，或用局部修复去掉小污点和划痕。',
      summary: '在浏览器中消除图片里的杂物和污点。',
    },
  },
} satisfies ToolDefinition;
