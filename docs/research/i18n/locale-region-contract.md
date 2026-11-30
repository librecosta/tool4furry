# 地区、语言与静态路由契约

I18N-A 冻结后续实现依据。源码基线 `c56fca786af7` 上，两区均生成中英文，七个 Global 目标语言尚未启用。地区决定站点、默认入口和工具可用性，语言决定文案、格式化及语言资源，两者分别解析。

## 注册信息

Locale Registry 的 ID 用于代码和字典。URL 前缀、页面语言标签、格式化区域和搜索标记分别显式记录。下表为计划契约，当前两区的输出须在 B 阶段先完成兼容验收。

| Locale ID | 自名 · 缩写 | URL 前缀 | 默认 HTML lang | Intl | Open Graph | 字体档 | CN | Global |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `zh` | 简体中文 · 中 | `zh` | `zh-Hans` | `zh-CN` | `zh_CN` | SC | 已启用，默认 | 已启用 |
| `en` | English · EN | `en` | `en` | `en` | `en_US` | Latin | 已启用 | 已启用，默认 |
| `zh-Hant` | 繁體中文 · 繁 | `zh-hant` | `zh-Hant` | `zh-Hant` | `zh_TW` | TC | — | 目标 |
| `ja` | 日本語 · JA | `ja` | `ja` | `ja-JP` | `ja_JP` | JP | — | 目标 |
| `ko` | 한국어 · KO | `ko` | `ko` | `ko-KR` | `ko_KR` | KR | — | 目标 |
| `es` | Español · ES | `es` | `es` | `es` | `es_ES` | Latin | — | 目标 |
| `pt-BR` | Português · PT | `pt` | `pt-BR` | `pt-BR` | `pt_BR` | Latin | — | 目标 |
| `de` | Deutsch · DE | `de` | `de` | `de` | `de_DE` | Latin | — | 目标 |
| `fr` | Français · FR | `fr` | `fr` | `fr` | `fr_FR` | Latin | — | 目标 |

九种语言方向均为 `ltr`。地区映射将 CN 简体中文的 HTML `lang` 保留为 `zh-CN`。OG 值采用 `language_TERRITORY` 协议格式，表中 `en_US`、`es_ES`、`zh_TW` 等独立表示社交元数据所需的兼容映射。 [搜索标签](international-seo.md#语言与地区标签) · [Open Graph protocol](https://ogp.me/)

葡萄牙语选择巴西葡语。`pt-BR` 是唯一字典 ID、内容语言标签及格式化输入，`/pt/` 是唯一正式前缀，`pt_BR` 只用于 OG。`/pt-br/`、`pt` 字典 ID 与额外的 `pt` hreflang 都不进入本期契约。菜单可显示简洁的 Português，翻译与审阅记录使用完整巴西葡语名称。未来新增葡萄牙葡语时另定本地化及前缀，保留已有 `/pt/` 链接。BCP 47 允许以地区子标签表达特定语言用法，URL 前缀由站点独立定义。 [RFC 5646](https://www.rfc-editor.org/info/rfc5646/)

## 地区及资格

| Region ID | HTTPS Origin | 默认语言 | 目标语言 | 当前正式构建语言 |
| --- | --- | --- | --- | --- |
| `cn` | `https://tool4furry.cn` | `zh` | `zh`、`en` | `zh`、`en` |
| `global` | `https://tool4furry.com` | `en` | `en`、`zh`、`zh-Hant`、`ja`、`ko`、`es`、`pt-BR`、`de`、`fr` | `en`、`zh` |

Locale/Region 模型如下，文件组织由 B 阶段结合现有分层确定。

```ts
type RegionId = 'cn' | 'global';
type FontProfile = 'latin' | 'sc' | 'tc' | 'jp' | 'kr';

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
  reviewedLocales: readonly LocaleId[];
  publishedLocales: readonly LocaleId[];
  localeOverrides?: Partial<Record<LocaleId, {
    htmlLang?: string;
    hreflang?: string;
  }>>;
}
```

`LocaleId` 由常量 Registry 推导。Locale 的 `hreflang` 默认等于对应 Global 的搜索标记，CN 地区投影覆盖为 `zh-CN` 和 `en-CN`。构建验证地区 origin 为唯一 HTTPS origin，排除附带路径、查询、片段、用户信息或非正式端口的值。校验 ID、前缀、规范标签、保留路径冲突及唯一性。`publishedLocales ⊆ reviewedLocales ⊆ targetLocales`，每组去重，正式构建默认语言必在发布集合。审阅记录关联内容版本，关键内容变化后重新验收。

目标可缺资源。翻译中与候选只在明确启用的 DEV 验收范围内使用。已审阅语言在维护者批准后进入发布集合。正式语言须有完整核心静态内容、实用工作区以及经审阅的少量 UI 回退。现有中英文为迁移基线，首次迁移要核对真实内容与 URL。`publishedLocales` 表达源码语言资格，联网可用性由部署证据确定。 [现行发布契约](../../../contracts/publication.md) · [后续阶段与验收](implementation-plan.md)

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
- 生产静态页为当前地区已发布语言与公开页面的交集投影。公开页面由本区 Registry `Published` 工具及已登记站点页构成。新增正式语言要覆盖该区所需页面集，缺关键内容时阻断资格或构建。工具互斥资格仍由 Registry 的 `status + regions` 决定。
- DEV 保留当前地区 Draft 工具及明确启用的候选语言。候选及 Draft 带 `noindex, nofollow`，排除于生产构建、正式菜单、Sitemap、`llms.txt` 和正式资源图。原有 Draft 的 DEV 语言验收入口继续可用，候选以显式 DEV 入口供验收。地区切换以目标区可用路径为准，默认语言或目录回退属于用户导航。 [语言菜单](language-menu-contract.md)
- 当前每区 28 个工具 × 2 个语言 = 56 个详情页。五类静态页 × 2 = 10，合计各区 66 条发现 URL。Global 九种语言全获资格且工具集合保持目前规模时，应有 252 个详情页、297 条公开发现 URL，CN 仍为 56 与 66。守卫按真实 Registry 计算，样本数量用于对照。

## 迁移及验证

I18N-B 的国际区开发服务提供 `/lab/locale/{prefix}/` 候选检查页，例如 `/lab/locale/pt/`。该页显示真实 Registry 及站点消息投影，预览默认语言和地区回退。正式路线继续只从 `publishedLocales` 取值，候选检查页不进入正式菜单、HTML 和发现文件。

当前 `src/config/region.ts` 只声明默认语言和站点 origin。`src/i18n/locale.ts` 从全部 Locale 生成两区路径，且固定解析 `zh` 和 `en` 前缀。后续先把生成、解析、目录、SEO、OG、首页及界面语言选择统一到显式注册信息，再加入字典和资格。参考官网 `parsePublication()` 已有已审阅文案验证，`pagePath()` 省略默认语言前缀。继承纯函数与校验思路，接入现有 Astro 静态生成。 [Tool4Furry 当前语言实现](../../../src/i18n/locale.ts) · [LibreCosta pinned publication validator](https://github.com/librecosta/website/blob/1ed8ff06f207/src/site/publication-config.ts)

扩展 `tests/language.test.ts` 和 `tests/discovery.test.mjs`，覆盖地区不同集合、默认前缀不重复、`zh-Hant` 和 `pt-BR` ID 与路径分离、生成与解析往返、未知与候选前缀、单区工具以及 Draft。两区产物比较路径、目录、菜单、索引和资源守卫使用的有效集合，实际线上可访问性单独检查。

## 东亚语言候选投影

Global DEV 在 `src/config/locale-preview.ts` 为繁體中文 `/zh-hant/`、日本語 `/ja/`、한국어 `/ko/` 投影完整页面。沿用站点首页、目录、关于、隐私、条款以及工具详情的 Astro 路由，包含 Draft 工具的开发权限。挂载的本地化 404 测试页使用各语言的 `/404/` 子路径。对未知路径的托管 404 回退仍需上线环境确认。

Global DEV 的共享菜单在五种语言的页面上都提供相同的五个语言选项。正式构建的菜单读取已发布语言资格。候选跨站导航尽量保留页面身份，并提示 CN 目标使用简体中文。对于公开 Draft 工具仍由现有目录回退规则处理。

可用 `SITE_REGION=global SITE_LOCALE_PREVIEW=zh-Hant|ja|ko` 分别进行显式隔离构建，每次给 `SITE_LOCALE_PREVIEW` 传一个 Locale ID。产物位于 `.local/i18n-preview/<Locale>`，候选页面为 `noindex, nofollow`。正式输出目录、发现文件和已发布语言清单使用原有配置。

## 欧洲及全球语言候选投影

Global DEV 复用原有 Astro 路由，为 Español `/es/`、Português (Brasil) `/pt/`、Deutsch `/de/` 和 Français `/fr/` 投影各自的首页、目录、29 款工具、关于、隐私、条款和本地化 404。巴西葡语的 Locale ID、HTML lang 和 Intl 为 `pt-BR`，规范 URL 使用 `/pt/`。同一 Global DEV 菜单从包括英文和简体中文在内的九种页面显示九个选项。

隔离构建用 `SITE_LOCALE_PREVIEW` 指定一个 Locale ID，只增加该语种的合资格页面和本地化 404，保留候选页的 `noindex, nofollow`。候选跨区导航提示简体中文回退，规划中的跨域 SEO 仍依部署快照。 [I18N-D 验收](../../evidence/i18n-d/README.md)
