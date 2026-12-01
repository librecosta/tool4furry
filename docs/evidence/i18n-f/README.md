# V0.8-I18N-F 最终六语扩展

基于 `develop` 的 `f522cc0` 验收。新增 `ru`、`it`、`nl`、`pl`、`tr`、`id`，沿用在 RC-A 后恢复的双栏精选菜单。语言资格来自 Region Registry 的 `publishedLocales`。Global 的十五种目标语言均已启用，CN 提供简体中文和英文。两区均有 29 款 Published 工具，Draft 为零。

## 本地化覆盖

每种新增语言覆盖首页、目录、导航、共享 UI、29 款工具的短文案和界面，以及 Title、Description、H1、介绍、功能、步骤、限制和 FAQ 等实际存在的静态 SEO 字段。About、Privacy 和 Terms 逐语对照现有英文含义，保留数据处理、联系信息、权利义务和第三方许可证。翻译以离线初稿和面向上下文的校订完成。法务及技术校订基于源码和文义，未经过专业法务或独立母语审阅。

| 语言 | 产品消息键 | 翻译 | 有意保留英文 | 英文回退 |
| --- | ---: | ---: | ---: | ---: |
| Русский | 2,817 | 2,807 | 10 | 0 |
| Italiano | 2,817 | 2,805 | 12 | 0 |
| Nederlands | 2,817 | 2,799 | 18 | 0 |
| Polski | 2,817 | 2,807 | 10 | 0 |
| Türkçe | 2,817 | 2,806 | 11 | 0 |
| Bahasa Indonesia | 2,817 | 2,806 | 11 | 0 |

覆盖数据来自 `pnpm i18n:check` 的正式产品投影，范围包括站点和目录。保留项为技术名称、标准字段或公司名称等。57 个独立 DEV Lab 源键计入源码审计，六种新语言的 Lab 文案沿用英文回退。产品层无缺失源键、非法复数或插值，旧 `tr()` 调用为零。另对新增前后的消息及静态资源执行结构化比对，39 个文件中原有语言文案一致。

## 路由与正式产物

| 产物 | 正式语言 | 工具详情 | 站点页面 | 发现 URL |
| --- | ---: | ---: | ---: | ---: |
| CN | 2 | 58 | 10 | 68 |
| Global | 15 | 435 | 75 | 510 |
| 合计 | — | 493 | 85 | 578 |

五类站点页为首页、目录、关于、隐私及条款。两区各有一份顶层 404 静态文件，404 不计入发现 URL。核对 `/ru/`、`/it/`、`/nl/`、`/pl/`、`/tr/`、`/id/`、原 `/pt/` 和 `/zh-hant/`、自指 Canonical、`lang`、OG、同站 hreflang、`x-default`、Sitemap 与 llms.txt。公网跨域关系仍依部署快照，当前处于未激活状态。[发布契约](../../../contracts/publication.md)

## 字体与隔离

五种拉丁语言复用 DM Sans 及 Latin Extended。俄语只装配 Noto Sans Variable 5.3.0 的正体可变 Cyrillic 分片，大小为 20,080 B，发布路径为 `/_fonts/cyrillic/files/noto-sans-cyrillic-wght-normal.woff2`。`/_fonts/cyrillic/OFL.txt` 为所锁版本的完整上游许可证及版权声明。字体 CSS 保留 Unicode Range、`font-display: swap` 及 100–900 字重。菜单在其他语言页面使用既有系统字体回退。[Fontsource Noto Sans](https://fontsource.org/fonts/noto-sans/about)

Chromium 冷加载俄语首页和 UUID 工具时各请求一次 20,080 B 的 Cyrillic WOFF2，另请求 273 B 的 CSS。其余五种语言打开菜单时均未请求 Cyrillic 文件。波兰语、土耳其语首页实际请求 DM Sans 的 Latin 和 Latin Extended，合计 55,160 B。CN 的补充字体目录为空。正式构建守卫核对了按页消息、字体许可证、工具专属文件、Draft、Lab 和 Fixture 隔离。

| 产物磁盘体积（未压缩，字节） | CN | Global |
| --- | ---: | ---: |
| HTML | 8,973,618 | 71,965,259 |
| JavaScript | 10,953,651 | 10,953,651 |
| CSS | 486,273 | 791,903 |
| WOFF2 | 5,015,920 | 18,294,224 |

按 gzip level 6，俄语首页 HTML 为 24,669 B，俄语二维码工具是 156,568 B，波兰语正则工具为 32,874 B。Chromium 的俄语首页冷加载观测为 52 个请求，其中两份 JS 和两份 WOFF2，包含站点原有拉丁分片。

## 工程与浏览器验收

- `pnpm check` 通过，0 错误、0 警告。`pnpm i18n:check` 通过。双区均已完成正式静态构建及产物核对。
- `pnpm test --maxWorkers=4` 通过，171 个测试文件、2,048 项测试。Windows 首次默认并发运行出现两个 UI 超时，限制本地工作进程数后的全量回归通过，测试断言及超时配置照常。
- Chromium 158.0.8127.37 在 1280、390、320 px 及浅色、深色环境走查 204 个正式页面，其中 174 个工具工作区。核对六语目录搜索和筛选、十五语菜单、键盘焦点与 Escape、矮屏滚动、禁用 JavaScript 的同页语言链接及到 CN 的默认语言回退。抽测 CN 中文、Global 英文及俄语的首页精选与导航。导航左列仍有七个分类，右列精选为二维码及代码分享图。
- 实际操作包括 PNG 转换与缩放、三页 PDF 合并、SVG 光栅化、代码分享图 PNG、UUID 文本、音频 WAV、视频取帧、正则匹配和带毫秒的时间戳转换。俄语和印尼语导出 512 px 标准二维码 PNG，使用 jsQR 核对文件载荷及原始字节。土耳其语搜索核对大写重音和无点 I，同时能查找 `uuid`。俄语、波兰语的基数复数和英文回退语义由定向测试验证。

15 项代表性操作均通过。截图复核后，校订了 PDF 合并的六语步骤、隐私和限制说明，以及图片、二维码、正则、UUID 和音频工具中容易误解的术语。

- [俄语二维码生成器](ru-qr.png)
- [意大利语图片转换](it-image-converter.png)
- [荷兰语 PDF 合并](nl-pdf-merge.png)
- [波兰语正则测试](pl-regex.png)
- [土耳其语矮屏语言菜单](tr-language-menu.png)
- [印尼语音频裁剪](id-audio-trimmer.png)

## 已知范围

本次浏览器验收使用静态正式文件和 Chromium。Firefox、Safari、实体移动设备、实体扫码及生产托管响应留待按需验证。受控示例的 QR 文件解码结果仅覆盖软件复检。次要译文仍可在后续使用中打磨。站点与工具当前具备源码发布资格，实际生产部署属于后续独立操作。

## 提交与 CI

首个实现提交为 `26cbd4c18672645cb5cd8c3cae34677aa18b2f2f`，已正常推送至 `origin/develop`。该提交的 CI 已完成类型检查、国际化审计、全量测试及 CN 构建。两次提交的完整构建状态由 GitHub Actions 提供。[实现提交的 CI](https://github.com/librecosta/tool4furry/actions/runs/46609793962) · [develop 分支 CI](https://github.com/librecosta/tool4furry/actions/workflows/ci.yml?query=branch%3Adevelop)
