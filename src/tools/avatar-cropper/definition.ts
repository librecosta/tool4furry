import type { ToolDefinition } from '../types';

export const avatarCropperDefinition: ToolDefinition = {
  id: 'avatar-cropper',
  slug: 'avatar-cropper',
  category: 'images',
  group: 'image-processing',
  mode: 'custom',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: {
    en: { title: 'Avatar Cropper', description: 'Frame one image and export square, rounded, or circular avatars at the sizes you need.' },
    zh: { title: '头像裁剪', description: '一次调整构图，导出多种尺寸的方形、圆角或圆形头像。' },
  },
};
