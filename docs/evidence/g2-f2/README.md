# V0.8-G2-F2 Chromatic Foundation & Theme Palette

在 `c4a088032d97` 基线上，将 Soft Slate 和 Lavender 接入生产控件，并在 DEV Gallery 提供实际主题色实验。共享文件投放区恢复 2px 功能性虚线，内部滚动区采用统一的原生滚动条。

## 最终主题

基础色阶由 [调色板](../../../src/styles/_chromatic-palettes.scss) 定义，组件消费 [语义 Token](../../../src/styles/tokens.scss)。中性与强调色下列取值应用于两种外观。Header 和 Footer 保持深色基底，品牌橙仍为 `#C97849`。

| 职责 | Light | Dark |
| --- | --- | --- |
| 页面、工作区 | `#F7F7FA`、`#E8E9F0` | `#18191F`、`#1D1F27` |
| 普通、面板、浮层 | `#FCFCFD`、`#EEEFF4`、`#FCFCFD` | `#292B34`、`#22242C`、`#2B2D37` |
| 输入、浮层内输入、面板次要按钮 | `#FCFCFD`、`#EEEFF4`、`#FCFCFD` | `#191B22`、`#191B22`、`#30323D` |
| 正文、次要、辅助 | `#363844`、`#5B5E70`、`#64677C` | `#D4D5DF`、`#A8AABB`、`#9295A8` |
| 主操作、悬停、按下 | `#775CB0`、`#6953A1`、`#544181` | `#775CB0`、`#795EB2`、`#6953A1` |
| 选中底色、选中文字、强调文字 | `#EAE3F7`、`#6953A1`、`#6953A1` | `#3C334E`、`#C4B1E6`、`#B2A0DD` |
| 主操作文字 | `#FAF8FF` | `#F5F0FC` |

Soft Slate 共 12 阶。Lavender 50 至 950 依次为 `#F6F2FC`、`#EAE3F7`、`#D9CCF0`、`#C4B1E6`、`#AD96D7`、`#947BC5`、`#775CB0`、`#6953A1`、`#544181`、`#3C2E5C`、`#281F3D`。浅色辅助文字、深色主按钮悬停及浅色状态前景按常见宿主表面的对比度调整。浅灰面板上的次要按钮使用近白表面，白底浮层中的字段及次要操作采用柔和中性底色。

| 状态 | Light 底色 / 前景 | Dark 底色 / 前景 |
| --- | --- | --- |
| Positive | `#E4F2EB` / `#326953` | `#253B34` / `#83BCA7` |
| Info | `#E6EFF6` / `#32647E` | `#293B49` / `#8CAFC7` |
| Warning | `#F7EFDD` / `#7C5720` | `#40372B` / `#C8AB77` |
| Danger | `#F8E6E9` / `#9C4253` | `#432E37` / `#DC98A4` |

Toast 使用状态淡底和对应图标前景，字段错误使用危险淡底及关联提示。危险操作另用独立填充，Light 为 `#A34E60`、`#964356`、`#80364A`，Dark 为 `#9B4F66`、`#9E556A`、`#894158`，各对应常态、悬停、按下。

## 共享消费者与功能边界

- Button、选择控件、Slider、日期时间、Toast、文件交互、画布及工具控件复用语义色。旧 `support-lavender` 消费迁入通用 Accent，典型修正涵盖图片工具、二维码编辑反馈、SVG 与代码分享图的工具栏、UUID 和 Regex 的状态反馈。
- 品牌素材、二维码与图像作品、Code Image 创作主题、Markdown 原样导出、专业语法高亮和数据标记保留各自的颜色。JSON、CSV/JSON、SVG 源码及 Markdown 预览的专业高亮保留原色并独立于 UI Accent。SiteFooter 的独立下划线与首页和信息页的 editorial-link 配方保持各自所有权。
- [FileDropzone](../../../src/ui/FileDropzone.module.scss) 显式拥有默认中性虚线。拖入时使用 Accent 边界与选中淡底，键盘使用单层焦点，强制色彩使用系统反馈。JSON Formatter 紧凑导入移除了覆盖该边界的局部规则并补偿内边距。选择、拖放及文件校验继续由原有流程处理。
- [内部滚动](../../../src/styles/_scrollbars.scss) 采用 6px 纵横轨道、透明 Track 和 Corner、圆润中性滑块。Light 常态、悬停和拖动为 `#7D8094`、`#70748A`、`#626679`，Dark 为 `#808498`、`#888CA0`、`#9A9EB3`。标准 CSS 路径采用 `thin`，支持对应伪元素的 Chromium 使用细轨道及交互态，强制色彩交回系统。音频时间轴的 Shadow DOM scrollport 使用同一中性 Token 及标准滚动条属性。根文档的 DocumentScrollDock 及二维码的专用滚动交互保留。

## DEV Gallery

`/lab/ui/#tokens` 展示基础色阶、语义表面、四类状态、文字层级、真实组件与原几何展示。色块从当前计算样式取值，透明混合保留声明与计算差异，复制使用现有 Toast。Lavender、Ocean、Mint、Rose、Amber 复用根节点的 `data-color-theme`，对真实组件和 Portal 生效。离开色板恢复 Lavender，临时选择只存在于 DEV 画廊。`/lab/ui/#inputs` 另有实际 TextArea 和原生纵横滚动示例，与工具消费同一套 CSS。

Chromium 对五种强调色、两种外观、1280px 与 390px 共完成 20 组色板及真实组件验证。所测主按钮文字最低对比度为 4.57∶1，状态、品牌与滚动条色值在变换强调色时保持一致。测试另以约 4.5∶1 复核常用小字号文字组合，以 3∶1 复核功能性拖放边界、常见宿主上的滑块和键盘焦点。

画廊、Canvas、首页、目录、About 与八款工具共 22 个视图，以两种宽度和两种外观对照，共 88 组，页面均无横向溢出。文件投放区实测普通与紧凑尺寸，覆盖悬停、文件拖入、禁用和键盘焦点。TextArea 及 CodeMirror 实测原生滚动，纵横轨道均为 6px。Chromium 原生像素探针另核对最终滑块常态、悬停及实际拖动，并以合成触摸事件和强制色彩复核原生滚动机制。

前后画廊、Canvas、站点与代表工具截图存于 `.local/frontend-governance/g2-f2/`。代表文件包括 `palette-lavender-1280-light.png`、`palette-lavender-1280-dark.png`、`palette-ocean-1280-dark.png` 以及 `functional/` 中的拖放和滚动截图。原始色板数据为 `gallery-palettes.json`。

## 正式工具浏览器回归

Chromium 158 在 Global 英文 1280px 深色和 390px 浅色各完成七项实测。图片转换将 JPEG 转为 80×48 PNG，ZIP 创建并读回原始字节，标准二维码 URL 和 Wi-Fi PNG 以 jsQR 核对解码载荷与原始字节，代码分享图下载 PNG，Regex 检查混合文本及错误提示，时间戳检查 ISO 输出、Intl 与复制，UUID 下载 TXT。CN 中文 1280px 浅色复测图片转换，CN 英文 390px 深色复测两种二维码内容。16 组均验证正式消息投影与工作区，未捕获运行时异常或整页横向溢出。脚本报告和合成下载样本留在 `.local/frontend-governance/g2-f2/`。

## 工程与交付

- `pnpm check` 通过，739 个文件，0 错误、0 警告、0 提示。
- `pnpm i18n:check` 通过，17 个地区语言投影各 2,807 条消息，零英文回退。
- 全量 Vitest 在四工作进程下通过 172 份测试、2,056 项断言。定向对比度另行复查 22 项。
- `pnpm build:cn` 与 `pnpm build:global` 均通过。CN 2 语与 Global 15 语保留 29 款正式工具，发现 URL 分别为 68 和 510。生产 HTML 和 CSS 验证仅交付 Lavender，实验色板与 Gallery、Lab 隔离守卫通过，工具样式归属及 SEO 验证通过。
- 提交由 `git log -1 --format=%H -- docs/evidence/g2-f2/README.md` 定位。对应推送的运行结果见 [develop CI](https://github.com/librecosta/tool4furry/actions/workflows/ci.yml?query=branch%3Adevelop)。

浏览器范围为 Windows Chromium 与手机模拟视口。其他浏览器的标准滚动条回退及实体设备视觉仍待复核。
