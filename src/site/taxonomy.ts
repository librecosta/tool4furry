import { localizedTaxonomy } from './localized/site-copy';

function translatedLabel(group: 'domains' | 'groups', id: string) {
  return Object.fromEntries(Object.entries(localizedTaxonomy).flatMap(([locale, groups]) => {
    const label = (groups[group] as Readonly<Partial<Record<string, string>>>)[id];
    return label ? [[locale, label]] : [];
  }));
}

const domainCopy = {
  images: { zh: '图像与素材', en: 'Images & Assets' },
  creative: { zh: '创作与设计', en: 'Creative & Design' },
  characters: { zh: '角色与设定', en: 'Characters & Worldbuilding' },
  text: { zh: '文本与写作', en: 'Text & Writing' },
  documents: { zh: '文档与办公', en: 'Documents & Office' },
  development: { zh: '开发与数据', en: 'Development & Data' },
  files: { zh: '文件与效率', en: 'Files & Productivity' },
} as const;
export const domains = Object.fromEntries(Object.entries(domainCopy).map(([id, copy]) => [
  id, { ...copy, ...translatedLabel('domains', id) },
])) as typeof domainCopy;
export type DomainId = keyof typeof domains;
const groupCopy = {
  'pdf-tools': {category:'documents',zh:'PDF 工具',en:'PDF Tools'},
  'file-operations': {category:'files',zh:'文件操作',en:'File Operations'},
  'text-processing': {category:'text',zh:'文本处理',en:'Text Processing'},
  'subtitles': {category:'text',zh:'字幕',en:'Subtitles'},
  'developer-utilities': {category:'development',zh:'开发实用工具',en:'Developer Utilities'},
  'design-utilities': {category:'creative',zh:'设计实用工具',en:'Design Utilities'},
  'audio-processing': {category:'creative',zh:'音频处理',en:'Audio Processing'},

  'image-processing': {
    category: 'images',
    zh: '图片处理',
    en: 'Image Processing',
  },
} as const satisfies Record<
  string,
  { category: DomainId; zh: string; en: string }
>;
export const groups = Object.fromEntries(Object.entries(groupCopy).map(([id, copy]) => [
  id, { ...copy, ...translatedLabel('groups', id) },
])) as typeof groupCopy;
export type GroupId = keyof typeof groups;
const audienceCopy = {
  creator: {
    zh: '创作者',
    en: 'Creator',
    reason: {
      zh: '查找为素材与作品创作提供帮助的工具。',
      en: 'Find tools for assets and creative work.',
    },
  },
  developer: {
    zh: '开发者',
    en: 'Developer',
    reason: {
      zh: '查找适用于开发流程与格式处理的工具。',
      en: 'Find tools for development workflows and formats.',
    },
  },
  operator: {
    zh: '运营与管理',
    en: 'Operations',
    reason: {
      zh: '查找适用于内容运营和日常管理的工具。',
      en: 'Find tools for content operations and everyday management.',
    },
  },
} as const;
function translatedContext<T extends { zh: string; en: string; reason: { zh: string; en: string } }>(
  group: 'audiences' | 'contexts', id: string, copy: T,
): T {
  const labels = Object.entries(localizedTaxonomy).flatMap(([locale, groups]) => {
    const value = (groups[group] as Readonly<Partial<Record<string, { label: string; reason: string }>>>)[id];
    return value ? [{ locale, ...value }] : [];
  });
  return { ...copy, ...Object.fromEntries(labels.map(({ locale, label }) => [locale, label])),
    reason: { ...copy.reason, ...Object.fromEntries(labels.map(({ locale, reason }) => [locale, reason])) } };
}
export const audiences = Object.fromEntries(Object.entries(audienceCopy).map(([id, copy]) => [
  id, translatedContext('audiences', id, copy),
])) as typeof audienceCopy;
export type AudienceId = keyof typeof audiences;
const contextCopy = {
  studio: {
    zh: '工作室',
    en: 'Studio',
    reason: {
      zh: '查找适用于作品生产与客户交付的工具。',
      en: 'Find tools for production and client delivery.',
    },
  },
  community: {
    zh: '社群',
    en: 'Community',
    reason: {
      zh: '查找适用于社群内容和资源组织的工具。',
      en: 'Find tools for community content and resources.',
    },
  },
} as const;
export const contexts = Object.fromEntries(Object.entries(contextCopy).map(([id, copy]) => [
  id, translatedContext('contexts', id, copy),
])) as typeof contextCopy;
export type ContextId = keyof typeof contexts;
