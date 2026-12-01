# 地区、语言与静态路由契约

现行配置为 CN 中英文和 Global 十五语。地区决定站点、默认入口和工具可用性，语言决定文案、格式化及语言资源，两者分别解析。

## 注册信息

Locale Registry 的 ID 用于代码和字典。URL 前缀、页面语言标签、格式化区域和搜索标记分别显式记录。下表列出已注册的正式语言。

| Locale ID | 自名 · 缩写 | URL 前缀 | 默认 HTML lang | Intl | Open Graph | 字体档 | CN | Global |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `zh` | 简体中文 · 中 | `zh` | `zh-Hans` | `zh-CN` | `zh_CN` | SC | 已启用，默认 | 已启用 |
| `en` | English · EN | `en` | `en` | `en` | `en_US` | Latin | 已启用 | 已启用，默认 |
| `zh-Hant` | 繁體中文 · 繁 | `zh-hant` | `zh-Hant` | `zh-Hant` | `zh_TW` | TC | — | 已启用 |
| `ja` | 日本語 · JA | `ja` | `ja` | `ja-JP` | `ja_JP` | JP | — | 已启用 |
| `ko` | 한국어 · KO | `ko` | `ko` | `ko-KR` | `ko_KR` | KR | — | 已启用 |
| `es` | Español · ES | `es` | `es` | `es` | `es_ES` | Latin | — | 已启用 |
| `pt-BR` | Português · PT | `pt` | `pt-BR` | `pt-BR` | `pt_BR` | Latin | — | 已启用 |
| `de` | Deutsch · DE | `de` | `de` | `de` | `de_DE` | Latin | — | 已启用 |
| `fr` | Français · FR | `fr` | `fr` | `fr` | `fr_FR` | Latin | — | 已启用 |
| `ru` | Русский · RU | `ru` | `ru` | `ru-RU` | `ru_RU` | Cyrillic | — | 已启用 |
| `it` | Italiano · IT | `it` | `it` | `it-IT` | `it_IT` | Latin | — | 已启用 |
| `nl` | Nederlands · NL | `nl` | `nl` | `nl-NL` | `nl_NL` | Latin | — | 已启用 |
| `pl` | Polski · PL | `pl` | `pl` | `pl-PL` | `pl_PL` | Latin | — | 已启用 |
| `tr` | Türkçe · TR | `tr` | `tr` | `tr-TR` | `tr_TR` | Latin | — | 已启用 |
| `id` | Bahasa Indonesia · ID | `id` | `id` | `id-ID` | `id_ID` | Latin | — | 已启用 |

十五种语言的方向均为 `ltr`。地区映射将 CN 简体中文的 HTML `lang` 保留为 `zh-CN`。OG 值采用 `language_TERRITORY` 协议格式，表中 `en_US`、`es_ES`、`zh_TW` 等独立表示社交元数据所需的兼容映射。 [搜索标签](international-seo.md#语言与地区标签) · [Open Graph protocol](https://ogp.me/)

葡萄牙语选择巴西葡语。`pt-BR` 是唯一字典 ID、内容语言标签及格式化输入，`/pt/` 是唯一正式前缀，`pt_BR` 只用于 OG。`/pt-br/`、`pt` 字典 ID 与额外的 `pt` hreflang 都不进入本期契约。菜单可显示简洁的 Português，本地化说明使用完整巴西葡语名称。BCP 47 允许以地区子标签表达特定语言用法，URL 前缀由站点独立定义。 [RFC 5646](https://www.rfc-editor.org/info/rfc5646/)

## 地区及资格

| Region ID | HTTPS Origin | 默认语言 | 目标语言 | 当前正式构建语言 |
| --- | --- | --- | --- | --- |
| `cn` | `https://tool4furry.cn` | `zh` | `zh`、`en` | `zh`、`en` |
| `global` | `https://tool4furry.com` | `en` | 注册表中全部十五种语言 | 注册表中全部十五种语言 |

Locale/Region 配置的主要字段如下。

```ts
type RegionId = 'cn' | 'global';
type FontProfile = 'latin' | 'sc' | 'tc' | 'jp' | 'kr' | 'cyrillic';

interface LocaleSpec {
  nativeName: string;
  abbreviation: string;
  prefix: string;
  htmlLang: string;
  hreflang: string;
  intlLocale: string;
  ogLocale: string;
  direction: 'ltr' | 'rtl';
  fontProfile: FontProfile;
}

interface RegionSpec {
  origin: string;
  defaultLocale: LocaleId;
  targetLocales: readonly LocaleId[];
  publishedLocales: readonly LocaleId[];
  localeOverrides?: Partial<Record<LocaleId, {
    htmlLang?: string;
    hreflang?: string;
  }>>;
}
```

`LocaleId` 由常量 Registry 推导。Locale 的 `hreflang` 默认等于对应 Global 的搜索标记，CN 地区投影覆盖为 `zh-CN` 和 `en-CN`。构建验证地区 origin 为唯一 HTTPS origin，排除附带路径、查询、片段、用户信息或非正式端口的值。校验 ID、前缀、规范标签、保留路径冲突及唯一性。`publishedLocales ⊆ targetLocales`，每组去重，正式构建默认语言必在发布集合。

`publishedLocales` 决定源码语言资格，部署证据记录联网可用性。`targetLocales` 减去 `publishedLocales` 得到开发候选集合。正式语言提供实质本地化的核心静态内容和可用工作区，允许可追踪的界面英文回退。翻译改动沿用正常工程检查。 [现行发布契约](../../../contracts/publication.md) · [后续阶段与验收](implementation-plan.md)

## 路由与共享可用页面

| 地区与语言 | 首页 | 目录 | 工具详情 |
| --- | --- | --- | --- |
| CN 简体中文 | `/` | `/tools/` | `/tools/{slug}/` |
| CN 英文 | `/en/` | `/en/tools/` | `/en/tools/{slug}/` |
| Global 英文 | `/` | `/tools/` | `/tools/{slug}/` |
| Global 简体中文 | `/zh/` | `/zh/tools/` | `/zh/tools/{slug}/` |
| Global 其余正式语言 | `/{prefix}/` | `/{prefix}/tools/` | `/{prefix}/tools/{slug}/` |

- `about`、`privacy`、`terms` 跟随相同规则。索引文件、`404.html`、品牌静态文件、许可证及 `.well-known` 继续按各自契约生成。规范 URL 使用稳定路径与尾斜杠。默认语言始终省略前缀。CN 不产生 `/zh/`，Global 不产生 `/en/`。大小写不符、未登记、地区不支持或未启用的语言前缀均不生成静态文件，不能当成默认语言路由。
- 当未来托管支持按前缀分配错误页时，构建本地区已发布语言的静态错误文案，并由托管层对已知正式前缀的失效路由返回对应文案和 HTTP 404。未知或未正式启用的前缀使用本区默认语言的 404，托管不支持按前缀映射时也使用默认 404。错误模板带 noindex，排除于页面替代图和发布计数。验收区分本地静态文件和托管的实际 HTTP 状态。
- 静态页面使用稳定逻辑 ID `home`、`catalog`、`about`、`privacy`、`terms`、`tool:{registryId}`。工具详情路径从 Registry 的英文 `slug` 构造。语言、地区导航和 SEO 共用页面身份及可用性投影，导航回退独立处理。
- 生产静态页为当前地区已发布语言与公开页面的交集投影。公开页面由本区 Registry `Published` 工具及已登记站点页构成。正式语言须有本地区页面的有效静态内容。工具资格由 Registry 的 `status + regions` 决定。
- DEV 保留当前地区 Draft 工具及明确启用的候选语言。候选及 Draft 带 `noindex, nofollow`，排除于生产构建、正式菜单、Sitemap、`llms.txt` 和正式资源图。原有 Draft 的 DEV 语言验收入口继续可用，候选以显式 DEV 入口供验收。地区切换以目标区可用路径为准，默认语言或目录回退属于用户导航。 [语言菜单](language-menu-contract.md)
- 当前 29 款工具均在两地区发布。CN 生成 58 个工具详情页和 68 条发现 URL，Global 生成 435 个工具详情页和 510 条发现 URL。五类站点页与工具详情共同计入发现 URL。守卫按实际 Registry 及地区语言计算。

## 候选预览及验证

当地区已有未发布的目标语言时，DEV 可访问对应前缀的真实页面。用 `SITE_LOCALE_PREVIEW=<Locale>` 或 `SITE_LOCALE_PREVIEW=all` 进行隔离构建，输出到 `.local/i18n-preview/<Locale|all>`。候选页面保持 `noindex, nofollow`。可运行 `node scripts/verify-locale-preview.mjs <Locale|all>` 检查候选路径、元数据、字体及发现隔离。I18N-F 后，两地区已注册的目标语言均为正式语言。

地区与生产构建验证覆盖默认前缀、已发布和候选语言、未知前缀、单区工具与 Draft。候选构建和换站验收的历史结果见 [I18N-C](../../evidence/i18n-c/README.md)、[I18N-D](../../evidence/i18n-d/README.md) 和 [I18N-E](../../evidence/i18n-e/README.md)。
