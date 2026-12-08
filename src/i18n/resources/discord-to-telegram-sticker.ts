import type { TranslationOverrides } from '../projection';

export const en = {
  "discord-to-telegram-sticker.resources": "Discord resources",
  "discord-to-telegram-sticker.placeholder": "Paste links, emoji IDs or emoji codes, one or more per line",
  "discord-to-telegram-sticker.example": "Use example",
  "discord-to-telegram-sticker.clear": "Clear",
  "discord-to-telegram-sticker.addFiles": "Import local files",
  "discord-to-telegram-sticker.convert": "Convert",
  "discord-to-telegram-sticker.static": "Static resources",
  "discord-to-telegram-sticker.animation": "Animated resources",
  "discord-to-telegram-sticker.imports": "Imports",
  "discord-to-telegram-sticker.waiting": "Waiting to import",
  "discord-to-telegram-sticker.fetching": "Fetching from Discord…",
  "discord-to-telegram-sticker.reading": "Checking file…",
  "discord-to-telegram-sticker.network": "Could not fetch this Discord resource. Retry or use a local file.",
  "discord-to-telegram-sticker.invalid": "Could not read this file.",
  "discord-to-telegram-sticker.animationLost": "Discord did not return a playable animation. Use the original file.",
  "discord-to-telegram-sticker.lottie": "Lottie stickers are unsupported.",
  "discord-to-telegram-sticker.invalidInput": "Skipped {count} unrecognized entries. Use Discord CDN links, emoji IDs or emoji codes.",
  "discord-to-telegram-sticker.localInstead": "Use a local file",
  "discord-to-telegram-sticker.editMore": "Edit further in Telegram Sticker Maker"
} as const;

const zh = {
  "discord-to-telegram-sticker.resources": "Discord 资源",
  "discord-to-telegram-sticker.placeholder": "粘贴链接、表情 ID 或表情代码，每行可输入多个",
  "discord-to-telegram-sticker.example": "使用示例",
  "discord-to-telegram-sticker.clear": "清空",
  "discord-to-telegram-sticker.addFiles": "导入本地文件",
  "discord-to-telegram-sticker.convert": "转换",
  "discord-to-telegram-sticker.static": "静态素材",
  "discord-to-telegram-sticker.animation": "动态素材",
  "discord-to-telegram-sticker.imports": "导入记录",
  "discord-to-telegram-sticker.waiting": "等待导入",
  "discord-to-telegram-sticker.fetching": "正在从 Discord 获取…",
  "discord-to-telegram-sticker.reading": "正在检查文件…",
  "discord-to-telegram-sticker.network": "无法获取此 Discord 资源。请重试或使用本地文件。",
  "discord-to-telegram-sticker.invalid": "无法读取此文件。",
  "discord-to-telegram-sticker.animationLost": "Discord 未返回可播放的动画。请使用原始文件。",
  "discord-to-telegram-sticker.lottie": "暂不支持 Lottie 贴纸。",
  "discord-to-telegram-sticker.invalidInput": "已跳过 {count} 条无法识别的内容。请输入 Discord CDN 链接、表情 ID 或表情代码。",
  "discord-to-telegram-sticker.localInstead": "使用本地文件",
  "discord-to-telegram-sticker.editMore": "前往 Telegram 贴纸制作进一步编辑"
} satisfies TranslationOverrides;

export const translations = { zh } as const;
