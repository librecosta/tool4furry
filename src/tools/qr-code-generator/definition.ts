import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';
export const definition = {
  id: 'qr-code-generator',
  slug: 'qr-code-generator',
  category: 'creative',
  group: 'design-utilities',
  roles: ['operations', 'developer'],
  mode: 'form',
  status: 'published',
  regions: ['cn', 'global'],
  copy: {
    ...localizedToolCopy['qr-code-generator'],
    zh: {
      title: '二维码生成器',
      description: '生成标准与创意二维码，自定义图形、颜色、定位图案与背景，支持九种内容类型及多格式下载。',
      summary: '创建与美化专属二维码。',
    },
    en: {
      title: 'QR Code Generator',
      description: 'Create standard and artistic QR codes with customizable patterns, colors, finders and backgrounds across nine content types.',
      summary: 'Create and customize artistic QR codes.',
    },
  },
} satisfies ToolDefinition;
