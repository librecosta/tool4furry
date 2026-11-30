# I18N-C 東亞語言本地化驗收

开发基线为 `22dac7d73e8f`。繁體中文、日本語与한국어使用 I18N-B 的消息、静态内容及 Astro 页面投影。Global DEV 可访问三个语言前缀和 29 款工具。正式资格为 29 Total、28 Published、1 Draft。

## 文案覆盖

| 语言 | 产品源 Key | 已翻译 | 有意保留英文 | 缺译回退 | 基准缺失或无效译文 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 繁體中文 | 2,818 | 2,816 | 2 | 0 | 0 |
| 日本語 | 2,818 | 2,803 | 15 | 0 | 0 |
| 한국어 | 2,818 | 2,805 | 13 | 0 | 0 |

产品口径包括 2,534 个正式站点及工具源 Key 和二维码 Draft 的额外 284 个 Key。独立 Image Fusion DEV Lab 每语种另有 57 个 Key，其中繁中有意保留英文 0 项，日、韩各 1 项。逐工具、共享模块、显式保留英文原因及剩余回退清单见 [coverage-report.json](coverage-report.json)。当前回退清单为空。统计检查 2,758 个去重运行时源 Key、2,729 个直接引用和 29 个创意素材派生引用，旧 `tr()` 调用为零。

每语种有 87 个 Registry 字段、624 项工具 SEO 文本字段，以及 39 项关于与法务、50 项首页编辑内容、31 项分类与导航字段。工具 SEO 包括标题、描述、H1、导语、步骤、限制和 FAQ。消息检查覆盖参数与术语标记。静态检查采用现有字段结构，复核链接、条数和关键文案语言。三语使用现行英文和对应地区的发布文案作为内容依据。部分译文使用台湾惯用语规则和离线机器翻译起稿，随后逐项修订关键文案、技术限制和术语。译文仍需目标语言维护者审阅，隐私、条款与许可说明仍需法务复核。第三方许可证正文保持上游原文。

## 独立构建与字体

| Locale | 路径 | HTML lang | OG Locale | Font Profile | WOFF2 分片 | 分片总字节 | CSS 字节 |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| zh-Hant | `/zh-hant/` | zh-Hant | zh_TW | tc | 108 | 4,276,832 | 112,308 |
| ja | `/ja/` | ja | ja_JP | jp | 124 | 5,473,652 | 105,215 |
| ko | `/ko/` | ko | ko_KR | kr | 124 | 3,507,740 | 87,834 |

三个 Noto Sans Variable Fontsource 包均锁定在 `5.3.1`。使用包中的 `unicode-range`、`font-display: swap` 及 OFL 1.1 正文。表中分片总量为磁盘产物，客户端按字符范围请求对应分片。DM Sans 与工具创作字体仍由原有入口交付。

各候选构建分别验证 33 个页面及 1 个本地化 404。工具详情包含 28 个 Published 工具，二维码 Draft 在 Global DEV 中验收。候选页面采用自指 canonical、正确 HTML lang、OG Locale 及 `noindex, nofollow`，替代关系在测试图中检查互惠。正式 Sitemap 与 llms.txt 排除候选。CN / Global 各有 56 个工具详情页、66 条发现 URL，候选语言字体、路由及 Lab 正式产物均为零。构建仍使用现行跨域部署快照。I18N-B 产物对照与候选结果见 [candidate-builds.json](candidate-builds.json)。

## 复跑

使用 `pnpm dev` 打开 Global DEV。链接从 [繁體中文首页](http://127.0.0.1:4322/zh-hant/)、[日本語首页](http://127.0.0.1:4322/ja/) 或 [한국어首页](http://127.0.0.1:4322/ko/) 开始。Global DEV 的语言菜单可在五个可查看的语言间切换，正式构建的菜单按当前 Published Locales 选择。各语言 `/404/` 是可复查的本地化错误页面。生产托管对未知 URL 的语言 404 路由属于后续验收范围。

```powershell
pnpm dev stop
pnpm check
pnpm i18n:check .local/i18n-c/coverage.json
pnpm test
pnpm build:cn
pnpm build:global
foreach ($locale in @('zh-Hant', 'ja', 'ko')) {
  pnpm exec cross-env SITE_REGION=global "SITE_LOCALE_PREVIEW=$locale" astro build
  node scripts/verify-locale-preview.mjs $locale
}
```


## Chromium 资源与正式站实测

Chromium 158 使用各自的干净浏览器上下文访问三个 Global DEV 首页。下表按补充字体 Profile 的实际 `PerformanceResourceTiming` 汇总，包含 CSS，不含 DM Sans 和现有其他资源。

| 语言与视口 | WOFF2 请求 | WOFF2 响应正文 | 补充字体总传输 |
| --- | ---: | ---: | ---: |
| 繁體中文，1280px | 17 | 1,146,564 B | 1,264,272 B |
| 日本語，390px | 30 | 645,128 B | 759,643 B |
| 한국어，320px | 13 | 223,056 B | 315,090 B |

每个候选页只加载对应的补充字型，实际字体顺序为 DM Sans、目标 Noto Sans、系统字型。繁中首页冷加载字型体积偏大，发布前需在真实网络环境继续测量。正式产物的 Chromium 复跑覆盖 CN 和 Global 各两语的首页与 UUID 工作区，使用 1280 / 390px、Light / Dark。确认正确语言与 canonical、工作区可操作、菜单只含简中和英文、方向键打开、Escape 关闭和焦点恢复，候选字型请求为零。测试直接读取本地正式构建文件。


## 候选工作区实测

Chromium 158 在 Global DEV 共加载 87 个工具工作区和 18 个站点页面，包含三语的首页、目录、关于、隐私、条款和 404。每语种覆盖 29 款工具，包括 Draft 二维码。检查工作区是否完成 hydration、显示目标语言、只取当前工具消息及目标字体，同时核对无裸 Key、无文档横向溢出。三份隔离构建另复跑 84 个 Published 工具工作区和 18 个站点页面。验收时 Astro DEV 工具栏一度遇到 Vite 504，复跑排除该工具栏请求，保留应用自身的错误监测。

共享语言菜单在三种候选语言中验证了方向键、Home / End、Escape、焦点恢复、同页面切换和目标地区语言回退提示。禁用脚本后通过原生链接验证日语页面的同页面语言切换。在文字清理工具通过 Chromium CDP 复测注音、日文及韩文的 composition 事件和最终 Unicode 文本。三语各复验了图片格式转换、调整大小与裁切、PDF 合并、二维码、代码图片、正则表达式、UUID、时间戳、音频裁切与视频抽帧，共 30 项实际操作。包括下载转换后的图片、合并 PDF、代码图片、UUID 文本、裁切 WAV 和实际视频帧。三语均编辑二维码网址、查看编码内容并下载 512 × 512 PNG，jsQR 回读原文及 UTF-8 字节相符。结果见 [tool-operations.json](tool-operations.json)，视口、菜单、字体及输入结果见 [browser-verification.json](browser-verification.json)。

- [繁體中文首页与语言菜单，1280px Light](candidate-menu-zh-hant-1280.png)
- [日本語正規表現テスター，390px Light](candidate-regex-ja-390.png)
- [한국어 QR 코드 생성기 · Wi-Fi 编辑器，320px Dark](candidate-qr-ko-320.png)

类型检查、候选覆盖审计、171 个测试文件共 2,038 项测试，以及 CN / Global 正式构建与产物守卫均通过。正式两区的 HTML 路径、SEO 标签、Sitemap、robots.txt 和 llms.txt 与 I18N-B 对照一致。
