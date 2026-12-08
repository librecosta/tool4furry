import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const telegramStickerMakerDefinition: ToolDefinition = {
  id: 'telegram-sticker-maker', slug: 'telegram-sticker-maker', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'published', regions: ['cn', 'global'],
  roles: ['painter', 'animator', 'operations'],
  copy: localizedToolCopy['telegram-sticker-maker'],
};
