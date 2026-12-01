# 国际 SEO 与跨域交付契约

本契约由 I18N-A 建立。当前 CN 有中英文，Global 有十五语，两地区尚未部署。生产部署需要明确授权，跨域关系依据实际可访问性。2026-11-30 的 I18N-A 审计对两个正式 Origin 的 HTTPS HEAD 探测均止于 DNS 解析阶段。

## 源码审计

| 位置 | 基线行为与迁移点 |
| --- | --- |
| `src/layouts/SiteLayout.astro` | 自指 canonical 从当前路径和地区 origin 计算。两个 hreflang 之一通过 `languageLink()` 为同站导航找目标，导航目录回退因而可能成为 SEO 链接。`og:locale` 固定中英，noindex 路由排除 canonical 和语言链接。 |
| `src/site/discovery.ts` 与 `src/pages/sitemap-*.xml.ts` | `publicPages()` 独立从全部 Locale 乘当前地区 Published 工具与五类静态页面构造同站 alternates。当前两区各有 66 个 `loc`。测试维持 HTML 和 XML 的一致性，两者各自计算链接。 |
| `src/site/tool-content.ts` | 每地区枚举全部 Locale 检查 Published 内容，`title`、`description`、`h1`、`intro` 缺失报错。指南、限制、FAQ 通过 Astro 静态渲染。 |
| `robots.txt`、`llms.txt`、`security.txt` | robots 指向本区索引，`llms.txt` 也从 `publicPages()` 取本区站点页及正式工具。`security.txt` 的 `Preferred-Languages: zh, en` 声明安全报告可处理语言，和网页本地化分别审阅。 |
| `tests/language.test.ts`、`tests/discovery.test.mjs`、`scripts/verify-build.mjs` | 断言双语路径、Draft/地域隔离、正式页 canonical、固定的 `zh-CN`/`en`、同站互惠、Sitemap/`llms.txt` 及元数据。改为依据共同清单比较集合，同时继续检查私有资源归属。 |

参考官网固定提交 `1ed8ff06f207` 中，`seo.ts` 把 `zh` 的 canonical 归给 CN，其余语言归给 intl。所有 alternates 指向各语言的 canonical owner，`x-default` 给英文 owner。Sitemap 只列本区拥有 canonical 的 `loc`，其中未写 alternate 关系。Tool4Furry 可以复用逻辑页面 ID、显式映射和有效性校验的做法。Tool4Furry 的两个地区站各自承载地区入口、工具资格和资源交付，因此采用下述规范 URL 策略。 [LibreCosta 参考实现](https://github.com/librecosta/website/blob/1ed8ff06f207/src/site/seo.ts) · [Tool4Furry Layout](../../../src/layouts/SiteLayout.astro) · [Tool4Furry 发现实现](../../../src/site/discovery.ts)

## Canonical 选型

**各地区内真实且可索引的对应页面保持自指 canonical，跨域以地区和语言 alternate 关联。** `tool4furry.com` 为全球主站，默认英文。`tool4furry.cn` 面向中国大陆，默认简体中文。两个入口均保留独立 URL 所有权。同一规范 URL 用于内部链接、canonical、`og:url` 与 Sitemap `loc`。alternate 只使用规范路径、尾斜杠和正式 HTTPS origin，不带追踪查询或片段。用户在两个站均可从显式链接访问对应版本，URL 保持与 IP 或浏览器语言无关。

Google 允许跨域替代链接，要求完整 URL、自引用及互惠。对同语言内容相近或重复的一组网址，Google 建议选择首选并结合 canonical/hreflang。本项目采用自指作为双地区产品的初始策略，`zh-CN`/`zh-Hans`、`en-CN`/`en` 内容相近时，搜索引擎仍可能聚类或另选 canonical。hreflang 帮助搜索引擎匹配地区语言版本，关系正确性与实际匹配表现是验收依据，排名提升和独立收录均不作为该标注的预期结果。上线后分域检查真实 URL、Google 选定 canonical 和语言版本曝光。如果持续出现错误版本，先查 HTTP 终态、索引资格、内部链接、页面内容和集群互惠。确属重复的页面再以单独决策评估首选 canonical，同一语言内成组处理并同步所有声明。 [管理多地区和多语言网站](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) · [可本地化版本规范](https://developers.google.com/search/docs/specialty/international/localized-versions) · [Canonical 规范](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [诊断 Google 所选 canonical](https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting)

## 语言与地区标签

以下以 `/tools/{slug}/` 举例。首页、目录、关于、法务根据稳定页面身份匹配。搜索标签属于实际站点与语言组合，独立配置 HTML `lang`、Intl 和 OG。

| 地区与语言 | hreflang | 对应工具路径 |
| --- | --- | --- |
| CN 简体中文 | `zh-CN` | `https://tool4furry.cn/tools/{slug}/` |
| CN 英文 | `en-CN` | `https://tool4furry.cn/en/tools/{slug}/` |
| Global 简体中文 | `zh-Hans` | `https://tool4furry.com/zh/tools/{slug}/` |
| Global 英文 | `en` | `https://tool4furry.com/tools/{slug}/` |
| Global 繁體中文 | `zh-Hant` | `https://tool4furry.com/zh-hant/tools/{slug}/` |
| Global 日本語 | `ja` | `https://tool4furry.com/ja/tools/{slug}/` |
| Global 한국어 | `ko` | `https://tool4furry.com/ko/tools/{slug}/` |
| Global Español | `es` | `https://tool4furry.com/es/tools/{slug}/` |
| Global 巴西葡语 | `pt-BR` | `https://tool4furry.com/pt/tools/{slug}/` |
| Global Deutsch | `de` | `https://tool4furry.com/de/tools/{slug}/` |
| Global Français | `fr` | `https://tool4furry.com/fr/tools/{slug}/` |
| Global Русский | `ru` | `https://tool4furry.com/ru/tools/{slug}/` |
| Global Italiano | `it` | `https://tool4furry.com/it/tools/{slug}/` |
| Global Nederlands | `nl` | `https://tool4furry.com/nl/tools/{slug}/` |
| Global Polski | `pl` | `https://tool4furry.com/pl/tools/{slug}/` |
| Global Türkçe | `tr` | `https://tool4furry.com/tr/tools/{slug}/` |
| Global Bahasa Indonesia | `id` | `https://tool4furry.com/id/tools/{slug}/` |
| 未匹配标签 | `x-default` | 同一集群中的 Global 英文页 |

`x-default` 只在集群内存在 Global 英文同页时发出。Global-only 工具使用 Global 的语言集群与默认英文，CN-only 工具使用 CN 的自指及互链。只有一个合格语言时可以只列自指。404、DEV 候选、未正式语言、Draft 及用途不同的内容排除。地区法务页按用途和对应关系审阅，相同用途才聚入跨地区集群，各自保留独立索引资格。

Google 根据实际页面内容判断语言。Title、Description、H1、Intro、使用步骤、功能与限制、FAQ、目录名称和短文案须实质本地化，显式英文术语可保留。缺关键译文时维持候选资格。标题、说明和索引资格来自构建期静态内容。OG/Twitter 使用同一变体的标题、说明和图片无障碍文字，OG alternates 从实际集群映射及去重，排除 `x-default`。 [Google 页面语言识别及替代规范](https://developers.google.com/search/docs/specialty/international/localized-versions)

## 唯一计算器与产物投影

在构建侧从 Region/Locale Registry、正式页面定义和工具 Registry 派生 `PageVariant`。同一 `PageKey` 聚合合格变体。路由资格与跨域激活使用不同输入。

```ts
type PageKey = 'home' | 'catalog' | 'about' | 'privacy' | 'terms' | `tool:${string}`;

interface PageVariant {
  key: PageKey;
  region: RegionId;
  locale: LocaleId;
  url: string;
  label: string;
}

// calculatePageAlternates(variant, variants, activeSnapshot) 输出规范 URL 与全组标签。
// activeSnapshot 说明跨域关系获准激活的公开产物版本。
```

1. 正式路由、目录和发现文件使用同一 PageVariant 清单。本区资格由正式语言、站点页规则及工具 Registry 确定。每个成员的 canonical 是自己的规范 URL。同一 PageKey 的同一激活集群成员得到完全相同且稳定排序的 `(hreflang, URL)` 集合，含自身和允许的 `x-default`。
2. HTML `<head>` 与 Sitemap `xhtml:link` 调用同一投影，断言标签唯一、绝对 HTTPS、真实可访问、相同 PageKey、与目标 canonical 一致。`en` 与 `x-default` 可共用同一英文 URL。每区 Sitemap index 及 `loc` 仅列本区真实规范页，跨域关系出现在 `xhtml:link`。`robots.txt` 维持本区声明。`llms.txt` 只列本区真实正式页，并按已发布语言及本地化名称分组。 [Google Sitemap 规范](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
3. 目录回退、`/404.html`、未知前缀、query、hash 和用户数据均没有 SEO 替代资格。地区切换从同一页面身份及可用性计算，未提供相同语言或页面时可回退至默认语言或目录。 [统一菜单](language-menu-contract.md)

## 跨域激活、分步发布与回退

构建仅消耗版本化快照。两区用同一契约版本、同一部署快照和固定源码版本独立构建，CI 不根据公网请求结果改变本次产物。候选验收可离线生成完整集群。上线证据按区记录产物版本、页面集群、实测 URL 列表与核验时间。`activeSnapshot` 根据实际核验的已部署路由清单维护，只控制跨域关系激活。

| 情况 | 输出策略与验收 |
| --- | --- |
| 两区未公开、仅一边已上线，或对侧尚未验收 | 只产出可验证的本区关系，已验收页面按本区可用语言互惠。Global 本区集群可使用对应英文页作为 `x-default`。 |
| 首次上线两个域 | 先交付真实页面和本区关系。从公网确认 TLS、终态 200、页面身份、HTML 语言、自指 canonical、可抓取性、索引资格及本区 Sitemap 路径。通过后用同一份快照重建两区，协调更新并再次检查 HTML/XML 互惠。 |
| 给已有跨域集群新增语言或页 | 先交付新真实路由，保留既有已激活集合。新页可以先仅自指，或仅与同批确认的新页互惠。新 URL 经公网复核后，两区从同一扩充快照更新。顺序上线时保证所有目标均可访问，更新完成立即确认返回链接。发布窗口内暂缺返回链接的关系暂不计为通过。 |
| 撤回语言、工具或域 | 先向两区交付移除关系的完整新快照，互验后再退役路由。回滚应使用上一份确实可访问的集群快照，仍被引用的路由保留到两区更新完成。 |

上线后单独验证各区托管端重定向、缓存、robots、HTTP 状态和索引行为。构建证据只覆盖静态输出与资源隔离。 [Google 双向替代关系说明](https://developers.google.com/search/docs/specialty/international/localized-versions) · [Google 关于分步迁移时 hreflang 的说明](https://developers.google.com/search/help/office-hours/2024/july#how-does-google-handle-incremental-cms-migration-and-hreflang)

## 验收门

- I18N-B 先用 2×2 语言和两区产物复核现有 URL、canonical、导航及发现文件，增加单区、模拟跨区的共同计算器测试。A 阶段只提交审计文档。
- I18N-E 验证候选语言排除、单区工具、Draft、域未部署、缺对应 Global 英文、法务用途不匹配、默认前缀重复及未知语言。比较 HTML、XML 和真实目标文件，并保留现有工具与 DEV 资源隔离守卫。
- RC 获得部署授权后验证两个域实际页面与 Sitemap，按快照激活跨域关系，从两域重新抓取验证 canonical、双向关系、URL 状态及机器人规则。Search Console 检查、提交和索引排查属于独立操作。
