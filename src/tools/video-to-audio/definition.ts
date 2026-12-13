import type { ToolDefinition } from '../types';

export const videoToAudioDefinition = {
  id: 'video-to-audio',
  slug: 'video-to-audio',
  category: 'creative',
  group: 'audio-processing',
  roles: ['composer', 'animator'],
  mode: 'form',
  status: 'draft',
  regions: ['cn', 'global'],
  copy: {
    en: {
      title: 'Video to Audio',
      description: 'Extract an original audio track or convert videos to audio in batches, right in your browser.',
    },
    zh: {
      title: '视频提取音频',
      description: '选择视频中的音轨，保留原始编码或批量转换为常用音频格式。文件在浏览器本地处理。',
    },
  },
} satisfies ToolDefinition;
