# Tool4Furry V0.8-I18N-A

2026-11-30 架构审计，基于 Tool4Furry `develop` 的 `c56fca786af7`，以及 LibreCosta Website `master` 的 `1ed8ff06f207`。参考仓库用 Git 固定对象只读核对。附图作为菜单结构与视觉参考。本文档目录记录拟在后续阶段实现的契约，现行路径、工具和语种资格仍以源码为准。

## 审计摘要

- Tool4Furry 现有两地区、两语种、每区 56 个正式工具详情页。29 款工具中 28 Published、1 Draft。两站部署由独立流程控制，当前仓库记录两站仍未部署。
- 按九个要求目录审计，519 个 tracked 源码/样式文件中，229 个具有国际化或可访问性标记，测得 1,574 个双语调用点。29 份静态工具长文、现有共享字典、目录短文案和法务均单列。调用点用于估算迁移跨度。同词、共享 Key、多语句和当前研究口径见[翻译清单](translation-inventory.md)。
- CN 继续简体中文默认并提供英文。Global 以英文为默认，目标九语。巴西葡语以 `pt-BR` 为 Locale、Intl 和 hreflang，稳定 URL 用 `/pt/`。当前中英文路径和工具 slug 保留。
- 采用英文基准、小型类型化消息层和原生 Intl，构建期按页面解析，按语言范围发出资源。已译、有意保留英文、缺译回退和缺少英文源四类分别统计。发布依赖实质本地化、可用性和人工审阅。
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
| 进入 I18N-B 或审核后续发布 | [实施顺序与验收](implementation-plan.md) |

I18N-A 包含文档和审计。新增语言、翻译迁移、菜单与 SEO 的运行时实施从 I18N-B 起分批验收。
## 本轮验证

固定 Git 基线核对参考源码和许可证，检查两区现有静态产物和 Chromium 字体请求。现有语言、导航、目录、SEO、发布和字体定向测试，8 个文件共 91 项通过。线上域名从本次环境未能解析，跨域索引测试在后续取得上线资格时执行。
