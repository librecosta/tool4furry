import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const avatarCropperDefinition: ToolDefinition = {
  id: 'avatar-cropper',
  slug: 'avatar-cropper',
  category: 'images',
  group: 'image-processing',
  mode: 'custom',
  status: 'published',
  regions: ['cn', 'global'],
  roles: ['painter', 'operations'],
  copy: localizedToolCopy['avatar-cropper'],
};
