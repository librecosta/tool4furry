import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const backgroundRemoverDefinition = {
  id: 'background-remover', slug: 'background-remover', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'published', regions: ['cn', 'global'],
  roles: ['painter', 'operations'],
  copy: {
    ...localizedToolCopy['background-remover'],
    en: {
      title: "Background Remover",
      description: "Remove image backgrounds with local AI, refine cutouts, replace backgrounds, crop and export in multiple formats.",
      summary: "Remove backgrounds, refine cutouts and export your images.",
    },
    zh: {
      title: "背景移除",
      description: "本地 AI 抠图，支持手动修边、背景替换、裁剪与多格式导出。",
      summary: "移除图片背景，自由修整和导出抠图结果。",
    },
  },
} satisfies ToolDefinition;
