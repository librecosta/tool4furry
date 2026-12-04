import type { ToolPageContent } from './tool-content';

export const backgroundRemoverContent = {
  en: {
    title: 'Background Remover | Tool4Furry', h1: 'Background Remover',
    description: 'Remove backgrounds in your browser and save a transparent PNG at the original size.',
    intro: 'Remove backgrounds in your browser and export a transparent PNG.',
  },
  zh: {
    title: '背景移除 | Tool4Furry', h1: '背景移除',
    description: '在浏览器本地移除图片背景，保存原分辨率的透明 PNG。',
    intro: '在浏览器本地移除图片背景，导出透明 PNG。',
  },
  'zh-Hant': {
    title: '背景移除 | Tool4Furry', h1: '背景移除',
    description: '在瀏覽器本機移除圖片背景，儲存原始解析度的透明 PNG。',
    intro: '在瀏覽器本機移除圖片背景，匯出透明 PNG。',
  },
} satisfies Record<string, ToolPageContent>;
