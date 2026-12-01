# I18N-E 国际化审阅与发布资格

> **历史验收证据**。下文保留当时的候选验证结果及旧审批要求。RC-A 已简化语言资格并启用 Global 九语，现行规则见 [发布契约](../../../contracts/publication.md)。

复核基线为 `c769ff4d61c9`。CN 和 Global 各有简体中文和英文两种正式语言。Global 七种新增语言已进入真实九语联合候选产物，母语审阅、法务确认和维护者逐语种批准待完成。工具 Registry 为 29 款工具、28 Published、1 Draft。QR Code Generator 继续在 DEV 验收。

## 翻译覆盖与资格

产品统计包含站点、目录、工具、共享控件及 Draft QR。独立 DEV Lab 每语种 57 项。正式市场只投影实际消费的消息。

| Global 候选语言 | 产品源 Key | 已翻译 | 保留英文 | 回退 | 产品消息修正 | 工具静态修正 | 资格 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 繁體中文 | 2,817 | 2,811 | 6 | 0 | 37 | 5 | Candidate |
| 日本語 | 2,817 | 2,802 | 15 | 0 | 15 | 20 | Candidate |
| 한국어 | 2,817 | 2,803 | 14 | 0 | 637 | 54 | Candidate |
| Español | 2,817 | 2,813 | 4 | 0 | 577 | 82 | Candidate |
| Português (Brasil) | 2,817 | 2,804 | 13 | 0 | 416 | 33 | Candidate |
| Deutsch | 2,817 | 2,806 | 11 | 0 | 15 | 3 | Candidate |
| Français | 2,817 | 2,804 | 13 | 0 | 852 | 57 | Candidate |

按来源对齐全部 36 个消息作用域，筛查语法标记、参数、单位、否定和错误语义，结合工具消费者复核高风险与可疑译文。逐语种校验 29 款工具的 87 个 Registry 字段、649 个 SEO 字段和 25 个专属标题。对照工具行为与限制复核名称、简介、关键步骤、FAQ 和异常条目。逐语种比对三个信息页面及站点、目录结构，检查联系链接、数据处理、外观首选项、许可与责任边界。

**回退清单为空。** 检查包括空值、失效复数、未知 Key、插值不匹配、缺失源文案及受控工具模板的字面占位符。独立 DEV Lab 有 20 条译文修正。 [逐工具覆盖及实际保留项](coverage-report.json)

## 语义修正

| 领域 | 实际修正 |
| --- | --- |
| UUID | 法语改成 `Doublon`、`Doublons`、`Caractères non valides`、`Régénérer` 和 `Ordonné chronologiquement`。保留标准字段 `rand_a`、`rand_b`。修正时间位段、时间排序、变体、分布与随机字段术语。 |
| Regex | 区分捕获组、前瞻、后顾、量词、断言、Unicode 属性与转义。修正韩语、西语、巴葡和法语中的运行、未匹配、超时、截断和匹配数量。 |
| CSV、JSON、SVG | 恢复实际 MiB 和 UTF-16 上限、分隔符、引号与字段语义。区分 SVG 栅格化、矢量化和图像嵌入，保留 `viewBox` 等标记。URL/Base64 文案对齐已有编码和填充语义。 |
| 文件资源与交付 | 对齐 AVIF 边长及像素预算、PDF 文件级重排与图片嵌入、ZIP 文件数及资源限制。修正图片和音视频超时、取消、预览与下载的提示。 |
| QR、日期与字幕 | 恢复法语 QR 图像资源上限和定位图案语义，核对 WGS84、IANA 时区及日历事件。区分夏令时重复和不存在的本地时间，保留 SRT/WebVTT 段和标记。 |
| 模板与无障碍 | 保留 Comic Page Organizer 和 Image Compressor 的数量、位置和预算模板标记。恢复韩语 Text Diff 导出表头的 TAB 分隔和韩语 JSON 中的字面闭合花括号。修正键盘拖动说明。 |
| 站点与法务 | 调整繁中目錄与授權用语、西语社群与角色、法语反馈。日语隐私明确指从工作区移除文件。德语、法语访问日志用语对齐原稿。西语和巴葡澄清分别保存两站的外观首选项。 |

## 审阅待办

七种候选语言各自需要完成母语编辑通读、法务语义确认及维护者批准。语言审阅优先检查高级正则、UUID、SVG 与 QR 专业字段、共享无障碍名称和长 SEO 译文。法务审阅分别对照基线内的英文和现有两区原稿，核对 About、Privacy、Terms、联系信息、访问日志、工作区文件处理、外观设置、用户权利义务及许可范围。源码对读已经完成，母语编辑与专业法务签核待登记。第三方许可证原文保留。 [发布契约](../../../contracts/publication.md) · [地区配置](../../../src/config/region.ts)

## 产物与索引

| 投影 | 工具详情 | 站点页面 | 正式发现 URL |
| --- | ---: | ---: | ---: |
| CN 正式 | 56 | 10 | 66 |
| Global 正式 | 56 | 10 | 66 |
| Global 九语联合候选 | 252 | 45 | 66 |

联合产物另有七个本地化候选 404 和一个根 404，共 305 个 HTML。核对 HTML lang、自指 Canonical、H1、静态元数据与正文、Open Graph、正式页 Twitter、首页 JSON-LD、工具消息投影和字体。候选页面保留 `noindex, nofollow`。Sitemap index、Sitemap、robots.txt 及 llms.txt 继续使用合资格页面。security.txt 声明 `zh, en`。

HTML 与 Sitemap 使用同一个正式页面关系计算。隔离副本模拟九语全部获得资格，实际生成 298 个 HTML，其中 297 个可索引，复核了 2,970 条 hreflang 链接及 `llms.txt` 九个分组。离线双区图覆盖互惠、自引用、语言唯一、完整 HTTPS URL、`x-default`、单区工具、法务页面及导航回退。实际跨域部署快照保持未激活。

## 浏览器与资源

Chromium 158.0.8127.37 遍历了联合产物的 305 个页面和 CN 的 67 个页面，另外遍历了两个正式产物的 134 个页面。工作区完成挂载，遍历中没有页面异常、资源请求错误或整页溢出。测试覆盖 1280 px 桌面、390 px 手机上的 Light 和 Dark、320 px 宽及 380 px 高的菜单。目录搜索及开发者角色筛选、同页九语切换、跨站回退、方向键、Home / End、Escape、焦点恢复、点击外部关闭、禁用 JavaScript 导航，以及繁中、日文、韩文的组合输入均复验通过。

90 项真实操作覆盖九语的图片转换、图片缩放、PDF 合并、SVG 栅格化、Code Image、Regex、UUID、Timestamp、音频裁剪和视频抽帧。文件验证包含 PNG 签名和尺寸、PDF 页序、UUID 文本、WAV 时长、视频帧和 ISO 时间剪贴板。88 项通过全部断言，另外两项的 WAV 文件检查通过，320 px 的德语和韩语音频时间码有 2 px 的溢出，简中和英文可复现。德语图片工具在 320 px 空间不足时将工作流按钮换行，最终导出并回读 64 × 38 的 PNG。德语与日语的 Code Image 验证了工作区语言菜单、导出弹层的 Escape 焦点恢复，以及进入和退出原生全屏。 [真实操作明细](tool-operations-evidence.json)

| 产物 | HTML 字节 | JS 字节 | CSS 字节 | WOFF2 字节 |
| --- | ---: | ---: | ---: | ---: |
| CN 正式 | 8,650,992 | 10,590,477 | 459,386 | 5,015,920 |
| Global 正式 | 8,633,863 | 10,590,477 | 459,386 | 5,015,920 |
| Global 九语联合候选 | 40,522,748 | 10,590,477 | 764,743 | 18,274,144 |

九语首页 gzip HTML 为 24,291–25,712 字节，UUID 代表工具为 26,928–29,414 字节。正式两区不含 TC、JP、KR 补充字体。候选产物按语言加载补充 CSS 与适用的 WOFF2，菜单未触发其他补充 Profile。Rollup 守卫检查客户端和 Worker 的消息归属，工具与共享字体、KaTeX 字体及对应许可证按现有作用域交付。Draft、Lab、Fixture 走既有产物隔离检查。

繁中首页 1280 px Light 冷加载复测使用 15 个 TC WOFF2、1,005,176 字节。I18N-C 同视口记录为 17 个、1,146,564 字节，本次少请求 141,388 字节的 WOFF2。打开菜单未新增字体请求，字体 Profile 和加载策略沿用原实现。JP 首页补充 WOFF2 共 645,128 字节，KR 首页共 242,756 字节。

[浏览器和网络记录](browser-verification.json) · [正式和候选构建资源](build-resources.json)

[九语菜单桌面](screenshots/es-menu-1280-dark.png) · [德语窄屏菜单](screenshots/de-menu-320-dark.png) · [法语 Regex](screenshots/fr-regex-390-light.png) · [日文时间戳](screenshots/ja-timestamp-390-light.png) · [德语图片工具窄屏](screenshots/de-resize-320-dark.png) · [德语 Code Image 全屏](screenshots/de-code-image-fullscreen.png)

## 重现

`pnpm check` 检查 730 个文件，类型诊断为零。`pnpm i18n:check`、CN / Global 构建及两种九语隔离检查通过。本地并发首轮触发已有测试的 5 秒超时，限制进程数并提高执行器超时后，171 个测试文件的 2,044 项测试全部通过。仓库的测试断言、默认超时及 CI 配置沿用原值。

```powershell
pnpm check
pnpm i18n:check .local/i18n-e/coverage.json
pnpm test --maxWorkers=4 --testTimeout=15000
pnpm build:cn
pnpm build:global
pnpm exec cross-env SITE_REGION=global SITE_LOCALE_PREVIEW=all astro build
node scripts/verify-locale-preview.mjs all
```

Firefox、Safari、实体移动设备、系统级输入法、生产托管的本地化 HTTP 404、两域公网替代关系、抓取与索引尚待验收。Chromium 的输入法检查使用 CDP 组合事件。跨域导航验证真实链接并在本地镜像内访问目标地区的对应页面。资源用本地冷缓存及 gzip 传输记录，线上 CDN 体积、耗时和缓存需按实际部署复核。
