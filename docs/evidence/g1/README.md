# V0.8-G1 Shared Visual Foundation

基于 [G0 审计](../../research/frontend-governance/README.md)和维护者确认的 Gallery 原型。生产工具首批接入范围为图片转换、批量文件重命名、SVG 转换和代码分享图。

## 共享控件与样式

| 基础 | 本轮实际接入 |
| --- | --- |
| [SegmentedControl](../../../src/ui/SegmentedControl.tsx) | 图片转换和批量文件重命名的 Quick / Advanced 由同一受控按钮组驱动。沿用 `aria-pressed` 和原生 Tab、Space、Enter。常规 44 px 和紧凑 36 px 高度来自两个密度 Token。 |
| [Selection 配方](../../../src/ui/_selection.scss) | 表面、圆角、选中和过渡由共享 Sass 提供。Gallery 的 Tabs 与 Radio Group 由 Base UI 管理面板和互斥选择语义。已有其他工具的分段调用继续使用现有类名。 |
| [Button](../../../src/ui/Button.tsx) | `field` 外观用于 SVG 与代码分享图的字段动作。SVG 转换的替换、矢量化和取消，以及代码分享图的导入、背景图片和拖动定位保留原交互。选择状态沿用原有 Lavender 文本、下划线和边框。 |
| [Workbench 配方](../../../src/styles/_workbench-recipes.scss) | 表单参数、通用工具和 Gallery 共用无边框面板、区标题、字段间距和换行工具栏。ConfirmDialog 操作行复用换行与间距。 |
| [浮层表面](../../../src/styles/_overlay-surface.scss) | 菜单、ConfirmDialog、SelectField 与日期时间控件共用表面、文字和阴影。ConfirmDialog 和 FilePreviewDialog 使用现有 300 ms 模态淡入淡出，减少动态效果时为 0 ms。 |
| [链接动效](../../../src/styles/_editorial-link.scss) | 首页精选、开发原则、身份展示、三项支柱、工作流与 InformationPage 共用 180 ms 左端收缩下划线。SiteFooter 延用维护者确认的独立下划线。 |
| [色盘与 MIT 通知](../../../src/ui/color-picker/) | 取色工具、色彩对比、图片水印和二维码直接引用共享样式和完整 `react-colorful` 通知。各工具继续拥有颜色编辑与应用流程。 |

## Gallery

双栏分类布局沿用站点 DEV Header 和主题。中英文入口为 `http://127.0.0.1:4321/lab/ui/` 和 `http://127.0.0.1:4322/lab/ui/`。默认展示 Selection，Hash 可直接打开分类。窄屏分类横向滚动，示例改为单列。源码链接、最小用法和实际工具入口由各示例就地提供。

真实组件覆盖 Token、排版、动效、按钮、选择、输入、色盘、浮层、文件及反馈。工作区示例链接 Form、Batch、Canvas Lab 及使用共享 TextWorkbench 的文本清理工具。文件示例使用本地 TXT，可查看进度、预览及下载原始文件。

## Chromium 与下载

- Windows Chromium 158 检查了英文 1280 px 浅色、390 px 深色和简中 1280 px 深色。遍历 11 个分类，验证 Hash 与返回、分段组、Tabs、Radio、表单校验、日期时间弹层、HEX 值以及本地 TXT 的预览与下载一致。手机模拟视口验证了嵌套浮层的逐层 Escape、焦点恢复和减少动态效果，320 px 复验了无页面级溢出和文件任务的重试及进度。
- Gallery 代表截图存于本地证据目录，包括 `vite-gallery-selection-light-1280.jpg`、`vite-gallery-selection-dark-390.jpg`、`vite-gallery-inputs-light-1280.jpg` 和 `vite-gallery-overlays-dark-390.jpg`。此批使用隔离 Vite 产物加载同一 LabRuntime、真实站点外壳及共享控件。
- 图片转换在 1280 px 浅色视口通过键盘切到高级模式，生成并下载 80 × 48 PNG，验过签名和尺寸。批量重命名在 390 px 深色视口切换模式后保留序号配置，下载 ZIP 并逐个验过文件名及原始字节。
- SVG 转换与代码分享图分别在英文桌面及德语 390 px 的 Global 静态产物内导出。两者 PNG 尺寸分别为 48 × 32 与 972 × 734，文件签名正确。共 24 组 Chromium 计算样式对照覆盖两款工具及六个链接消费者的主要状态，结果与 G0 对照一致。
- 测试脚本、原始记录、实际下载文件与代表截图留在忽略目录 `.local/frontend-governance/g1/`。

## 工程验证

- `pnpm check` 通过，0 errors、0 warnings、0 hints。
- `pnpm i18n:check` 通过。正式语言投影各 2,817 个消息 Key，0 英文 fallback。
- 25 个定向测试文件共 308 项通过，覆盖 UI、布局、精确时间、发布投影及工具行为。
- `pnpm build:cn` 与 `pnpm build:global` 通过。CN 验证 68 个正式发现 URL，Global 验证 510 个。
- CN 与 Global 共 493 个工具详情页的首屏样式归属全部匹配。Chromium 冷加载实测中，分段样式由两款迁移工具加载，色盘样式由四款色盘工具加载，首页、目录及时间戳转换均无这两项请求。
- 正式产物守卫检查路由、发现文件及实际 Vite 模块和资产。Gallery 与各 Lab 示例资源仅用于 DEV。
- CI 由此次 `develop` 推送触发，使用 [现有 GitHub Actions 工作流](https://github.com/librecosta/tool4furry/actions/workflows/ci.yml?query=branch%3Adevelop)。

## G2 迁移边界

后续可核对 ZIP、音频、图片压缩和文本工具中仍直接使用表单分段类的消费者。UUID、Regex 与二维码保有实际内容 Tabs，Comic 的互斥选项保有 Radio 语义。SVG、Canvas 与其他专业编辑器的尺寸和独立操作保留在各工具。相关源清单见 [G0 组件清单](../../research/frontend-governance/component-inventory.md)。
