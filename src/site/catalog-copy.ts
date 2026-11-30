import type { Locale } from '../i18n/locale';
import { auditMessages, projectMessages, type TranslationOverrides } from '../i18n/projection';
import { createTranslator } from '../i18n/translator';

const catalogCopy = {
  zh: {
    all: '全部工具', roles: '创作身份', categories: '功能分类', filters: '分类与筛选', close: '关闭筛选',
    search: '搜索工具', placeholder: '搜索名称、功能或格式', clearSearch: '清空搜索', searchAll: '搜索全部工具', clear: '清除全部',
    selected: '当前筛选', results: '工具结果', noCategories: '分类随可用工具开放。', draft: '未发布 · DEV',
    drafts: '当前仅有未发布工具，仅供本地开发预览。', noMatch: '没有匹配的工具', noMatchDetail: '试试其他关键词，或清除筛选条件。',
    noJS: '搜索与筛选需要 JavaScript。下方显示本地区全部可用工具，可直接打开。',
    pagination: '结果分页', previous: '上一页', next: '下一页', jump: '跳转页码', go: '跳转',
    jumpContext: '当前第 {page} 页 / 共 {total} 页', jumpEarlier: '跳转到前段页码', jumpLater: '跳转到后段页码', cancel: '取消', closeJump: '关闭跳页窗口', collapseSidebar: '收起分类侧栏', expandSidebar: '展开分类侧栏',
    page: '第 {page} 页', count: { select: 'count', forms: { other: '{count} 个工具' } }, range: '{start}–{end} / {total} 个工具', jumpError: '请输入 1–{total} 的整数页码。',
    fixtureBadge: '目录样本 · 不可打开', fixtureNote: 'DEV 目录验收：包含 {count} 个非交互样本，不是真实工具。',
    remove: '移除 {name}', keyword: '关键词：{name}',
  },
  en: {
    all: 'All tools', roles: 'Creative roles', categories: 'Categories', filters: 'Categories & filters', close: 'Close filters',
    search: 'Search tools', placeholder: 'Search names, features or formats', clearSearch: 'Clear search', searchAll: 'Search all tools', clear: 'Clear all',
    selected: 'Active filters', results: 'Tool results', noCategories: 'Categories appear as tools become available.', draft: 'Unpublished · DEV',
    drafts: 'Only unpublished tools are available, for local development preview.', noMatch: 'No matching tools', noMatchDetail: 'Try another keyword or clear your filters.',
    noJS: 'Search and filters require JavaScript. All available tools for this region are shown below and can be opened directly.',
    pagination: 'Result pages', previous: 'Previous', next: 'Next', jump: 'Go to page', go: 'Go',
    jumpContext: 'Page {page} of {total}', jumpEarlier: 'Jump to earlier pages', jumpLater: 'Jump to later pages', cancel: 'Cancel', closeJump: 'Close page dialog', collapseSidebar: 'Collapse category sidebar', expandSidebar: 'Expand category sidebar',
    page: 'Page {page}', count: { select: 'count', forms: { one: '1 tool', other: '{count} tools' } }, range: '{start}–{end} of {total} tools', jumpError: 'Enter a whole page number from 1 to {total}.',
    fixtureBadge: 'Catalog sample · Not a tool', fixtureNote: 'DEV catalog QA: includes {count} noninteractive samples, not real tools.',
    remove: 'Remove {name}', keyword: 'Keyword: {name}',
  },
} as const;

const interactiveKeys = [
  'clear', 'collapseSidebar', 'count', 'expandSidebar', 'jumpContext', 'jumpEarlier',
  'jumpError', 'jumpLater', 'keyword', 'next', 'page', 'previous', 'range', 'remove',
] as const satisfies readonly (keyof typeof catalogCopy.en)[];
export type CatalogInteractiveSource = Pick<typeof catalogCopy.en, (typeof interactiveKeys)[number]>;
const overrides: Partial<Record<Locale, TranslationOverrides>> = { zh: catalogCopy.zh };

export function auditCatalogMessages(locale: Locale) {
  return auditMessages(catalogCopy.en, overrides[locale], locale);
}

export function getCatalogMessages(locale: Locale) {
  const { projection } = projectMessages(catalogCopy.en, overrides[locale], locale);
  return {
    t: createTranslator<typeof catalogCopy.en>(locale, projection),
    interactive: Object.fromEntries(interactiveKeys.map(key => [key, projection[key]])),
  };
}
