import type { ToolDefinition } from '../types';

export const objectRemoverDefinition = {
  id: 'image-object-remover', slug: 'image-object-remover', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'draft', regions: ['cn', 'global'], roles: ['painter', 'operations'],
  copy: {
    en: {
      title: 'Image Object Remover',
      description: 'Brush over an object to remove it with AI, or use Quick Repair for small marks and scratches.',
      summary: 'Remove objects and blemishes from images in your browser.',
    },
    zh: {
      title: '图片物体消除',
      description: '涂抹选中图片中多余的物体，用智能消除补全背景，也可以快速修复小污点和划痕。',
      summary: '在浏览器中消除图片里的杂物和污点。',
    },
  },
} satisfies ToolDefinition;
