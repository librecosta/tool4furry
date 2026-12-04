import type { ToolDefinition } from '../types';

export const backgroundRemoverDefinition = {
  id: 'background-remover', slug: 'background-remover', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'draft', regions: ['cn', 'global'],
  copy: {
    en: {
      title: 'Background Remover',
      description: 'Remove image backgrounds, refine the mask, and compose your result locally.',
    },
    zh: {
      title: '背景移除',
      description: '在浏览器本地移除图片背景、修整遮罩并合成结果。',
    },
    'zh-Hant': {
      title: '背景移除',
      description: '在瀏覽器本機移除圖片背景、修整遮罩並合成結果。',
    },
  },
} satisfies ToolDefinition;
