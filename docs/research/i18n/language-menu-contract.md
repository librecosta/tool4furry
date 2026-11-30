# 语言菜单契约

I18N-B 使用一个 LanguageMenu 组件为 CN、Global 和现有工具导航提供语言与站点切换。维护者附图用于确认交互与布局。图中的九项表示 Global 的目标范围。实际菜单从当前地区的正式语言集合生成。

## LibreCosta Website 参考审计

在本地只读 Git 对象中核对 `master` 的 `1ed8ff06f207bf60ed32e72263e2c48b8a62077a`。

| 实际源码 | 观察与采用范围 |
| --- | --- |
| `locale-contract.ts`、`publication-catalog.ts`、`publication-config.ts` | Locale 与地区配置分开。CN 发布 `zh/en`，默认 `zh`。INTL 发布六种，默认 `en`。`pagePath` 按逻辑页面、地区和语言出链接，默认语言无前缀。发布解析验证地区、HTTPS Origin、重复语言和已审阅文案，默认语言尚未发布时视作预览。采用数据投影和资格校验思路。 |
| `LocaleProvider.tsx`、`content.ts`、`copy/` | React Context 提供当前语言、地区与内容。各语言按同一 `SiteCopy` 类型编写，`verifyLocaleCopy` 递归检查已存在的值，`reviewedContentLocales` 取自当前注册语言。Tool4Furry 需要独立的审阅记录、缺失键与回退统计，菜单只接收当前页所需数据。 |
| `LanguageMenu.tsx`、`language-menu.module.css` | 从本地区已发布语言生成单列。本地名称有 `lang`，当前项有选态和勾号，地区链接独立分隔。另一地区支持当前语言时保留语言，否则选择目标默认语言并显示提示。选项可同逻辑页面导航。采用同页导航、焦点与动效行为，样式由 Tool4Furry 自身主题提供。 |
| `seo.ts`、`scripts/verify-publication.mjs` | 官网按语言指定规范网址归属，`zh` 归 CN，其余归 INTL，`x-default` 指向同逻辑页面的 INTL 英语。校验器检查静态页集合、`lang`、元数据及本地链接。官网 Sitemap 仅列该地区拥有的规范网址，XML 中没有语言替代项。Tool4Furry 的跨域索引关系由独立 SEO 契约计算。 |

官网菜单在外部 pointerdown 或焦点离开时关闭，Escape 关闭并返回触发器。方向键可以从关闭状态展开并聚焦首尾，打开后循环移动，Home/End 跳至首尾。地区项也参与选项序列。关闭时面板有 inert 和 aria-hidden。Motion 实际使用面板 400 ms、条目 312 ms 与按项延迟，面板入场含短距离位移、轻微缩放和淡入，系统 reduced-motion 或组件 reduced 使时长和延迟为零。官网同时提供可选的 `onLocaleChange` 模式，正常页面使用 Next Link，`prefetch={false}`。Tool4Furry 使用静态锚点，页面语言由 URL 决定。本轮复核源码和既有测试记录。官网记录中的 Chrome 结果属于当时的参照版本。 [菜单源码](https://github.com/librecosta/website/blob/1ed8ff06f207bf60ed32e72263e2c48b8a62077a/src/site/LanguageMenu.tsx) · [路由说明](https://github.com/librecosta/website/blob/1ed8ff06f207bf60ed32e72263e2c48b8a62077a/docs/publication-routing.md) · [构建审计](https://github.com/librecosta/website/blob/1ed8ff06f207bf60ed32e72263e2c48b8a62077a/scripts/verify-publication.mjs) · [官网历史验收](https://github.com/librecosta/website/blob/1ed8ff06f207bf60ed32e72263e2c48b8a62077a/docs/localization-review.md)

## Tool4Furry 挂载与视觉

- 保留导航原有槽位，触发器显示本地化的可访问名称、当前缩写和 Chevron。缩写按注册表显示「中」「EN」「繁」「JA」「KO」「ES」「PT」「DE」「FR」。菜单内显示各语言本地名称。当前项使用 Tool4Furry 选中背景和勾选，地区入口在底部分隔。遵循现有 Light/Dark、品牌字体、焦点对比度、间距和圆角。国旗、官网音效及仪表式样式不进入此组件。
- 以共同的 `LanguageMenu.tsx` 和 SCSS Module 渲染一份结构，由 `NavigationControls.astro` 静态渲染，`NavigationControls.tsx` 在既有工具运行时使用相同组件。现有 `ToolPageFrame` 的画布导航继续通过 Base UI 溢出 Popover 使用同一内容。当前的切站入口在 `SiteFooter.astro`，页脚保留入口时复用同一个路由投影。工具和 Lab 的 `navigation` 由页面层组装并传入，菜单渲染层只消费投影数据。
- 首选原生 `details/summary` 与链接，沿用 Featured Tools 已验证的公开导航增强入口 `t4f-navigation` 处理高级键盘和关闭交互。无 JavaScript 时，原生展开与链接仍可使用。复用官网的短位移、淡入、Chevron 旋转与按项过渡的动效思路，采用现有 SCSS 及最小事件逻辑实现。新增行为纳入现有精确脚本审计。静态页维持无全局 React hydration。Next 路由运行时、`LocaleProvider`、音效和场景均留在参考项目。
- 单列向触发器内侧对齐，宽度受视口和安全区约束，九项及地区入口在矮屏可垂直滚动。字号放大、长文案换行和目标语言不可用提示都应保持完整可读。面板只影响自身定位及滚动，不重排工具工作区。为工具导航的嵌套 Popover 检查裁切、层级、打开顺序和 Escape。

## 链接与导航回退

| 用户操作 | 投影规则 |
| --- | --- |
| 查看当前语言 | 选中项使用 `aria-current="true"`，另有可见勾选。同语言激活关闭面板并保留页面。 |
| 同站切换 | 只呈现当前地区正式语言的真实同源 URL。按页面身份保留首页、目录、信息页或工具 slug。公开页面缺少真实对应语言页时，省略该条目并由静态资格守卫暴露异常。 |
| 切换站点且目标支持当前语言 | 目标地区使用同一语言的同一逻辑页面。CN 与 Global 的默认语言自动去前缀。 |
| 目标地区不支持当前语言 | 选择目标默认语言。可见提示与辅助技术说明包含目标语言本地名称，例如「将以简体中文打开」。 |
| 目标地区缺少对应工具 | 回退到目标语言的工具目录，并说明目标为目录。地区或语言也不可用时按目标默认语言规则处理。 |
| 测试或未知地址 | DEV 允许同地区已存在的 Draft 工具页以本站实际可用的正式语言切换。跨地区仅查公开页面资格。404/Lab/无效地址的导航兜底进入目标工具目录，不曝光测试路由。 |

同源导航例子为 CN `/tools/uuid-generator/` → `/en/tools/uuid-generator/`。Global 将来发布日语后，从 `/ja/tools/uuid-generator/` 切至 CN 时使用 `https://tool4furry.cn/tools/uuid-generator/`，并提示目标中文。跨域回退目的地由页面身份与目标地区静态路由生成。用户的文件、文本、密码、作品、来源路径、查询参数和 fragment 均不携带。语言由路径解析，IP、Accept-Language 和浏览器语言均不触发重定向。导航回退与 SEO 替代关系分别计算，目录回退地址从 hreflang 排除。 [地区与语言](locale-region-contract.md) · [国际 SEO](international-seo.md)

## 交互与可访问性

使用 disclosure 导航语义和真实链接，通过原生展开状态给辅助技术传递开合关系。显示的语言项和站点项按视觉顺序接受 Tab / Shift+Tab，语言项本地名称使用目标语言的 `lang`，目标链接使用目标的 `hreflang`。装饰性 Chevron、勾号和外链箭头对读屏隐藏，文字负责说明当前语言和链接目的。键盘焦点保持可见。 [W3C Disclosure Navigation 示例](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)

| 输入 | 预期 |
| --- | --- |
| 点击、Enter / Space（触发器） | 切换展开状态。打开后可 Tab 到首个选项，按原生语义激活链接。 |
| ↑ / ↓、Home / End | 关闭时仅 ↑/↓ 打开并聚焦末项/首项。打开时上下循环，Home/End 跳首尾，滚动跟随键盘焦点。保留普通 Tab 导航。 |
| Escape | 关闭当前语言面板并归焦触发器。若嵌在画布导航溢出层中，首次 Escape 先关闭内层。 |
| 点击外部或 Tab 离开 | 面板关闭，焦点留在用户选择的下一位置。关闭或淡出期间面板链接不接受焦点或点击。 |
| reduced-motion | Chevron 和面板以即时状态切换，无延迟。 |

I18N-B 验收包含当前两地区双语、静态输出与禁用 JavaScript、主题和键盘全流程、点击外部、焦点复位、屏幕阅读器名称、嵌套 Popover、320/390 px 与桌面视口、长标签和九项纯测试数据。生产静态守卫验证本地区菜单的语言及实际链接与 Registry 投影一致。候选测试数据与 Draft 不进入正式菜单或发现体系。

## I18N-B 实现

Astro 静态导航和 React 工具导航共用一个原生披露组件。构建侧生成当前页面的本地化无障碍名称、语言选项及站点回退提示，再将结果传给组件。Canvas 工作区沿用已有的溢出浮层，语言菜单在其中复用同一份组件。 [语言菜单](../../../src/components/site/LanguageMenu.tsx) · [页面语言投影](../../../src/site/language.ts)

静态页面通过原生披露和链接提供基础导航。共享增强脚本负责方向键、焦点、视口内定位和退场状态。退场开始时链接立即退出键盘和指针交互。点击地区链接直接导航至静态投影的 HTTPS 目标。目录筛选、查询和片段留在来源页面。 [导航增强](../../../src/styles/navigation-disclosure.js) · [交互测试](../../../tests/navigation-disclosure.test.mjs)

## 上游许可

官网原始代码按 BSD 3-Clause 发布，菜单源码明确标注其动效轨道派生自 TuneShape Dropdown Menu。官网随附完整 MIT 文本，版权为 `Copyright (c) 2026 TuneShape contributors`。已对照 TuneShape `abc0b5c2d8db8cc39e61e9cc255fadf9b6d5d0d2` 的 MIT 许可证。官网当前文件未固定 TuneShape 动效所取的原始上游提交，该哈希仅用于许可证核对。如 I18N-B 采用实际代码或转写其动画轨道，保留源文件归属注释、完整 MIT 和来源链接，纳入项目现有第三方许可分发清单。复制官网原创源码时一并保留其 BSD-3-Clause 声明。I18N-A 只记录设计依据。 [官网许可声明](https://github.com/librecosta/website/blob/1ed8ff06f207bf60ed32e72263e2c48b8a62077a/LICENSE-STATEMENT.md) · [官网所附 TuneShape MIT](https://github.com/librecosta/website/blob/1ed8ff06f207bf60ed32e72263e2c48b8a62077a/public/License/tuneshape-dropdown.txt) · [TuneShape 上游许可证](https://github.com/orocoa/TuneShape/blob/abc0b5c2d8db8cc39e61e9cc255fadf9b6d5d0d2/LICENSE)

I18N-B 以官网作为交互与结构参考，使用 Tool4Furry 的原生披露增强及独立编写的 SCSS 动画。 [菜单样式](../../../src/components/site/LanguageMenu.module.scss)
