import type { ToolPageContent } from './tool-content';

export const backgroundRemoverContent = {
  en: {
    title: 'Background Remover | Tool4Furry', h1: 'Background Remover',
    description: 'Remove backgrounds, refine the mask, and export PNG, WebP or JPEG. All editing happens in your browser.',
    intro: 'Remove backgrounds and refine your cutout in the browser.',
  },
  zh: {
    title: '背景移除 | Tool4Furry', h1: '背景移除',
    description: '在浏览器本地移除背景、编辑遮罩，并导出 PNG、WebP 或 JPEG。',
    intro: '在浏览器本地移除图片背景并修整抠图结果。',
  },
  'zh-Hant': {
    title: '背景移除 | Tool4Furry', h1: '背景移除',
    description: '在瀏覽器本機移除背景、編輯遮罩，並匯出 PNG、WebP 或 JPEG。',
    intro: '在瀏覽器本機移除圖片背景並修整去背結果。',
  },
} satisfies Record<string, ToolPageContent>;
