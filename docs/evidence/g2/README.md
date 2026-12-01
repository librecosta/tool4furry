# V0.8-G2 Workbench & Tool Convergence

以 `develop@e09b8ae7c887`、[G0 源码与视觉审计](../../research/frontend-governance/README.md)及 [G1 共享视觉基础](../g1/README.md)为对照。核对了 29 款工具，25 个工具目录有调用或样式变更。CN 提供两语，Global 提供十五语，两区均有 29 款正式工具。

## 共享实现

- [SegmentedControl](../../../src/ui/SegmentedControl.tsx)与[选择配方](../../../src/ui/selection.module.scss)服务 21 款工具的按压选项和相同视觉的 Tabs、Radio。普通和紧凑密度继续为 44 px 和 36 px。文本类原有 Button 按下反馈由 `buttonFeedback` 保留，UUID 等专业控件可以通过 `unstyled` 保留局部尺寸和选中反馈。Tab、Space、Enter 仍由原生按压按钮处理。QR 选项行在调用方拦截重复选中。
- 退役表单样式的 `segmented`、`segment`、`segmentSelected` 和 CSV、JSON、URL、时间戳、字幕、SVG、UUID 的局部选择包装。Comic 归档 Radio 和 QR 模式 Tabs 直接复用视觉类，专用键盘、禁用和面板生命周期继续由原组件负责。
- [图像工作区样式](../../../src/tools/image/image-workbench.module.scss)拥有五款图像工具复用的字段表面、输出提示和任务状态。图片转换专属的质量与导出控件继续使用自身样式。PDF 拆分与图片转 PDF 共用三按钮配方并保留各自原间距。
- [共享色盘](../../../src/ui/color-picker/HexColorPicker.tsx)由取色、色彩对比、图片水印和二维码消费。外部 HEX / RGB 字段、触发器、应用与取消、即时生效和作品颜色均由各调用方管理。完整 MIT 通知随既有交付路径保留。
- 使用现有 Sass 配方整理实际相同的区标题、面板、可换行工具栏和浮层表面。仅为面板增加可选内边距。表面复用保留位置、尺寸、Portal 和焦点逻辑。首页、双栏导航、语言菜单、信息页和 Footer 的源码未参与改动，Footer 的独立 Hover 配方继续使用。
- 核对直接引用、样式属性、动态入口、测试和 DEV 示例后，清理了旧通用文本工作区、无消费者的文件行包装及其十条共享消息和样式，以及图片裁切、漫画和取色的未用类。PDF 合并仍使用通用的文件行数据类型。现行使用说明见 [UI 原语与 DEV Gallery](../../ui-primitives.md)。

## 29 款工具核对

| 工具 | 共享治理与保留的交互 |
| --- | --- |
| Image Converter | 继续消费分段、文件任务及对比预览，移出图像公共样式，保留质量控件与交付。 |
| Image Resize & Crop | 参数模式接入分段，批量说明和底色字段复用图像配方，单图裁切与批量视图各自管理。 |
| Palette Extractor | 接入共享色盘与浮层表面，保留图片采样、手动添加和画板编排。 |
| Image Compressor | 模式、强度和高级策略接入分段，复用图像行状态，保留目标大小约束和逐图任务。 |
| Comic Page Organizer | 模式和质量接入分段，归档格式保留 Radio 和方向键，拖动排序与分页预览由工具处理。 |
| Image Watermark | 模式、行状态及色盘复用，保留作品构图及调色草稿事务。 |
| EXIF Metadata | 复用文件投放、列表和预览，现有操作组使用 Sass 工具栏配方，元数据结果按工具展示。 |
| PDF Merge | 已使用文件投放和预览基础。可排序文件行和合并状态具有独立用途。 |
| PDF Split | 预览沿用共享媒体组件，复用 PDF 操作组三列配方，保留页范围与缩略图导航。 |
| Images to PDF | 投放和预览继续复用，操作组复用 PDF 配方，图片排序及页面构图保留。 |
| ZIP Manager | 创建和打开接入分段，保留忙态禁用、活动任务保护和归档路径树。 |
| Batch File Renamer | G1 已接入分段和公共工作区，保留命名预览及原始文件字节。 |
| File Hash | 继续使用 FileTaskList 样式和 FieldFrame。比较尾缀、选中文件及哈希反馈保留局部组合。 |
| Text Cleaner | 模式接入分段，保留共享文本工作区、原有规则及下载。 |
| Text Diff | 差异视图接入分段，结果面板和工具栏共享配方，保留专业结果行及虚拟滚动。 |
| Subtitle Tools | 模式、格式和移位方向接入分段，保留 Cue 导航和编辑器。 |
| JSON Formatter | 模式、格式、结果视图和缩进接入分段，保留 38 px 局部尺寸、树、编辑器和语言扩展。 |
| URL & Base64 | 全部参数分段直接复用，保留窄屏换行、草稿和工作区。 |
| Timestamp Converter | 模式和日期设置使用分段及工具栏配方，保留日期选择、精确时间、时区和草稿。 |
| QR Code Generator | 参数行复用分段，2D / AI 仍为 Tabs，色盘与浮层样式复用，SP1 等全部创意风格、ECC、轮播和非阻断验码沿用原流程。 |
| Color Contrast | 共享色盘与浮层表面，保留对比数据、输入事务及颜色格式。 |
| Audio Trimmer | 裁切模式复用分段，波形、区间和音频输出保持工具所有权。 |
| Markdown Editor | 现有公共图标按钮、菜单和对话框样式适用。带 Tooltip 的图标视图组、联动编辑器及原样导出 CSS 保留。 |
| Video Frame Extractor | 提取模式复用选择行为，浮层复用表面，保留时间轴、帧导航和画廊。 |
| CSV / JSON Converter | 紧凑分段与关闭图标共用组件，工具栏和浮层共用配方，双轴分页及完整单元格继续由工具管理。 |
| Code Image Generator | 编辑与预览复用选择行为，继续使用字段按钮和工具栏配方，保留作品 Radio、预览舞台与导出浮层细节。 |
| SVG Converter | 删除局部 Choice，专业预览和输出参数接入分段，保留紧凑尺寸及分栏操作。 |
| Regex Tester | 解释与轨道图复用选择行为，工具栏和浮层使用现有配方，结果 Tabs、捕获组和专业色彩继续独立。 |
| UUID Generator | 参数选择复用受控分段，保留 32 px 专业配方、真实 Tabs、UUID 字段和交付。 |

## DEV Gallery

`/lab/ui/` 的分类和页面结构沿用 G1。选择示例覆盖紧凑按钮反馈以及 Tabs 与 Radio 的区别，链接新增的生产消费者。色盘示例使用生产色盘主体。工作区示例以真实设置面板、标题行、分段、可换行操作区和状态反馈组成，原有 Form、Batch、Canvas 与文本工作区入口继续可达。

真实 DEV 使用固定端口 4321 / 4322 与 Node 22.23.5。Chromium 在 1280 px 浅色遍历全部 11 个分类，操作共享分段、Tabs、Radio、面板预览和复位，校验 CJK 输入与 TXT 实际下载。390 px 深色确认嵌套浮层分别响应 Escape、恢复焦点，Reduced Motion 为 0 秒。320 px 核对工作台链接、禁用、按压、文件重试及进度。CN 中文深色复核选择、Token 与排版。记录见 `.local/frontend-governance/g2/gallery-chromium.json`，桌面选择和工作区截图分别为 `gallery-selection-light-1280.jpg` 和 `gallery-workbench-light-1280.jpg`。

## Chromium 交互与实际输出

- 使用隔离的本地静态 HTTP 服务加载正式 CN 与 Global 产物，对照相同浏览器条件下的 G1 产物。原始记录、截图及合成测试输出归档于 `.local/frontend-governance/g2/`。
- CN 英文的 SVG、UUID、Regex、代码分享图在 1280 px 浅色、390 px 深色及 320 px 浅色的 12 组检查中，与基线计算样式一致。通过键盘切换选项，SVG 下载 48 × 32 PNG，UUID 下载并校验标准格式 TXT，代码分享图的 Radio 及弹层关闭恢复焦点。
- 水印切换模式保留已应用 HEX，实际输出 80 × 48 PNG。漫画的方向键切换归档格式后输出双页 PDF，ZIP 内的两个原文件字节与输入一致。图片转 PDF 和 PDF 拆分在 390 px 分别输出两页与一页。色彩对比的色盘颜色可经方向键调整，Escape 返回触发器。

- Global 英文 1280 px 浅色遍历 29 款工作台，390 px 深色抽查 20 款，德文 320 px 浅色抽查 6 款。CN 英文 1280 px 也遍历全部 29 款。工作台均成功挂载，检查范围内无运行时异常、资源失败或整页横向溢出。两区专业工具各 12 组、1,404 个计算样式和几何值逐项与 G1 一致。
- Global 完成 17 组桌面和 6 组手机视口实际操作。检查包括 JPEG 转 PNG、PNG 压缩与比例缩放、PDF 合并页序、ZIP 创建与选择导出、原字节保留、JSON 与 CSV Unicode、URL 与 Base64 文本、Regex 错误提示、时间戳显示、UUID TXT、代码分享图及 SVG 渲染、48 kHz WAV 裁剪与视频帧 PNG。CN 与 Global 的二维码标准 URL 与 Wi-Fi PNG 经 jsQR 校验解码文本和字节，Wi-Fi 重复选中保留明文显示状态。
- 对照截取的 55 组 Global 界面中，51 组在灰度差大于 16 的阈值下无像素差异。其余四组的差异来自 UUID 随机输出与桌面 QR 的异步验码状态。可见选项的尺寸、位置、字体、颜色及边界样式均一致。原始对照见 `.local/frontend-governance/g2/final/comparison.json`。
- About 页 Footer 在普通动效 220 ms 与 Reduced Motion 0 ms 均与 G1 的计算样式一致。

## 工程与正式资源

- `pnpm check` 检查 738 个文件，0 错误、0 警告、0 提示。`pnpm i18n:check` 校验全部 17 个地区语言投影，每个 2,807 个消息、零英文回退，旧 `tr()` 调用为零。
- `pnpm test --maxWorkers=5` 通过 172 个测试文件、2,052 项，覆盖受控分段按压、禁用、重复选中、QR Wi-Fi 以及水印提示所用的样式所有权。
- `pnpm build:cn` 产出 58 个工具详情及 68 条正式发现 URL，`pnpm build:global` 对应 435 个及 510 条。静态 HTML 的 493 个工具详情页逐页核对样式归属，零差异。双区各 31 页的真实冷加载请求核对通过，包括首页、目录及全部工具。共享图像样式、分段和色盘只进入消费者链路。CodeMirror、媒体 Worker、WASM 与创意素材选择器继续按需加载，Gallery 和 Lab 仍隔离。
- G2 检查使用 Chromium 158 的桌面和手机模拟视口。320 px 为代表页覆盖。Firefox、Safari 和实体设备细节沿用现有验收范围，创意二维码识别仍受设计及设备影响。

提交通过 `git log -1 --format=%H -- docs/evidence/g2/README.md` 定位。推送后的实际运行结论以该提交对应的 [GitHub Actions CI](https://github.com/librecosta/tool4furry/actions/workflows/ci.yml?query=branch%3Adevelop) 为准。
