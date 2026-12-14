import type { ToolDefinition } from '../types';

export const audioVideoToTextDefinition = {
  id: 'audio-video-to-text',
  slug: 'audio-video-to-text',
  category: 'creative',
  group: 'audio-processing',
  roles: ['composer', 'animator', 'operations'],
  mode: 'form',
  regions: ['cn', 'global'],
  status: 'draft',
  copy: {
    en: { title: 'Audio & Video to Text', description: 'Transcribe a local audio file or a selected video soundtrack in your browser.' },
    zh: { title: '音视频转文字', description: '选择本地音频或视频中的一条音轨，在浏览器中转录为文字。' },
  },
} satisfies ToolDefinition;
