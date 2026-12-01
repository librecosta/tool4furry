# 国际化实施路线

RC-A 已启用 CN 中英文、Global 九语。两地区的工具 Registry 为 29 Published / 0 Draft。I18N-F 一次完成最后六种语言，Global 的最终范围为十五种，CN 继续使用中英文。

| 下阶段 Locale | 本地名称 | URL 前缀 |
| --- | --- | --- |
| `ru` | Русский | `/ru/` |
| `it` | Italiano | `/it/` |
| `nl` | Nederlands | `/nl/` |
| `pl` | Polski | `/pl/` |
| `tr` | Türkçe | `/tr/` |
| `id` | Bahasa Indonesia | `/id/` |

## I18N-F · Final Six-Language Expansion

- 复用现有 Locale、Region、构建期消息和页面投影。中英文既有路径、`/zh-hant/`、`/pt/` 及工具英文 slug 保持稳定。
- 完成站点、目录、工具、共享 UI 和实质本地化的静态 SEO。对照原文保留隐私、条款、资源限制和实际功能。结合真实工作区核对技术术语、长标签、格式化、复数和字形。英文专业术语和少量回退继续通过现有契约记录。
- 检查真实 DEV、必要的隔离候选构建和正式产物。验证真实页面、菜单、同页链接、地区回退、Canonical、Sitemap、hreflang、llms.txt 及字体和消息交付。按影响范围选择浏览器与工具回归，延续现有业务与文件契约。
- 六种语言共用本阶段的验收与源码资格变更，正式集合由 `publishedLocales` 表达。双区正式构建保留 Draft/DEV/Fixture 隔离。

## 全站发布准备

十五语源码资格落实后进入首次生产上线准备。届时核对托管 404、HTTPS 响应、资源、Sitemap、实际可访问性及回滚。公网跨域 hreflang 依赖已核验的部署快照。生产部署、DNS/CDN 和搜索引擎操作需要明确授权。 [现行发布契约](../../../contracts/publication.md)

## 已完成阶段

| 阶段 | 记录 |
| --- | --- |
| I18N-A | [源码审计](source-audit.md)、[翻译清单](translation-inventory.md)、架构及 SEO 契约 |
| I18N-B | [统一消息系统、菜单及路由基础](../../evidence/i18n-b/README.md) |
| I18N-C | [繁體中文、日本語和한국어本地化及候选构建](../../evidence/i18n-c/README.md) |
| I18N-D | [Español、Português（巴西）、Deutsch 和 Français 本地化及候选构建](../../evidence/i18n-d/README.md) |
| I18N-E | [七语语义修正、九语联合候选、SEO 及资源验证](../../evidence/i18n-e/README.md) |
| RC-A | [两区源码资格与发布政策](../../evidence/rc-a/README.md) |
