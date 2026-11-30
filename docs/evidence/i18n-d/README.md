# V0.8-I18N-D 欧洲及全球语言候选验收

本轮基于当前 `develop`，保留先前对 Global DEV 语言菜单的修正。四种候选语言为 Español `/es/`、Português (Brasil) `/pt/`、Deutsch `/de/`、Français `/fr/`。巴西葡语使用 `pt-BR` 作为 Locale、HTML lang、hreflang 及 Intl 标签。正式两区仍为简体中文和英文，全站为 29 款工具、28 Published、1 Draft。

## 内容与覆盖

| 候选语言 | 产品源 Key | 已译 | 有意保留英文 | 缺译回退 | 英文源缺失 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Español | 2,817 | 2,815 | 2 | 0 | 0 |
| Português (Brasil) | 2,817 | 2,805 | 12 | 0 | 0 |
| Deutsch | 2,817 | 2,806 | 11 | 0 | 0 |
| Français | 2,817 | 2,811 | 6 | 0 | 0 |

产品口径包括站点、目录、共享控件和 29 个工具，含 Draft 二维码。各域 Key 去重计数，独立的 Image Fusion DEV Lab 57 条另行统计。有意保留条目在字典中标明原因，涉及 ISO、vCard、Wi-Fi、正则标记、字段名及技术数值表示。各工具和 Key 明细见 [覆盖报告](coverage-report.json)。现有插值、资源投影及候选结构检查通过。唯一移出运行时字典的是代码分享图的数字格式化 Locale 代码，已由 Locale Registry 提供。

每语种验证了 856 个静态内容字段，包括 87 个 Registry 短字段、649 个工具 SEO 字段、50 个首页字段、31 个分类字段和 39 个关于、隐私及条款字段。既有专属指南标题也纳入。页面身份、工具 slug、原有链接和第三方许可正文沿用英文源契约。站点与工作区的词汇参考见 [本地化审阅指南](../../research/i18n/localization-guidelines.md)。

译稿以现行英文为准，参考简中和现场界面，使用离线工具辅助起稿。复核重点包括 UI 操作、结构化 SEO、错误提示、数量限制、长句后半段、否定及许可含义。关于、隐私和条款逐项对照浏览器本地处理、临时文件和外观设置、访问日志、权利义务、责任边界及联系渠道。正式语言资格前仍需维护者、目标语言审阅者及法务分别验收。发布前重点检查低频状态、长指南措辞、专业术语和不同操作系统的换行表现。

## 实际工作区

Chromium 158 在 Global DEV 访问 116 个工具页面及 24 个站点页面。覆盖四语首页、目录、关于、隐私、条款和本地化 404。工具范围包含 Draft QR Code Generator。验收使用 1280 px、390 px 和 320 px，包含浅色及深色。检查工作区 hydration、页面语言、当前工具消息投影和横向溢出。九语 DEV 菜单验证同页切换、方向键、Home / End、Escape、焦点恢复、跨区语言回退链接及关闭 JavaScript 后的原生链接。 [浏览器记录](browser-verification.json)

在 320 × 380 px 视口从英文和简中页面打开菜单，均可滚动到全部九种语言与站点切换项。390 px 法语页面通过触控打开 Wi-Fi 编辑器并验证密码遮盖及 Escape 关闭。用本地静态产物验证法语 UUID 工作区切换到 CN 时保留同一工具并采用简体中文。

四语分别实际执行图片转换、PDF 合并、二维码生成与下载、代码分享图导出、正则匹配、UUID 生成、时间戳转换、音频裁切和视频抽帧，合计 36 项共同操作。德语另执行图片缩放。文件实测包含 PNG、PDF、TXT 和 WAV，检查尺寸、页序和内容。二维码的 512 × 512 PNG 由 jsQR 读回测试 URL 与 UTF-8 字节。二维码预设的扫描质量不在本轮验收范围。 [实际操作记录](tool-operations.json)

- [西班牙语九语菜单 · 1280 px Dark](candidate-menu-es-1280.png)
- [西班牙语二维码 Wi-Fi 编辑器 · 1280 px Dark](candidate-qr-wifi-es-1280.png)
- [巴西葡语时间戳工作区 · 390 px Light](candidate-timestamp-pt-390.png)
- [德语代码分享图工作区 · 320 px Dark](candidate-code-image-de-320.png)
- [法语正则表达式工作区 · 390 px Light](candidate-regex-fr-390.png)

代码分享图此前将数字控件的 Locale 标签放在译文中，导致部分候选语言的服务端渲染报错。显示格式现在直接从 Locale Registry 获取，候选语言实际 PNG 导出复测通过。320 px 下首页角色标题与代码分享图工具栏按可用宽度换行。韩语 UUID 修正 `타임스탬프`、`배리언트`、`시간 상위 비트`、`시간 중간 비트`、`시간 하위 비트` 及 `버전별 분포`，涵盖对应说明及状态名称。

## 构建、字形与隔离

CN、Global 正式产物各有 56 个工具详情页、66 条发现 URL。四份 Global 隔离候选构建各额外生成该语言的 28 个工具详情、5 个站点页和本地化 404。候选页面有正确 HTML lang、Canonical、Open Graph Locale 和 `noindex, nofollow`。候选隔离产物的替代关系在计算图中检查互惠，候选页面未写入正式 sitemap、llms.txt 或跨域替代关系。Draft 二维码及 DEV Lab 仅在开发范围检查。 [构建与隔离记录](candidate-builds.json)

Chromium 遍历四份隔离构建的 136 个候选页面，并在两份正式产物的中英文首页和 UUID 工作区验证两语菜单。`pnpm check` 检查 730 个文件，错误、警告及提示均为零。`pnpm i18n:check` 和 `pnpm test` 通过，共 171 个测试文件、2,042 项测试。

四语共用既有 DM Sans 5.3.0 Latin Profile。磁盘上 Latin 和 Latin Extended 的两个 WOFF2 合计 55,160 B。四个候选的正常首页每次实际请求 Latin 36,932 B，额外字形样本命中 Latin Extended 18,228 B。Chromium CDP 验证 ñ、ã、ß、œ、重音、标点及额外扩展字符实际由 DM Sans 绘制。两个分片维持 Unicode Range 和 `font-display: swap`，候选页面未请求 TC、JP、KR 补充字体。生产客户端和 Worker 检查保留现有翻译投影、工具资源和许可证守卫。 [字形与请求记录](browser-verification.json)

## 复跑

```powershell
pnpm dev stop
pnpm check
pnpm i18n:check .local/i18n-d/coverage.json
pnpm test
pnpm build:cn
pnpm build:global
foreach ($locale in @('es', 'pt-BR', 'de', 'fr')) {
  pnpm exec cross-env SITE_REGION=global "SITE_LOCALE_PREVIEW=$locale" astro build
  node scripts/verify-locale-preview.mjs $locale
}
pnpm dev
```

Global DEV 使用 `127.0.0.1:4322`。单语隔离构建写入 `.local/i18n-preview/<Locale>`。浏览器临时工件及工具下载样本留在忽略目录 `.local/i18n-d/`。
