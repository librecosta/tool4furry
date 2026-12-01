# Tool4Furry 国际化源码审计

本页记录 I18N-A 的源码基线 `c56fca786af7`，现况见 [国际化契约索引](README.md)。在该基线，同一 Astro SSG 仓库分别构建 CN 和 Global，各地区正式输出两种语言。工具 Registry 共 29 款，28 Published，QR Code Generator 为 Draft。默认英文演示、二维码预设及其他工具既有行为由当前业务源码定义。本轮按文案入口和资源所有权调查，计数及抽样口径见[翻译存量](translation-inventory.md)。

## 页面、导航和静态发现

| 入口 | 当前实现 | 国际化改造面 |
| --- | --- | --- |
| [region.ts](../../../src/config/region.ts)、[site.ts](../../../src/config/site.ts)、[locale.ts](../../../src/i18n/locale.ts) | `SITE_REGION` 选择站点，各自 `defaultLocale`。`Locale` 只含 `zh`、`en`，语言顺序固定，前缀解析正则只接受两项。 | 地区默认、目标语言和正式语言移到明确的来源。为 URL 前缀、HTML、索引、Intl、字体各自配置。 |
| [静态页面入口](../../../src/pages/%5B...locale%5D/)、[工具详情路由](../../../src/pages/%5B...locale%5D/tools/%5Bslug%5D.astro) | 首页、目录及三个信息页复用 `localePaths(region)`。详情页展开语言和地区可用工具，DEV 的 Draft 配 `noindex`。工具正文由 Astro 投影。 | 语言数量扩展须从同一发布投影驱动，保持现有默认无前缀和工具 slug。 |
| [language.ts](../../../src/site/language.ts)、[导航配置](../../../src/config/navigation.ts) | 页内语言互换和跨域地区链接分开。源交集不可用、未知地址和 Lab 转目录。地区切换用对方已正式可用工具而非对方 DEV Draft。 | 保留用户导航的安全回退。用已发布页面标识计算索引替代关系，勿把回退目录视为对应内容。 |
| [SiteLayout](../../../src/layouts/SiteLayout.astro)、[NavigationControls Astro](../../../src/components/site/NavigationControls.astro)、[NavigationControls React](../../../src/components/site/NavigationControls.tsx)、[ToolPageFrame](../../../src/tools/ToolPageFrame.tsx)、[SiteFooter](../../../src/components/site/SiteFooter.astro) | 静态页面用 Astro 导航，工具工作区的导航由现有 React 外壳渲染。两份语言控件均显示 `中 / EN`，跨域入口在 Footer。404 是地区默认语言，具有同源浏览入口。 | 共用语言菜单数据与交互，渲染接入兼顾普通静态页和工具壳。保留无 JS 可导航路径、主题、快捷操作、焦点和现有工作区尺寸。 |
| [SiteLayout](../../../src/layouts/SiteLayout.astro)、[discovery](../../../src/site/discovery.ts)、[Sitemap](../../../src/pages/sitemap-0.xml.ts)、[robots](../../../src/pages/robots.txt.ts)、[llms](../../../src/pages/llms.txt.ts) | HTML Canonical 自指并列本站两种替代链接，两站均用 `zh-CN`/ `en`，无 `x-default`。HTML 复用导航函数，Sitemap 独立枚举语言，当前 `verify-build` 校验两者等价。OG 的 Locale 和图像 ALT 在模板内分支；首页 JSON-LD 只在地区默认根路径。 | 合并 HTML 与 Sitemap 的同页替代计算，索引和导航分层。Sitemap 主 URL 与 `llms.txt` 本地，`robots.txt` 链接本站 Sitemap。保留 RFC 9116 Preferred-Languages 与实际联系方式，语种变化按支持联系渠道决定。 |
| [发布校验](../../../src/tools/validate-registry.ts)、[工具长文案](../../../src/site/tool-content.ts)、[ToolGuide](../../../src/components/site/ToolGuide.astro) | Registry 短文案现为 `Record<Locale,...>`。长文案按 ToolId 聚合，强校验 Title、Description、H1、Intro 和已声明项目，区分共用标题和工具覆盖。 | 两套文案使用相同语言身份但生命周期不同。正式语言缺少主内容须阻断，英文回退用于已定义的低风险 UI。 |
| [目录投影](../../../src/site/catalog.ts)、[搜索状态](../../../src/site/catalog-state.ts)、[目录控制器](../../../src/site/catalog-controller.ts)、[主页推荐](../../../src/site/homepage-showcase.ts) | 静态目录和 React 工具相关入口使用本地化工具字段。目录脚本从 `dataset.locale` 以二选一取本地文案。搜索 NFKC、去首尾空白、合并空白与小写处理。 | 目录按当前页只序列化本地化可见名称、描述、精选与搜索字段。保留 slug/协议可搜，另测无空格日韩词、组合字符及重音查询。无须在语言迁移时改变搜索算法默认语义。 |

[language.test.ts](../../../tests/language.test.ts) 锁定当前 URL、DEV Draft、本地同源语言链接和跨域回退。[tool-content.test.ts](../../../tests/tool-content.test.ts) 约束静态文案、缺页和相关推荐。[scripts/verify-build.mjs](../../../scripts/verify-build.mjs) 对双语文件名、语言链接、Canonical、OG、Sitemap、目录、引用图及脚本有现成断言。I18N-B 需更新强编码的“双语”断言来表达新契约，以新增测试覆盖现有约束，避免替换成仅检查“存在”的弱断言。候选语言投影须分别验证 CN 和 Global，不依靠单构建假定跨域可访问。

## 文案与运行时

| 形态 | 源码证据 | 迁移要求 |
| --- | --- | --- |
| 集中基础字典 | [messages.ts](../../../src/i18n/messages.ts) 以中文对象推导 `Messages`，同时导出两份对象。首页、外壳、ToolRuntime 的错误边界及 UiProvider 的通知已有消费者。 | 从英文源 Key 推导类型。按资源所有权拆分，工具壳只接收已经解析的必要文案。 |
| 工具字典与内联函数 | 七款图片工具有局部 `messages.ts`。[Image Converter](../../../src/tools/image-converter/messages.ts) 随预算返回动态文案并复用 [图片预览](../../../src/tools/image/preview-messages.ts)。QR、Regex、UUID、SVG 等还有 `tr(locale, zh, en)`、本地 `t(zh,en)`、`Translate` 传参、并排对象和字符串二元组。 | 大批同质操作可共用 Key，工具专属说明由工具字典拥有。保持参数名、类型和真实业务限制来自同一数据。 |
| 错误、进度、取消 | [LocalError/fail](../../../src/tools/general/bounds.ts) 将两份文案塞入异常；[errorText](../../../src/tools/general/ui.tsx) 在 UI 选语言；[useJob](../../../src/tools/general/use-job.ts) 保存显示结果。Worker 并不相同，[File Hash](../../../src/tools/file-hash/hash.worker.ts) 回传 code，[URL & Base64](../../../src/tools/url-base64/codec.worker.ts) 回传结构化结果，[CSV / JSON](../../../src/tools/csv-json-converter/tabular-conversion.worker.ts) 回传 `zh/en`，[QR](../../../src/tools/qr-code-generator/verification/qr-scan.worker.ts) 只回传比对结果。 | 上屏错误用稳定码和白名单参数在消费者处翻译，保留取消、任务关联、安全的泛化错误。异常堆栈、内部分支码和浏览器原始异常留给诊断。进度比例和页数只在显示层格式化。 |
| 可访问文案与原语 | [FileDropzone](../../../src/ui/FileDropzone.tsx)、[FileTaskList](../../../src/ui/FileTaskList.tsx)、[ConfirmDialog](../../../src/ui/ConfirmDialog.tsx) 多由调用方传 label/status/错误说明。[TextEditor](../../../src/ui/text-editor/TextEditor.tsx) 将 ariaLabel 与 placeholder 传给 CodeMirror。[ToolboxDisclosure](../../../src/components/site/ToolboxDisclosure.astro)、[DocumentScrollDock](../../../src/components/site/DocumentScrollDock.astro)、[Toast](../../../src/ui/Toast.tsx) 有独立屏幕阅读、焦点与通知状态。 | 检查实际可访问树、工具提示、拖动提示、复制成功与失败、禁用原因、对话框标题、图库空态。Aria 引用 ID 仍由组件管理。若显式调用 CodeMirror 翻译扩展，只本地化原有编辑体验中暴露的短语，维持语言高亮资源边界。 |
| 格式化与复数 | [CalendarPanel](../../../src/ui/date-time/CalendarPanel.tsx) 当前 `zh-CN/en-US` 二选一且星期短名固定，周一开头由共享日历算法计算。[TimePanel](../../../src/ui/date-time/TimePanel.tsx) 各时间段含本地标签，底层仍用 ASCII 数值。[TimeStamp Core](../../../src/tools/timestamp-converter/core.ts) 已用 Intl 展示 UTC/本地/所选 IANA 时区。[Comic Page Organizer](../../../src/tools/comic-page-organizer/messages.ts) 手写 `imageCountOne` 和 `{number}`。 | 用显式 Intl locale、命名参数及复数类别处理显示。日期输入协议、周起始、时区/夏令时语义及数值精度与显示层分开验证。Code Image 的 Segmenter、QR 的 Event UTC 序列化、重名比较用固定语言规则的算法原样保留。 |
| 静态与法务 | [信息内容](../../../src/site/information-content.ts) 三种页面共用两地区内容，备案由 [compliance](../../../src/config/compliance.ts) 按地区提供。首页有 [编辑内容](../../../src/site/homepage-showcase.ts) 和 [合作内容](../../../src/site/home-community.ts) 的不同来源，部分按 `locale === 'zh'` 切换外部落地页。 | 把地区法规实体、链接目的、语言文案和英文技术名拆开，核对翻译后的事实与法律意义。装饰图片 `alt=""` 是有意空字符串。第三方许可证正文、备案号和原始品牌名属于原样数据。 |
| SVG、Canvas 与样例 | [Regex Railroad](../../../src/tools/regex-tester/Railroad.tsx) 同时放翻译后的图解词和原正则数据；[视频联系表](../../../src/tools/video-frame-extractor/sheet.ts) 绘制素材名称、尺寸和时间；[调色板](../../../src/tools/palette-extractor/render.ts) 绘制 HEX；[代码分享图](../../../src/tools/code-image-generator/render.ts) 和[图片水印](../../../src/tools/image-watermark/render.ts) 绘制用户文本。 | 区分创作界面词与真实导出数据。图解布局测试长译文，保护导出文件名、色值、协议字符串、用户原文和默认英文示例的字节语义。 |

以上涵盖 `locale === 'zh'`、`locale === 'en'`、固定 `Record<Locale,...>`、内联对象、字典、Worker、动态模板和独立用户界面。专门抽查的硬编码包括 `SiteLayout` 社交图 ALT、`CommunitySupport.astro` 的无障碍标题、`HomeHero.astro` 的英文空格拼接、`PrinciplesStory.astro` 的英语专用标题样式、`catalog-controller` 数据集二选一以及 `llmsText` 中英文语言标题。协议字符串和装饰符号按原语义目检，不能用字符语言检测自动判错。

## 资源与视觉基线

[ToolRuntime](../../../src/tools/ToolRuntime.tsx) 通过现有 `toolLoaders` 懒加载一款工具，错误和加载文案先由工具壳静态提供。[构建配置](../../../astro.config.mjs) 和 [构建守卫](../../../scripts/verify-build.mjs) 约束专属 JS、Worker、SCSS、许可证和 DEV 产物。当前 `messages.ts` 等双语模块可能直接进入消费方资源，换成九语时必须复核实际请求与模块所有权。对 Astro 纯静态文本无需增加客户端语言 Store。现有 ToolIntro/ToolGuide 静态 HTML，字典加载不得带入无关工具长文案。

`src/ui/` 的输入、工具提示和弹出层，与 [WorkbenchShell](../../../src/workbench/WorkbenchShell.tsx) 的状态不应因文字长度变化而重建。I18N-B 保存 zh/en 的现有截图与行为基线，尤其是 QR 沉浸式工作台、Canvas 全屏、表单/批量列表、目录横向工具栏、键盘焦点。后续语言用内容换行、菜单约束和 CJK 字形检查覆盖长文案，并保留现有 SCSS/theme 与动画规则。源码所见是本轮基线，浏览器对每种新增语言的验证留给相应实施阶段。
