import type { Region } from '../config/region';
import type { Locale } from '../i18n/locale';
import type { Localized } from '../i18n/localized';
import { getCatalogEntries, type CatalogEntry } from './catalog';
import { tools } from '../tools/registry';
import type { RoleId } from './roles';
import { roleLabel } from './role-labels';
import { localizedHomepage } from './localized/site-copy';
import luminousBlue from '../assets/illustrations/luminous-blue.avif?url&no-inline';
import luminousPurple from '../assets/illustrations/luminous-purple.avif?url&no-inline';
import lynxArtist from '../assets/illustrations/roles/lynx-artist.avif?url&no-inline';
import songbirdMusicProducer from '../assets/illustrations/roles/songbird-music-producer.avif?url&no-inline';
import wolfDeveloper from '../assets/illustrations/roles/wolf-developer.avif?url&no-inline';
import foxAnimator from '../assets/illustrations/roles/fox-animator.avif?url&no-inline';
import tabbyCatCommunityCurator from '../assets/illustrations/roles/tabby-cat-community-curator.avif?url&no-inline';
import lionStudio from '../assets/illustrations/roles/lion-studio.avif?url&no-inline';

type MediaCandidate = { src: string; width: number };
export type HomeMedia = {
  src: string;
  alt: Localized<string>;
  width: number;
  height: number;
  focus?: string;
  sizes?: string;
  avif?: readonly MediaCandidate[];
  webp?: readonly MediaCandidate[];
};
export type RoleShowcase = {
  id: RoleId;
  label: Localized<string>;
  description: Localized<string>;
  toolIds: readonly string[];
  media?: HomeMedia;
  icon?: HomeMedia;
};

// Local editorial slots only, never a publication list. Add a static asset
// import after delivery; an omitted optional slot renders no artwork/column.
export const homepageMedia: {
  featuredDecor?: HomeMedia;
  feedback: HomeMedia;
  collaboration: HomeMedia;
  tools: Readonly<Record<string, HomeMedia>>;
} = {
  feedback: { src: luminousBlue, width: 500, height: 400, alt: { zh: '', en: '' } },
  collaboration: { src: luminousPurple, width: 500, height: 400, alt: { zh: '', en: '' } },
  tools: {},
};

export function hasHomeMediaSource(media?: Pick<HomeMedia, 'src' | 'width'>): boolean {
  // Vite DEV asset URLs can retain ?no-inline; production URLs carry a hash.
  return !!media && /^\/(?!\/)(?!.*\.\.)[^?#]+(?:\?[^#]*)?$/.test(media.src)
    && Number.isInteger(media.width) && media.width > 0;
}

export function hasHomeMedia(media?: HomeMedia): media is HomeMedia {
  return !!media && hasHomeMediaSource(media)
    && Number.isInteger(media.height) && media.height > 0;
}

const roleShowcaseBase: readonly RoleShowcase[] = [
  { id: 'painter', label: roleLabel('painter'), description: { zh: '从画布到交付素材', en: 'From the canvas to finished assets' }, toolIds: ['image-converter', 'image-resize-crop', 'avatar-cropper', 'background-remover', 'telegram-sticker-maker', 'fursona-color-advisor', 'fursona-badge-workshop', 'palette-extractor', 'image-compressor', 'comic-page-organizer', 'image-watermark', 'exif-metadata', 'svg-converter'], media: { src: lynxArtist, width: 1086, height: 1448, alt: { zh: '', en: '' } } },
  { id: 'composer', label: roleLabel('composer'), description: { zh: '围绕声音的创作日常', en: 'The everyday work around sound' }, toolIds: ['audio-trimmer', 'video-to-audio'], media: { src: songbirdMusicProducer, width: 1086, height: 1448, alt: { zh: '', en: '' } } },
  { id: 'developer', label: roleLabel('developer'), description: { zh: '让创作与代码相遇', en: 'Where creative work meets code' }, toolIds: ['image-converter', 'image-resize-crop', 'image-compressor', 'json-formatter', 'url-base64', 'timestamp-converter', 'file-hash', 'text-diff', 'csv-json-converter', 'code-image-generator', 'regex-tester', 'uuid-generator'], media: { src: wolfDeveloper, width: 1086, height: 1448, alt: { zh: '', en: '' } } },
  { id: 'animator', label: roleLabel('animator'), description: { zh: '每一帧都值得打磨', en: 'Every frame deserves care.' }, toolIds: ['image-converter', 'image-resize-crop', 'telegram-sticker-maker', 'fursona-color-advisor', 'palette-extractor', 'image-compressor', 'comic-page-organizer', 'image-watermark', 'subtitle-tools', 'audio-trimmer', 'video-to-audio', 'video-frame-extractor', 'svg-converter'], media: { src: foxAnimator, width: 1086, height: 1448, alt: { zh: '', en: '' } } },
  { id: 'operations', label: { ...roleLabel('operations'), en: 'Community teams' }, description: { zh: '为内容与社群增添色彩', en: 'Bring more color to content and communities.' }, toolIds: ['image-converter', 'image-resize-crop', 'avatar-cropper', 'background-remover', 'telegram-sticker-maker', 'discord-to-telegram-sticker', 'fursona-badge-workshop', 'image-compressor', 'image-watermark', 'exif-metadata', 'qr-code-generator', 'text-cleaner', 'text-diff', 'timestamp-converter', 'markdown-editor', 'video-frame-extractor'], media: { src: tabbyCatCommunityCurator, width: 1086, height: 1448, alt: { zh: '', en: '' } } },
  { id: 'studio', label: roleLabel('studio'), description: { zh: '工作细节决定成败', en: 'Details make the difference.' }, toolIds: ['fursona-badge-workshop', 'pdf-merge', 'pdf-split', 'images-to-pdf', 'zip-manager', 'batch-file-renamer', 'markdown-editor', 'csv-json-converter'], media: { src: lionStudio, width: 1086, height: 1448, alt: { zh: '', en: '' } } },
];
export const roleShowcases = roleShowcaseBase.map(role => ({
  ...role,
  label: { ...role.label, ...Object.fromEntries(Object.entries(localizedHomepage).map(([locale, home]) => [locale, home.roles[role.id].label])) },
  description: { ...role.description, ...Object.fromEntries(Object.entries(localizedHomepage).map(([locale, home]) => [locale, home.roles[role.id].description])) },
}));

export function getRoleShowcases(region: Region, locale: Locale, dev = false, registry = tools, roles = roleShowcases) {
  const entries = new Map(getCatalogEntries(region, registry, dev, locale).map(entry => [entry.id, entry]));
  return roles.map(role => ({
    ...role,
    entries: [...new Set(role.toolIds)].flatMap(id => entries.has(id) ? [entries.get(id)!] : []),
  }));
}

export function getFeaturedShowcase(entries: readonly CatalogEntry[]) {
  return entries.map(entry => ({
    ...entry, description: entry.summary ?? entry.description,
  }));
}

const zh = {
  draft: '草稿预览',
  roleEmpty: '这个分区的工具正在准备中。',
  more: '查看更多',
  principlesTitle: '技术与工程',
  principlesSubtitle: 'Technology & Engineering',
  principlesIntro: 'Tool4Furry 基于 Astro、React 与 SCSS Modules 构建，面向 Furry 创作者开发实用的浏览器工具。我们从浏览器原生图像处理起步，逐步拓展至创作流程中的更多任务。',
  principlesDetail: '在技术实现上，我们也将按需探索 WebAssembly、WebGL、WebGPU 与 Three.js，以支持更复杂的图像计算、实时渲染和交互式创作。',
  principlesSource: '查看源代码',
};
const en: { [K in keyof typeof zh]: typeof zh[K] } = {
  draft: 'Draft preview',
  roleEmpty: 'Tools for this section are on the way.',
  more: 'View more',
  principlesTitle: 'Technology & Engineering',
  principlesSubtitle: '',
  principlesIntro: 'Tool4Furry is built with Astro, React, and SCSS Modules to develop practical browser-based tools for furry creators. Starting with native browser image processing, we aim to support more tasks across the creative workflow.',
  principlesDetail: "On the technical side, we'll explore WebAssembly, WebGL, WebGPU, and Three.js as needed to support more advanced image computation, real-time rendering, and interactive creation.",
  principlesSource: 'View source code',
};
export const homepageCopy = { zh, en, ...Object.fromEntries(Object.entries(localizedHomepage).map(([locale, home]) => [locale, home.copy])) };

type EditorialStory = { id: 'feedback' | 'collaboration'; title: string; body: string; link: { label: string; href: string } };
export const homepageStories = {
  ...Object.fromEntries(Object.entries(localizedHomepage).map(([locale, home]) => [locale, home.stories])),
  zh: [
    { id: 'feedback', title: '反馈与改进', body: '我们持续完善 Tool4Furry 的功能与使用体验。如果你在使用过程中遇到问题，或有功能建议和新的工具需求，欢迎提交反馈。', link: { label: '提交反馈', href: 'https://github.com/librecosta/tool4furry/issues' } },
    { id: 'collaboration', title: '交流与合作', body: '我们欢迎与创作者、开发者及社群组织交流。有关工具开发、技术协作或项目合作，可通过邮件与我们联系。', link: { label: '联系我们', href: 'mailto:contact@librecosta.com' } },
  ],
  en: [
    { id: 'feedback', title: 'Feedback & Improvements', body: "We continue to improve Tool4Furry's features and usability. If you encounter an issue, have a suggestion, or would like to request a new tool, we'd welcome your feedback.", link: { label: 'Submit feedback', href: 'https://github.com/librecosta/tool4furry/issues' } },
    { id: 'collaboration', title: 'Contact & Collaboration', body: 'We welcome discussions with creators, developers, and community organizations. For tool development, technical collaboration, or project proposals, please contact us by email.', link: { label: 'Contact us', href: 'mailto:contact@librecosta.com' } },
  ],
} satisfies Localized<readonly EditorialStory[]>;

type HomepagePillar = { id: 'experience' | 'safety' | 'privacy'; title: string; description: string; links: readonly { label: string; href: string }[] };
export const homepagePillars = {
  ...Object.fromEntries(Object.entries(localizedHomepage).map(([locale, home]) => [locale, home.pillars])),
  zh: [
    { id: 'experience', title: '体验优先', description: '我们关心你操作的每一步，从使用者的角度出发用心打磨每一款工具。让清晰易懂的界面、及时准确的反馈带给你更好的交互体验。', links: [{ label: '浏览工具箱', href: '/tools/' }, { label: '关于项目', href: '/about/' }] },
    { id: 'safety', title: '安全优先', description: '从用户管理、支付到服务的权限边界，我们严格遵守安全开发的业界标准，积极升级、维护我们的服务。', links: [{ label: '问题反馈', href: 'https://github.com/librecosta/tool4furry/issues' }, { label: '安全漏洞报告', href: 'mailto:contact@librecosta.com' }] },
    { id: 'privacy', title: '隐私优先', description: '我们坚持最小化必要的数据收集，优先让素材在浏览器本地处理并且核心代码开源。用户有权了解自己的数据如何被使用、保存与保护。', links: [{ label: '隐私说明', href: '/privacy/' }, { label: '使用条款', href: '/terms/' }] },
  ],
  en: [
    { id: 'experience', title: 'Experience First', description: "We care about every step of your experience, thoughtfully refining each tool from the user's perspective. Clear, intuitive interfaces and timely, accurate feedback help make every interaction better.", links: [{ label: 'Browse toolbox', href: '/tools/' }, { label: 'About the project', href: '/about/' }] },
    { id: 'safety', title: 'Security First', description: 'From account management and payments to service access boundaries, we strictly follow industry standards for secure development and proactively update and maintain our services.', links: [{ label: 'Report an issue', href: 'https://github.com/librecosta/tool4furry/issues' }, { label: 'Report a vulnerability', href: 'mailto:contact@librecosta.com' }] },
    { id: 'privacy', title: 'Privacy First', description: 'We are committed to minimizing the data we collect, prioritizing local processing of assets in the browser, and keeping our core code open source. Users have the right to know how their data is used, stored, and protected.', links: [{ label: 'Privacy', href: '/privacy/' }, { label: 'Terms', href: '/terms/' }] },
  ],
} satisfies Localized<readonly HomepagePillar[]>;
