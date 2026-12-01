# 国际化实施路线

I18N-F 启用最后六种语言，Global 的正式范围为十五种，CN 继续使用中英文。两地区的工具 Registry 为 29 Published / 0 Draft。

| I18N-F Locale | 本地名称 | URL 前缀 |
| --- | --- | --- |
| `ru` | Русский | `/ru/` |
| `it` | Italiano | `/it/` |
| `nl` | Nederlands | `/nl/` |
| `pl` | Polski | `/pl/` |
| `tr` | Türkçe | `/tr/` |
| `id` | Bahasa Indonesia | `/id/` |

## 全站发布准备

下一阶段为 RC-B 首次生产上线准备，核对托管 404、HTTPS 响应、资源、Sitemap、实际可访问性及回滚。公网跨域 hreflang 依赖已核验的部署快照。生产部署、DNS/CDN 和搜索引擎操作需要明确授权。 [现行发布契约](../../../contracts/publication.md)

## 已完成阶段

| 阶段 | 记录 |
| --- | --- |
| I18N-A | [源码审计](source-audit.md)、[翻译清单](translation-inventory.md)、架构及 SEO 契约 |
| I18N-B | [统一消息系统、菜单及路由基础](../../evidence/i18n-b/README.md) |
| I18N-C | [繁體中文、日本語和한국어本地化及候选构建](../../evidence/i18n-c/README.md) |
| I18N-D | [Español、Português（巴西）、Deutsch 和 Français 本地化及候选构建](../../evidence/i18n-d/README.md) |
| I18N-E | [七语语义修正、九语联合候选、SEO 及资源验证](../../evidence/i18n-e/README.md) |
| RC-A | [两区源码资格与发布政策](../../evidence/rc-a/README.md) |
| I18N-F | [最后六语和十五语正式构建](../../evidence/i18n-f/README.md) |
