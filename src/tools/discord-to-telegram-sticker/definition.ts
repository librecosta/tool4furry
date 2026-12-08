import type { ToolDefinition } from '../types';

export const discordStickerDefinition: ToolDefinition = {
  id: 'discord-to-telegram-sticker', slug: 'discord-to-telegram-sticker',
  category: 'images', group: 'image-processing', mode: 'custom', status: 'draft', regions: ['cn', 'global'],
  copy: {
    en: { title: 'Discord to Telegram Sticker', description: 'Convert public Discord emoji and stickers into Telegram files. Import links, emoji codes, IDs, or local files.' },
    zh: { title: 'Discord 转 Telegram 贴纸', description: '将公开的 Discord 表情与贴纸转成 Telegram 文件。支持链接、表情代码、ID 和本地文件。' },
  },
};
