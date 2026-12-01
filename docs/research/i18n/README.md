# Tool4Furry 国际化契约

2026-11-30 的 I18N-A 架构审计基于 Tool4Furry `develop` 的 `c56fca786af7` 及 LibreCosta Website `master` 的 `1ed8ff06f207`。官网以固定 Git 对象只读核对，附图为菜单结构与视觉参考。I18N-B 实现九语注册、现有简中/英文基础和按页投影。路径、工具及语种资格以源码为准。

## I18N-B 实现索引

| 职责 | 当前实现 |
| --- | --- |
| 语言和地区资格 | [Locale Registry](../../../src/i18n/locale-registry.ts)、[Region Registry](../../../src/config/region.ts)、[静态路径](../../../src/i18n/locale.ts) |
| 字典、消息及投影 | [翻译器](../../../src/i18n/translator.ts)、[回退与检查](../../../src/i18n/projection.ts)、[工具投影](../../../src/i18n/tool-messages.ts)、[目录投影](../../../src/site/catalog-copy.ts) |
| 同页切换、地区回退 | [链接数据](../../../src/site/language.ts)、[共享菜单](../../../src/components/site/LanguageMenu.tsx) |
| Canonical、hreflang、发现 | [页面图](../../../src/site/page-variants.ts)、[部署快照](../../../src/config/alternate-publication.ts)、[Sitemap 与 llms](../../../src/site/discovery.ts) |
| 检查与证据 | `pnpm i18n:check`、[正式产物守卫](../../../scripts/verify-build.mjs)、[I18N-B 验收](../../evidence/i18n-b/README.md) |

## I18N-A 审计摘要（基线历史）

- 该基线两地区各有两语、56 个正式工具详情页。29 款工具中 28 Published、1 Draft。
- 按九个要求目录审计，519 个 tracked 源码/样式文件中，229 个具有国际化或可访问性标记，测得 1,574 个双语调用点。29 份静态工具长文、现有共享字典、目录短文案和法务均单列。调用点用于估算迁移跨度。同词、共享 Key、多语句和当前研究口径见[翻译清单](translation-inventory.md)。
- CN 继续简体中文默认并提供英文。Global 以英文为默认，提供十五语。巴西葡语以 `pt-BR` 为 Locale、Intl 和 hreflang，稳定 URL 用 `/pt/`。当前中英文路径和工具 slug 保留。
- 采用英文基准、小型类型化消息层和原生 Intl，构建期按页面解析，按语言范围发出资源。已译、有意保留英文、缺译回退和缺少英文源四类分别统计。现行发布和译文质量规则见 [发布契约](../../../contracts/publication.md)。
- 各地区页面 canonical 首选自指。在实际部署的对应页面之间建立同来源生成的 HTML/Sitemap hreflang。对应的 Global 英文页承担 `x-default`。用户导航可回退至目录，搜索替代图只接受真实对应页。
- CN 与 Global 共用同一个语言菜单模型，优先复用官网的选择与焦点行为、站点切换提示和紧凑单列结构。复用实现时核对 TuneShape MIT 和参考项目版权。Tool4Furry 的导航继续用现有主题、样式和按需交互。
- 字体采用 DM Sans 加逐语言 CJK Profile，自托管并保留完整许可证。当前静态产物和实际 Chromium 请求已分开计量。创作字体继续由其工具持有。

## 阅读入口

| 任务 | 契约 |
| --- | --- |
| 查当前源码、参考实现及迁移工作量 | [源码审计](source-audit.md) · [翻译清单](translation-inventory.md) |
| 实现字典、回退、Intl 和工具资源 | [翻译架构](architecture-contract.md) · [本地化指南](localization-guidelines.md) · [字体与资源](typography-resources.md) |
| 实现 Locale/Region、路径和索引 | [地区语言](locale-region-contract.md) · [国际 SEO](international-seo.md) |
| 实现共享语言菜单及站点切换 | [语言菜单契约](language-menu-contract.md) |
| 查看最后六语实施范围 | [实施顺序与验收](implementation-plan.md) |

## I18N-A 审计验证

固定 Git 基线核对参考源码和许可证，检查两区现有静态产物和 Chromium 字体请求。现有语言、导航、目录、SEO、发布和字体定向测试，8 个文件共 91 项通过。线上域名从本次环境未能解析，跨域索引测试在后续取得上线资格时执行。

## 当前实施状态

I18N-F 正式源码包含 CN 中英文和 Global 十五语。29 款工具均为 Published，CN 生成 58 个工具详情页和 68 条发现 URL，Global 生成 435 个工具详情页和 510 条发现 URL。跨域 hreflang 仍依实际部署快照，两地区尚未部署。

[I18N-B](../../evidence/i18n-b/README.md) 记录消息、菜单、路由和替代关系基础。[I18N-C](../../evidence/i18n-c/README.md) 记录东亚三语的覆盖、页面及字体。[I18N-D](../../evidence/i18n-d/README.md) 记录四个新增语言的本地化和候选验收。[I18N-E](../../evidence/i18n-e/README.md) 记录七语语义修正、九语联合候选、SEO 图及网络实测。[RC-A](../../evidence/rc-a/README.md) 记录发布政策简化。[I18N-F](../../evidence/i18n-f/README.md) 记录最终六语及十五语正式产物。
