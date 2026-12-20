import type { ToolDefinition } from '../types';

export const objectRemoverDefinition = {
  id: 'image-object-remover', slug: 'image-object-remover', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'draft', regions: ['cn', 'global'], roles: ['painter', 'operations'],
  copy: {
    en: {
      title: 'Image Object Remover',
      description: 'Brush over unwanted objects and let AI fill in the background, or use Local Repair to clean up small marks and scratches.',
      summary: 'Remove unwanted objects, text and blemishes from images with AI.',
    },
    zh: {
      title: '图片物体消除',
      description: '涂抹选中需要消除的区域，使用 AI 补全背景，或通过局部修复清除污点和细小划痕。',
      summary: '使用 AI 消除图片中的多余物体、文字和污点。',
    },
  },
} satisfies ToolDefinition;
