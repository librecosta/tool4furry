import type { ToolDefinition } from '../types';

export const definition = {
  id: 'pdf-to-images',
  slug: 'pdf-to-images',
  category: 'documents',
  group: 'pdf-tools',
  roles: ['studio', 'painter'],
  mode: 'form',
  regions: ['cn', 'global'],
  status: 'draft',
  copy: {
    en: { title: 'PDF to Images', description: 'Choose PDF pages and save them as PNG, JPEG or WebP images in your browser.' },
    zh: { title: 'PDF 转图片', description: '选择 PDF 页面，在浏览器中转换为 PNG、JPEG 或 WebP 图片，支持单张下载和 ZIP 打包。' },
  },
} satisfies ToolDefinition;
