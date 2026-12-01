# 首页与站点外壳 · 当前说明

静态首页、目录、信息页和工具页共用地区、语言、主题与品牌机制。29 款工具均为 CN / Global Published，两地区尚未生产部署。

## 模块与内容所有权

| 入口 | 所有者 |
| --- | --- |
| [首页模板](../src/pages/[...locale]/index.astro) | 五区 Astro 编排，不成为全站 React 应用 |
| [components/home](../src/components/home/) | Hero、精选、角色、社群/理念/图文故事及技术终章 |
| [catalog.ts](../src/site/catalog.ts) / [homepage-showcase.ts](../src/site/homepage-showcase.ts) | 精选顺序与展示投影 / 手工角色 toolIds、可替换本地素材与有效媒体检查 |
| [i18n/messages.ts](../src/i18n/messages.ts) | 按页面语种投影首页及站点文案 |
| [home-community.ts](../src/site/home-community.ts) | Region 决定 QQ 或 Discord，Locale 决定文案与 GoFurry 目录语言 |
| `components/home/*.module.scss` | Astro 首页几何、局部样式与既有动效时间轴；主题和 React 过渡边界见 [V0.9 样式基础](styling-foundation-v0.9.md) |

首页保留 `section#tools` 兼容锚点，Hero CTA 进入本地区当前语言的工具目录。`featuredToolIds` 依次列出 Image Converter、Image Resize & Crop、QR Code Generator 和 Image Compressor。`navigationToolIds` 列出 QR Code Generator 和 Code Image Generator。导航精选采用左侧分类、右侧结果的布局，左侧包含「浏览全部工具」「总精选」和六种创作身份。总精选显示全部可用的精选工具，身份分类沿用既有工具关联并从同一精选名单筛选。Astro、React 与 Canvas 导航共用数据投影、原生 details、真实链接和增强脚本。

首页六种创作身份继续使用 `getRoleShowcases()`、人工工具关联和登记插画。关联按地区与资格过滤并去重。插画 3:4 底对齐，手机隐藏，工具列表从左上按行排列。完整目录保留搜索、分类、身份筛选及分页。

## 品牌、Header、Footer 与主题

组件内部素材默认放在 `src/assets/`，通过静态导入参与构建；只有确实需要固定公开 URL 或原样分发的资源才放在 `public/`。工具像素 PNG、首页两张 AVIF 插画、社群图标/QQ 二维码及 Wavefield 海报分别归入 `tool-icons/`、`illustrations/`、`community/`、`visuals/`；`?url&no-inline` 保留字节并生成带哈希 URL，不在组件中检查 `public/` 文件是否存在。可选媒体未配置时仍不显示。

公开例外为品牌图形/横向字标和母版、OG、Favicon、字体/参考许可及 `/visuals/wavefield/NOTICE.txt`；自托管字体继续由现有 Fontsource CSS 导入。无引用的旧 Hero 装饰和与 PNG 字节相同的 Ko-fi `.ico` 副本已删除，测试夹具、历史证据与工具 Worker/WASM/局部 CSS/按需许可保持原位置。

六种创作身份现已接入批准的透明角色立绘：画师 / 山猫、调音师 / 鸣禽、开发者 / 狼、动画师 / 狐狸、运营 / 虎斑猫、工作室 / 狮子。原始 1086×1448 AVIF 位于 `src/assets/illustrations/roles/`，由 `roleShowcases.media` 静态导入，不重新编码；复用 portrait 入口完整显示、底对齐、空 alt、懒加载，取消该模式的底色和裁切，沿用手机隐藏策略。身份与工具关联、调音师/工作室空状态保持不变。

本次迁移验证（2026-11-03）：`pnpm check` 零诊断，7 文件 / 82 项定向测试及 CN/Global 各一次正式构建与产物守卫通过。真实 Chromium 检查 CN 中文亮色、Global 英文暗色的静态首页/工具箱，海报、全部工具图标、社群图片及插画正常；每地区 22 个迁移素材各仅一份且与原件 SHA-256 一致，10 个固定公开资源保持原字节，旧路径返回 404。没有运行全量测试矩阵或部署。

- 已审核 [双兽首 Master](../public/brand/tool4furry-symbol.svg) 保留路径、两眼与负空间；Header/Footer/React 导航使用一个图形和一份字标，不重绘、不重复名称。正式横向字标为路径，Favicon 使用 ICO/PNG。源稿、正式 OG、字体和授权见 [视觉说明](visual-foundation.md)。
- Astro 静态导航与 React ToolPageFrame 共用 SCSS Modules、原生 Token 与控制语义，普通工具只出现一个产品导航；Canvas 保留浮动入口。移动端保留非交互账户位，隐藏顶部 GitHub；不伪造登录。
- 精选面板保持原生 details、真实工具链接、Hover/Click/键盘与安全退出；现有面板/Chevron/主题揭幕时长以导航样式和控制脚本为准，不为文档治理改动。
- Footer 是静态三段品牌/GitHub、真实分组链接、法务/许可/版权。合规行位于最终版权行上方，CN ICP/公安左右展示与窄屏换行由 [compliance.ts](../src/config/compliance.ts) 控制；仅 CN DEV 可显示明确位置提示，生产只显示真实配置，Global 不继承中国备案。不编造许可或不存在的页面。
- 根主题为现有 Neutral Light / GoFurry Dark，完整 CSS Variables 主题、默认 Dark，head 同步恢复手动偏好。当前语言/外观状态与实际一致，存储不可用仍可本页切换，跨标签同步。语言切换保持同源。共享语言菜单提供地区切换，Footer 地区外链可携带受控的一次性主题信息。页面使用现有局部主题机制。
- 全站双侧 CSS 点阵固定在视口而非随文档移动；Canvas/沉浸 Lab 排除，Hero/导航/Footer 保留自身背景，不随局部任务重做。

Footer 唯一例外是 [目录工作台](site-tools.md)：固定视口，无 Footer/合规行/文档滚动球。Canvas 保留完整视口，Footer 位于其后正常文档流。

## 五区视觉与渐进增强

1. **Hero**：审核文案/五层 CSS Reveal、固定 Tag Wavefield v1.0.0 移植与真实 AVIF poster。GPU 首帧成功才淡入；不支持、初始化失败/丢设备、Reduced Motion/Save-Data 等按既有策略静态降级。静态/动态裁切共锚点，手机最小尺度后裁切；每次完整进入一个安全随机 Seed，resize/主题/恢复不重抽，提交有上限。`src/visuals/wavefield/` 与旧 HSN-1 Lab 无依赖。
2. **精选与角色**：真实 Registry 条目；29 款工具的 58 张透明像素 PNG 位于 `src/assets/tool-icons/`，原字节静态导入，由 `tool-icons.ts` / `getToolIcon()` 统一映射。首页、角色工具入口、目录和导航复用，未知 ID 保留 Phosphor 四宫格回退。身份图标仍为原设计，不对工具 PNG 做主题着色或加底板。素材规范与既有原始 Prompt 见 [Pixel Icon V1](visual/tool-icon-prompts.md)。无封面带、假工具或无意义几何占位。
3. **社群与理念**：CN 显示 QQ，Global 显示 Discord，两地区均显示 Telegram 和 GoFurry 目录卡片。GoFurry 使用[指定的原版图标](https://github.com/librecosta/gofurry/blob/develop/apps/web/public/brand/gofurry-favicon.png)，按语言直达中文或英文目录。三栏标题嵌入封顶线，01/02/03、环绕图标正文、桌面斜线/单列隐藏，不新增账户/支付功能。
4. **图文故事**：两张 Luminous 5:4 原始 AVIF，柔边矩形且不可原生拖动；大屏并排共享标题/正文/链接基线，中屏交错，手机文字优先。双语文案与链接由维护者冻结。
5. **技术与工程**：现有顶部对齐 35:65 双栏、英文标题局部字号、中文英文副标题、两段正文及唯一 GitHub 链接；桌面链接在左，手机「标题→正文→链接」。局部实/虚线角标及现有 Reveal 保持，不恢复旧占位图或三个链接。

具体像素/时间以源码与测试为准；历史中未覆盖后续微调的数值不能当作当前指令。Pillars、Stories、Principles 的一次性 IO 分别负责自己的区域：成功注册后才将视口下方内容 pending，进入后解除观察；静态/无 JS/不支持/Reduced Motion/已可见恢复直接显示，提前焦点、异常或 pagehide 收束。不能等待 JS 才生成文本或用隐藏整页掩盖初始化。

## 脚本、SEO 与资源审计

普通静态页只有三个精确审核的执行脚本：head `t4f-appearance`，body `t4f-navigation`、`t4f-document-scroll`。首页仅额外允许三个独立 Reveal 内联脚本 `t4f-home-pillars` / `t4f-home-stories` / `t4f-home-principles` 和一个独立 Wavefield 增强模块；目录单独允许一个 route-local controller 替代文档滚动增强。精确数量、顺序、源码与页面例外以 [verify-build.mjs](../scripts/verify-build.mjs) 为准，不删除守卫放行新脚本。无首页 Island、无无关 JS bundle/preload。

`application/ld+json` 为静态数据：仅各地区默认语言根首页一个最小 WebSite，URL 从 Region 生成；不放进执行脚本计数，也不扩大到软件/评分/FAQ 等类型。可索引页用同地区 self-canonical、本地区已发布语言的绝对 hreflang、真实页面 Title/Description 的 OG 及品牌 PNG；noindex 不推广。robots、Sitemap、security、llms 由 [discovery.ts](../src/site/discovery.ts) 等现有静态端点生成，仅列公开页面。

DocumentScrollDock 只控制根文档，复用 `scroll-metrics.js`；Footer 可见/模态打开时让位，Canvas/Lab/目录排除。动效沿用 [TuneShape Pixel Scroll Orb](https://github.com/gofurry/TuneShape/tree/06c1fd3bddf8ff0eddd1b443dc295d0fc9ec71ca/effects/examples/pixel-scroll-orb) 的显隐、随机像素粒子和 400 ms 回顶，保留[上游 MIT 许可](../public/licenses/tuneshape.txt)。滚轮、触控和滚动键可以打断回顶。开启减少动态效果时，显隐和回顶即时完成，粒子保持隐藏。

验证入口：[homepage-showcase](../tests/homepage-showcase.test.ts)、[home-community](../tests/home-community.test.ts)、[appearance-controller](../tests/appearance-controller.test.mjs)、[navigation-disclosure](../tests/navigation-disclosure.test.mjs)、三个 Reveal 测试、主题/对比度/品牌/合规/发现测试，以及实际产物守卫。该入口不代表本轮重新执行所有验收。

## 历史与未验项

[完整 V0.3–V0.6 历史](history/site-homepage-v0.3-v0.6.md) 保留设计纠偏、审核来源、当时动效/素材参数、浏览器验收和旧 SEO/零脚本状态。当前搜索平台、真实域名 HTTPS/CDN、外部邀请/二维码实际加入及移动/跨浏览器覆盖不能从本地静态构建推定，仍需对应环境人工确认。
