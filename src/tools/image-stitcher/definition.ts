import type { ToolDefinition } from '../types';

export const stitcherDefinition = {
  id: 'image-stitcher', slug: 'image-stitcher', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'draft', regions: ['cn', 'global'], roles: ['painter', 'operations'],
  copy: {
    en: {
      title: 'Image Stitcher',
      description: 'Join screenshots, arrange photos in a grid or choose a collage layout. Adjust each image and download the result in your browser.',
      summary: 'Combine images into long strips, grids and collages.',
    },
    zh: {
      title: '图片拼接',
      description: '将截图拼成长图，或用网格和模板组合照片。可逐张裁切、调整接缝，在浏览器中直接导出。',
      summary: '拼接长图、网格和多图拼贴。',
    },
  },
} satisfies ToolDefinition;
