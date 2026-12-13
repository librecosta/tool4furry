import { localizedToolCopy } from '../../site/localized/tool-copy';
import type { ToolDefinition } from '../types';

export const discordStickerDefinition: ToolDefinition = {
  id: 'discord-to-telegram-sticker', slug: 'discord-to-telegram-sticker',
  category: 'images', group: 'image-processing', mode: 'custom', status: 'published', regions: ['cn', 'global'],
  roles: ['operations'],
  copy: localizedToolCopy['discord-to-telegram-sticker'],
};
