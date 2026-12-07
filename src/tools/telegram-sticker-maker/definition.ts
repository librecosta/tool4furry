import type { ToolDefinition } from '../types';

export const telegramStickerMakerDefinition: ToolDefinition = {
  id: 'telegram-sticker-maker', slug: 'telegram-sticker-maker', category: 'images', group: 'image-processing',
  mode: 'custom', status: 'draft', regions: ['cn', 'global'],
  copy: {
    en: { title: 'Telegram Sticker Maker', description: 'Make Telegram stickers, custom emoji and pack icons from photos, artwork and animation in your browser.' },
    zh: { title: 'Telegram 贴纸制作', description: '在浏览器本地用照片、原画和动画制作 Telegram 贴纸、自定义表情和贴纸包图标。' },
  },
};
