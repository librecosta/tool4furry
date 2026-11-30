import type { Locale } from './locale';
import { auditMessages, projectMessages, type TranslationOverrides } from './projection';
import { createTranslator } from './translator';

const zh = {
  socialImageAlt: "Tool4Furry 双兽首图形标与字标，深灰色背景",
  scrollToTop: "返回顶部，当前滚动进度",
  footerCompany: "成都远岸开物科技有限公司",
  footerX: "LibreCosta 的 X 账号（新标签页）",
  footerCompliance: "备案与许可信息",
  footerIcpPreview: "ICP备案展示位置 · 开发预览",
  footerPolicePreview: "公安备案展示位置 · 开发预览",
  toolFeatures: "功能概览",
  communityHeading: "社群与发现",
  pillarsAbout: "关于 Tool4Furry",
  notifications: '通知',
  dismissToast: '关闭通知',
  toastSuccess: '成功',
  toastInfo: '提示',
  toastWarning: '注意',
  toastError: '错误',
  internationalSite: '国际站',
  chinaSite: '中国站',
  home: '首页',
  source: '源代码',
  github: 'Tool4Furry GitHub 仓库（新标签页）',
  skip: '跳到主要内容',
  homeTitle: 'Tool4Furry — Furry 创作者的浏览器工具箱',
  homeDescription:
    'Tool4Furry 是面向 Furry 创作者的浏览器工具箱，围绕图片处理、素材转换、创作辅助与日常效率，持续打磨轻巧实用的工具。',
  headerNav: '主要导航',
  switchLanguage: '切换语言',
  currentLanguage: '切换语言（当前为{language}）',
  switchSite: '切换站点',
  siteLanguageFallback: '将以{language}打开。',
  sitePageFallback: '将打开工具目录。',
  appearanceControl: '切换亮暗外观',
  switchLight: '切换为亮色外观',
  switchDark: '切换为深色外观',
  accountReserved: '账户位置预留，暂未开放',
  navigationOptions: '语言与外观',
  footerNav: '相关链接',
  footerTools: '工具',
  footerProject: '项目',
  footerSupport: '支持',
  footerLegal: '法务与许可',
  feedback: '问题反馈',
  reportVulnerability: '安全漏洞报告',
  about: '关于',
  privacy: '隐私说明',
  terms: '使用条款',
  eyebrow: '为 Furry 创作者而造',
  heroLead: '灵感尽情发挥。',
  heroAccent: '繁琐留给工具。',
  homeHeroLead: '那些梦幻中的世界，',
  homeHeroClose: '等你创造。',
  homeHeroIntroLead: '从一个角色的诞生，到一件作品的完成。',
  homeHeroIntroDetail: '我们打磨工具，也珍惜创作中的每一份热爱。',
  heroStatus: '正在打造首批工具',
  explore: '探索工具箱',
  intro:
    '为 Furry 创作者打造的轻巧工具箱。让素材处理与日常创作更简单，把时间留给真正喜欢的事情。',
  tools: '工具箱',
  featuredTools: '精选工具',
  featuredToolsShort: '精选工具',
  toolboxFeatured: '总精选',
  toolboxFilters: '工具精选分类',
  toolboxEmpty: '暂无可用工具。',
  browseAll: '浏览全部工具',
  catalogTitle: '工具箱 — Tool4Furry',
  catalogDescription:
    '浏览 Tool4Furry 的创作工具，按功能分类或创作身份查找适合自己的浏览器工具，探索图片处理、素材转换与更多创作能力。',
  catalogIntro: '从你想完成的事情出发，找到合适的浏览器工具。',
  discover: '适合谁，在哪里用',
  categories: '按任务浏览',
  relatedTools: '相关工具',
  toolSteps: '使用步骤',
  toolLimitations: '支持范围与限制',
  toolFaq: '常见问题',
  empty: '工具正在准备中',
  emptyDetail:
    '首批工具仍在打磨中。从创作中的小事出发，让每一次灵感都有更多发挥的空间。',
  development: '在 GitHub 查看进展',
  notFound: '这里还没有页面',
  notFoundDetail: '这个地址不存在，或内容尚未发布。',
  back: '返回首页',
  loading: '正在加载工作区…',
  unavailable: '工作区暂时不可用，请稍后重试。',
};
const en = {
  socialImageAlt: "Tool4Furry dual-animal symbol and wordmark on a dark graphite background",
  scrollToTop: "Back to top, current scroll progress",
  footerCompany: "Chengdu Yuanan Kaiwu Technology Co., Ltd.",
  footerX: "LibreCosta on X (new tab)",
  footerCompliance: "Registrations and licenses",
  footerIcpPreview: "ICP registration location · Development preview",
  footerPolicePreview: "Public security registration location · Development preview",
  toolFeatures: "Features",
  communityHeading: "Community and Discovery",
  pillarsAbout: "About Tool4Furry",
  notifications: 'Notifications',
  dismissToast: 'Dismiss notification',
  toastSuccess: 'Success',
  toastInfo: 'Info',
  toastWarning: 'Warning',
  toastError: 'Error',
  internationalSite: 'International site',
  chinaSite: 'China site',
  home: 'Home',
  source: 'Source code',
  github: 'Tool4Furry GitHub repository (new tab)',
  skip: 'Skip to content',
  homeTitle: 'Tool4Furry — Browser Tools for Furry Creators',
  homeDescription:
    'Tool4Furry is a browser-based toolbox for furry creators, with thoughtful tools for image processing, asset conversion, creative work and everyday productivity.',
  headerNav: 'Main navigation',
  switchLanguage: 'Switch language',
  currentLanguage: 'Switch language (current language is {language})',
  switchSite: 'Switch site',
  siteLanguageFallback: 'Opens in {language}.',
  sitePageFallback: 'Opens the tool catalog.',
  appearanceControl: 'Toggle light/dark appearance',
  switchLight: 'Switch to light appearance',
  switchDark: 'Switch to dark appearance',
  accountReserved: 'Account reserved, not available yet',
  navigationOptions: 'Language and appearance',
  footerNav: 'Related links',
  footerTools: 'Tools',
  footerProject: 'Project',
  footerSupport: 'Support',
  footerLegal: 'Legal and license',
  feedback: 'Report an issue',
  reportVulnerability: 'Report a vulnerability',
  about: 'About',
  privacy: 'Privacy',
  terms: 'Terms',
  eyebrow: 'FOR FURRY CREATORS',
  heroLead: 'More room for imagination.',
  heroAccent: 'Less time on the tedious bits.',
  homeHeroLead: "Worlds you've dreamed of.",
  homeHeroClose: 'Yours to bring to life.',
  homeHeroIntroLead: "From a character's first spark to the finishing touch on a creation.",
  homeHeroIntroDetail: 'We craft tools with care, knowing how much heart goes into everything you make.',
  heroStatus: 'Building our first tools',
  explore: 'Explore tools',
  intro:
    'Thoughtful browser tools for furry creators, made to simplify everyday creative tasks.',
  tools: 'Toolbox',
  featuredTools: 'Featured Tools',
  featuredToolsShort: 'Featured',
  toolboxFeatured: 'All picks',
  toolboxFilters: 'Tool selections',
  toolboxEmpty: 'No tools available yet.',
  browseAll: 'Browse all tools',
  catalogTitle: 'Toolbox — Tool4Furry',
  catalogDescription:
    "Explore Tool4Furry's browser-based creative tools. Browse by function or creator role to find tools for image processing, asset conversion and more.",
  catalogIntro:
    'Start with what you want to do. Find a browser tool that fits.',
  discover: 'Who it is for, where it fits',
  categories: 'Browse by task',
  relatedTools: 'Related tools',
  toolSteps: 'How to use',
  toolLimitations: 'Support and limitations',
  toolFaq: 'Frequently asked questions',
  empty: 'Tools are on the way',
  emptyDetail:
    'Our first tools are still taking shape. Starting with the little things in your creative day, so your ideas have more room to grow.',
  development: 'Follow progress on GitHub',
  notFound: 'Nothing here yet',
  notFoundDetail:
    'This address does not exist, or the content has not been published.',
  back: 'Back to home',
  loading: 'Loading workspace…',
  unavailable: 'The workspace is unavailable. Please try again.',
 } as const;

const languageTemplateKeys = ['currentLanguage', 'siteLanguageFallback'] as const;
export type Messages = { [K in Exclude<keyof typeof en, typeof languageTemplateKeys[number]>]: string };
const toolChromeKeys = [
  'home', 'headerNav', 'navigationOptions', 'appearanceControl', 'switchLight', 'switchDark',
  'github', 'accountReserved', 'loading', 'unavailable', 'notifications', 'dismissToast',
  'toastSuccess', 'toastInfo', 'toastWarning', 'toastError',
] as const satisfies readonly (keyof Messages)[];
export type ToolChromeMessages = Pick<Messages, (typeof toolChromeKeys)[number]>;
const translations: Partial<Record<Locale, TranslationOverrides>> = { zh };
const projected = new Map<Locale, Messages>();

export function auditSiteMessages(locale: Locale) {
  return auditMessages(en, translations[locale], locale);
}

export function getSiteTranslator(locale: Locale) {
  const { projection } = projectMessages(en, translations[locale], locale);
  return createTranslator<typeof en>(locale, projection);
}

export function getSiteMessages(locale: Locale): Messages {
  let result = projected.get(locale);
  if (!result) {
    const t = getSiteTranslator(locale);
    const keys = Object.keys(en).filter(key => !languageTemplateKeys.some(template => template === key)) as (keyof Messages)[];
    result = Object.fromEntries(keys.map(key => [key, t(key)])) as Messages;
    projected.set(locale, result);
  }
  return result;
}

export function getToolChromeMessages(locale: Locale): ToolChromeMessages {
  const messages = getSiteMessages(locale);
  return Object.fromEntries(toolChromeKeys.map(key => [key, messages[key]])) as ToolChromeMessages;
}
