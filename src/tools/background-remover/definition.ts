import type { ToolDefinition } from '../types';

export const backgroundRemoverDefinition = {
  id: 'background-remover', slug: 'background-remover', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'draft', regions: ['cn', 'global'],
  copy: {
    en: {
      title: 'Background Remover',
      description: 'Remove an image background locally and export a transparent PNG at the original resolution.',
    },
    zh: {
      title: '背景移除',
      description: '在浏览器本地移除图片背景，导出原分辨率透明 PNG。',
    },
    'zh-Hant': {
      title: '背景移除',
      description: '在瀏覽器本機移除圖片背景，匯出原始解析度的透明 PNG。',
    },
  },
} satisfies ToolDefinition;
