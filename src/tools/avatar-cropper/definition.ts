import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const avatarCropperDefinition: ToolDefinition = {
  id: 'avatar-cropper',
  slug: 'avatar-cropper',
  category: 'images',
  group: 'image-processing',
  mode: 'custom',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: localizedToolCopy['avatar-cropper'],
};
