# 组件清单与复用边界

本清单以 `develop@806d646c0eff` 的 29 款已发布工具为基线。用 TypeScript AST 枚举 `src` 中的静态值导入，并用 `rg` 补查动态导入、Astro 前置脚本、原生标签、Base UI 原语和直接样式引用。逐个阅读重点组件的 Props、状态和调用点。消费者统计以工具目录去重，共享层的传递消费者单独说明。这里记录的是源码观察，具体显示状态以 G0 的 Chromium 采样为准。

[A 直接复用、B 扩展现有基础、C 共享视觉配方、D 工具专属、E 遗留或无消费者](README.md)按具体用途判断。同一组件族可同时有多个归类。

## 1. Button / IconButton

- **共享接口。** UI 层的 `Button` 继承原生按钮属性，支持 `variant=primary | secondary | ghost | danger`、`size=sm | md` 与 `loading`。`IconButton` 在同一实现上要求 `label` 和图标内容。按钮默认 `type=button`。加载时保留内容占位、替换可见内容为旋转图标并设置 `aria-busy`，按压状态读取 `aria-pressed`。`sm` 只改变水平内边距和字号，公共最小点击尺寸仍为 44×44 px。29 个工具目录均存在直接 Button 调用。 [Button.tsx](../../../src/ui/Button.tsx) · [Button.module.scss](../../../src/ui/Button.module.scss) · [controls.module.scss](../../../src/ui/controls.module.scss)
- **最佳参考。** Image Converter 的主操作、带 `Tooltip` 的 FileTaskRow 图标按钮分别代表普通表单和文件行。共享 `ghost` 已支持透明表面及悬停；QR 的高级导出继续使用自己的布局和局部样式。站点导航的原生链接、`summary` 和主题切换匹配导航表面。 [ImageConverter.tsx](../../../src/tools/image-converter/ImageConverter.tsx) · [FileTaskList.tsx](../../../src/ui/FileTaskList.tsx) · [QrStudio.tsx](../../../src/tools/qr-code-generator/QrStudio.tsx) · [NavigationControls.tsx](../../../src/components/site/NavigationControls.tsx)
- **B/C。** SVG Converter 与 Code Image 的 `fieldButton` 都以 `Button variant="ghost"` 实现低对比输入表面，复制了 `input-surface` 和可用时 `surface-hover`。优先试用一个有语义的字段动作外观或共用类，覆盖可用、禁用、按下和使用 `aria-pressed` 时的组合状态。保留文字长度、场景尺寸、业务回调和页面导航区别。 [SVG 样式](../../../src/tools/svg-converter/studio.module.scss) · [Code Image 样式](../../../src/tools/code-image-generator/studio.module.scss) · [PhotoControls.tsx](../../../src/tools/code-image-generator/PhotoControls.tsx)

## 2. Tabs / Segmented / Choice

- **共享接口和参考。** `form-tool-layout` 提供 `segmented/segment/segmentSelected` 样式，普通密度为 44 px、圆角 Token、280 ms 颜色/背景过渡及无下划线的淡 Lavender 选中面。Image Converter、Batch File Renamer 为普通模式参考。CSV/JSON Converter、JSON Formatter、URL & Base64、Timestamp Converter 各有 `Segments` 包装，输入为 `label/value/choices(or options)/onChange`，使用 `role=group` 与 `aria-pressed`。CSV 和 JSON 又把按钮最小高度分别收至 36 和 38 px。 [共享样式](../../../src/workbench/form-tool-layout.module.scss) · [CSV Controls](../../../src/tools/csv-json-converter/controls.tsx) · [JSON Formatter](../../../src/tools/json-formatter/JsonFormatter.tsx) · [URL & Base64](../../../src/tools/url-base64/UrlBase64.tsx) · [Timestamp](../../../src/tools/timestamp-converter/TimestampConverter.tsx)
- **B/C。** UUID 的 Base UI 模式 Tab 使用 36 px、6 px、140 ms，独立 `Choices` 用于值选择，项最小为 32 px。其高级子 Tab 以细下沿区分活动面板。Regex 真正的 Base UI Tab 使用 39 px、6 px、160 ms、`aria-selected` 与键盘焦点。SVG 的 `Choice<T>` 是 `aria-pressed` 分组，带禁用项和可选 `className`；顶栏的 36 px 项与 12 px 容器圆角形成另一种紧凑密度。QR 的 2D/AI 是 Tabs，`QrOptionRow` 是数值/形状等选项，且可使用独立工具提示。Code Image 画布/编辑切换、作品设置的 RadioGroup 分属于不同交互。 [UUID 控件](../../../src/tools/uuid-generator/controls.tsx) · [UUID 样式](../../../src/tools/uuid-generator/workbench.module.scss) · [Regex 工作区](../../../src/tools/regex-tester/RegexTester.tsx) · [Regex 样式](../../../src/tools/regex-tester/workbench.module.scss) · [SVG Choice](../../../src/tools/svg-converter/Preview.tsx) · [QR OptionRow](../../../src/tools/qr-code-generator/QrOptionRow.tsx)
- **最小范围。** 先收敛重复的同语义按钮组，提供普通、紧凑两种能力，项支持文字或节点、当前值、禁用项和受控变更。真正的 TabPanel 导航保留 Tabs 语义，可共享纯视觉状态；图片预设轮播、素材网格 Radio、SVG 对比视图和 QR 容错竖条保留各自键盘模式、布局与业务。

## 3. TextField / TextArea / NumberStepper

- **共享接口。** `FieldFrame/useField/FieldFeedback` 关联标签、必填、提示和错误 ID。`TextField/TextAreaField` 用 `value/onChange` 受控并保留原生输入属性，前者支持 text/email/url/password/search/tel/date/time，后者支持原生 textarea 参数。共享类当前为 44 px、语义表面、表单边框和键盘焦点。`NumberStepper` 用 Base UI NumberField，接受标签、增减标签、`value/min/max/step/fractionDigits/locale/disabled/onValueChange`，清空草稿和数值提交各自处理。Code Image 与 UUID 是两个直接使用者。 [Field.tsx](../../../src/ui/Field.tsx) · [Field 样式](../../../src/ui/Field.module.scss) · [TextField.tsx](../../../src/ui/TextField.tsx) · [NumberStepper.tsx](../../../src/ui/NumberStepper.tsx) · [Stepper 样式](../../../src/ui/NumberStepper.module.scss)
- **参考与差异。** Code Image 的尺寸/排版数值、UUID 高级规则用现有步进器。QR 的结构化编辑器复用 TextField 但用局部表面和错误提示，画布输出尺寸、种子使用更轻的下沿或色差聚焦与自有草稿策略。Regex 在工具层把输入面板降为无框表面。Image Compressor 的步进按钮样式和 QR 的日期分段仍有专门数值/字符串语义。 [AppearancePanel.tsx](../../../src/tools/code-image-generator/AppearancePanel.tsx) · [QR 内容编辑器](../../../src/tools/qr-code-generator/QrContentEditor.tsx) · [QR 尺寸/轮播](../../../src/tools/qr-code-generator/QrArtworkControls.tsx) · [QR 种子](../../../src/tools/qr-code-generator/QrSeedControl.tsx) · [Regex CSS](../../../src/tools/regex-tester/workbench.module.scss)
- **A/B/D。** 单个、有界、可以直接提交的数值优先复用 NumberStepper。需要让多个编辑器共享无框或下沿外观时，先扩展 Field 的外观入口。保留输出预设弹层、空字符串、部分输入与 ISO 日期片段等特殊能力。大段文本用 `TextEditor`（`value/onChange/readOnly/placeholder/ariaLabel/lineNumbers/lineWrapping/preserveCarriageReturns/extensions/className/editorRef`）与可选 `TextEditorPane`（标题、操作、状态、busy、内容）和 `TextWorkbench`（toolbar、children）。共享编辑器用于 CSV/JSON、JSON Formatter、Text Cleaner、Text Diff、URL & Base64，也用于 Regex、Subtitle、SVG、Code Image 的局部；Markdown 编辑器使用自身联动模型和同一 CodeMirror 上游。算法、语法扩展、字节及导出保持原有所有者。 [TextEditor.tsx](../../../src/ui/text-editor/TextEditor.tsx) · [TextEditor.module.scss](../../../src/ui/text-editor/TextEditor.module.scss) · [TextEditorPane.tsx](../../../src/ui/text-editor/TextEditorPane.tsx) · [TextWorkbench.tsx](../../../src/ui/text-editor/TextWorkbench.tsx)

## 4. Select / Checkbox / Slider

- **共享接口。** `SelectField` 在 FieldProps 上接受 `value/onValueChange/options/placeholder/name` 与 `appearance=default | quiet`；选项可禁用，Base UI Portal 带碰撞处理和勾选反馈。`CheckboxField` 支持 `checked/onCheckedChange/name` 并消费 FieldProps。`SliderField` 是单值 `value/onValueChange/min/max/step/unit/name`，可插入 `valueControl`，可选择 Lavender 辅助色。 [SelectField.tsx](../../../src/ui/SelectField.tsx) · [Select 样式](../../../src/ui/SelectField.module.scss) · [CheckboxField.tsx](../../../src/ui/CheckboxField.tsx) · [Checkbox 样式](../../../src/ui/CheckboxField.module.scss) · [SliderField.tsx](../../../src/ui/SliderField.tsx) · [Slider 样式](../../../src/ui/SliderField.module.scss)
- **最佳参考。** Audio Trimmer 输出设置可对照下拉与尺寸、时长等数字读数。QR 编码、外观设置同时展示 Quiet Select 与 Slider。Image Converter 质量/背景参数、Text Cleaner 多选规则适合检查标准 Slider/Checkbox。 [Audio Trimmer](../../../src/tools/audio-trimmer/AudioTrimmer.tsx) · [QR Studio](../../../src/tools/qr-code-generator/QrStudio.tsx) · [Image Converter](../../../src/tools/image-converter/ImageConverter.tsx) · [Text Cleaner](../../../src/tools/text-cleaner/TextCleaner.tsx)
- **A/B/D。** Video 的播放器滑杆、Video 与 ZIP 的直接 Base UI Checkbox、Code Image 的 Switch 分别拥有进度定位、选择语义或开关语义。待确认具体参数、紧凑密度和状态要求再复用共有外观。多选批次、拖动范围、隐藏标签和时间轴选择保持各自业务与辅助技术表达。 [VideoPlayer.tsx](../../../src/tools/video-frame-extractor/VideoPlayer.tsx) · [ZipManager.tsx](../../../src/tools/zip-manager/ZipManager.tsx) · [AppearancePanel.tsx](../../../src/tools/code-image-generator/AppearancePanel.tsx)

## 5. DatePicker / TimePicker

- **共享接口和参考。** DatePickerField 接受 PickerField 的 `locale/value/onChange/draft/onDraftChange`、原生输入属性、字段提示，以及可选 ISO `min/max`。TimePickerField 提供 `precision=second | millisecond`。CalendarPanel 管键盘网格、月/年跳转、最小最大日期，TimePanel 管时分秒毫秒及触摸打开焦点。Timestamp Converter 和 QR Event 是直接生产调用，前者覆盖毫秒和较宽窗口，后者覆盖秒和 Dialog 内日期选择。 [DatePickerField.tsx](../../../src/ui/date-time/DatePickerField.tsx) · [TimePickerField.tsx](../../../src/ui/date-time/TimePickerField.tsx) · [PickerField.tsx](../../../src/ui/date-time/PickerField.tsx) · [CalendarPanel.tsx](../../../src/ui/date-time/CalendarPanel.tsx) · [TimePanel.tsx](../../../src/ui/date-time/TimePanel.tsx) · [样式](../../../src/ui/date-time/date-time.module.scss)
- **A/D。** 日期或本地日历时间直接用现有组件，工作台的播放相对时间、时长或媒体标记继续用各自时标。精确时间的 420 ms 聚焦表面、快捷步进、forced-colors 焦点属于已有细节。时区、DST、全天排他结束时间由各工具处理。 [TimestampConverter.tsx](../../../src/tools/timestamp-converter/TimestampConverter.tsx) · [QrContentEditor.tsx](../../../src/tools/qr-code-generator/QrContentEditor.tsx)

## 6. ColorPicker / Gradient Editor

- **真实共用。** Palette Extractor、Color Contrast、Image Watermark、QR 四者使用 react-colorful `HexColorPicker` 和属地在 Palette Extractor 的 `color-picker.css`。QR `QrColorPicker` 受控 `locale/label/value/onChange/trigger`，有效值即时应用、关闭清除无效草稿；Watermark `ColorField` 接受 `value/draft/onDraft/onCommit/error` 等，浮层有应用/取消，独立外部文本可提交；Color Contrast 的 `ColorEditor` 支持前景/背景、解析结果、HEX/RGB 输入和可选吸管。Palette 有快速输入、读取和作品编排。 [QR Picker](../../../src/tools/qr-code-generator/QrColorPicker.tsx) · [QR Picker 样式](../../../src/tools/qr-code-generator/qr-color-picker.module.scss) · [Watermark ColorField](../../../src/tools/image-watermark/ColorField.tsx) · [Contrast ColorEditor](../../../src/tools/color-contrast/ColorEditor.tsx) · [Palette](../../../src/tools/palette-extractor/PaletteExtractor.tsx) · [共用 scoped CSS](../../../src/tools/palette-extractor/color-picker.css)
- **参考与 B/C/D。** QR 的无框色块入口、可编辑 HEX 与已有焦点是自定义色板的参考；Watermark 保留确认流程；Code Image 用原生 `type=color` 拼装作品渐变，不同于四工具共享的自定义弹层。优先移动通用色盘 CSS 所有权，复核四消费者及 MIT NOTICE 后再考虑复用色盘主体、HEX 字段、触发器/浮层的选配。QR 正文/Finder 独立 Paint、共享渐变坐标空间与时序/对齐保护由 QR 管理。Code Image 的窗口/画布两层图片、透明度和导出渲染由工具管理。 [QR Paint](../../../src/tools/qr-code-generator/QrPaintControls.tsx) · [QR Paint 样式](../../../src/tools/qr-code-generator/qr-parameters.module.scss) · [Code Image Appearance](../../../src/tools/code-image-generator/AppearancePanel.tsx) · [构建 CSS 所有者](../../../scripts/tool-style-scope.mjs)

## 7. Tooltip / HelpPopover

- **共享接口。** `Tooltip` 接受触发元素、内容、`borderless/popupClassName/container/open/onOpenChange`，150 ms 延迟，Base UI 提供定位。`HelpPopover` 在同文件，Props 为 `children/content/label`，可 hover 或激活，使用相同样式。Tooltip 广泛用于普通工具及工作台；QR 可指定宿主以进入全屏，UUID 拷贝用受控提示并在其中展示短时状态。 [Tooltip.tsx](../../../src/ui/Tooltip.tsx) · [Tooltip.module.scss](../../../src/ui/Tooltip.module.scss) · [QrStudio.tsx](../../../src/tools/qr-code-generator/QrStudio.tsx) · [UUID 控件](../../../src/tools/uuid-generator/controls.tsx)
- **A/E。** 单条图标说明优先复用 Tooltip，并保留独立无障碍名。原生 `title` 作为附加说明仍出现于站点导航或技术标签，实际浮层有重复时按用途处理。HelpPopover 的源码定义无调用，先用真实触控帮助场景发现需求，再决定保留或移除。画布内带选择器、设定或提交的面板继续用完整 Popover/Dialog。 [UiProvider.tsx](../../../src/ui/UiProvider.tsx)

## 8. Dialog / Popover / Sheet

- **共享接口。** ConfirmDialog 用 AlertDialog，接受受控 `open/onOpenChange`、标题/描述、确认/取消标签与回调、`danger/popupClassName/trigger`，取消动作和撤回焦点独立。Image Converter、Resize、Palette 和 Video 使用。FilePreviewDialog 接受受控打开、说明、`toolbar/children/labels/finalFocus`，独立最大化、Fullscreen 与焦点。CreativeAssetPicker 接受 `open/onOpenChange/locale/target/purpose/currentId/onSelect/onImport/accept/container/finalFocus`，Code Image 与 QR 延迟加载。 [ConfirmDialog.tsx](../../../src/ui/ConfirmDialog.tsx) · [ConfirmDialog 样式](../../../src/ui/ConfirmDialog.module.scss) · [FilePreviewDialog.tsx](../../../src/ui/FilePreviewDialog.tsx) · [FilePreviewDialog 样式](../../../src/ui/FilePreviewDialog.module.scss) · [CreativeAssetPicker.tsx](../../../src/ui/creative-assets/CreativeAssetPicker.tsx) · [素材选择器样式](../../../src/ui/creative-assets/CreativeAssetPicker.module.scss)
- **参考与 B/C。** 简短破坏性确认使用 ConfirmDialog；FilePreviewDialog 用于媒体内容。QR 内容编辑器、CSV 单元格、Regex 帮助、Palette 分享、Subtitle 编辑、Resize 单图退出各用专属 Dialog。Markdown 的 AlertDialog 和 Subtitle 的 Dialog 直接复用 ConfirmDialog SCSS，适合明确共享表面、标题/页脚/遮罩配方，调用者仍持有打开、保存、错误和焦点逻辑。 [MarkdownEditor.tsx](../../../src/tools/markdown-editor/MarkdownEditor.tsx) · [SubtitleEditor.tsx](../../../src/tools/subtitle-tools/SubtitleEditor.tsx) · [QrContentEditor.tsx](../../../src/tools/qr-code-generator/QrContentEditor.tsx)
- **D。** WorkbenchShell Canvas 在窄屏使用同一挂载树作为底部 Sheet，桌面为非模态 Inspector。QR 左右工具条的定位锚点、嵌套菜单及全屏容器依赖场景；CreativeAssetPicker 的选择、返回焦点及导入也有独立生命周期。站点 LanguageMenu 和 ToolboxDisclosure 用原生 `details` 保留无脚本导航。 [WorkbenchShell.tsx](../../../src/workbench/WorkbenchShell.tsx) · [WorkbenchShell 样式](../../../src/workbench/WorkbenchShell.module.scss) · [LanguageMenu.tsx](../../../src/components/site/LanguageMenu.tsx) · [ToolboxDisclosure.tsx](../../../src/components/site/ToolboxDisclosure.tsx)

## 9. Panel / Section / Field Group

- **共享接口和参考。** `WorkbenchShell` 接受 `mode/labels/children/header/left/right/bottom/formWidth`，只管布局和面板打开状态。`general/Frame` 在 Wide Form 上加 ready/busy 外壳，由 22 款工具直接使用。`form-tool-layout` 的 `fileWorkspace/settingsPanel/settingsHeader/settingsTitle/columns` 提供 350 px 设置列、1050 px 堆叠、16 px 面板间距、18px/600 标题。Image Converter、Batch File Renamer、ZIP Manager 的连续过渡是文件类参考。文本类用 `TextWorkbench/TextEditorPane` 的双列和插槽。 [WorkbenchShell.tsx](../../../src/workbench/WorkbenchShell.tsx) · [WorkbenchShell 样式](../../../src/workbench/WorkbenchShell.module.scss) · [Form 布局](../../../src/workbench/form-tool-layout.module.scss) · [General UI](../../../src/tools/general/ui.tsx) · [General 样式](../../../src/tools/general/ui.module.scss)
- **C/D。** QR `ArtworkSettingsCard`、Code Image `Section`、SVG `panelHead`、Regex 工作区的固定结果头都具备标题/内容分隔，但作用于工作台、锚定浮层、连续编辑区域等不同上下文。可共享无边框语义表面、标题行和紧凑字段组间距；保留 Code Image 右栏作品体系、QR 浮层/画布、SVG 可拖动分栏、Audio 全宽波形与 Video 画廊，避免为单输入流程添加空设置区域。 [QrStudio.tsx](../../../src/tools/qr-code-generator/QrStudio.tsx) · [Code Image Appearance](../../../src/tools/code-image-generator/AppearancePanel.tsx) · [SVG CSS](../../../src/tools/svg-converter/studio.module.scss) · [ToolGuide.astro](../../../src/components/site/ToolGuide.astro)

## 10. Toolbar / Action Group

- **共享接口与参考。** 工具工作台的 Toolbar 目前是 Shell 的 slot；`form-tool-layout.actions/action` 负责文件设置区三等宽动作、44 px 和可收缩字体。文本编辑器 Pane 的 `actions` 接受 ReactNode，组件并不规定清空、复制或下载。成熟例子是 Image Converter 设置动作、Text Cleaner 输入/结果标题图标。 [WorkbenchShell](../../../src/workbench/WorkbenchShell.tsx) · [Form 布局](../../../src/workbench/form-tool-layout.module.scss) · [TextEditorPane](../../../src/ui/text-editor/TextEditorPane.tsx) · [Text Cleaner](../../../src/tools/text-cleaner/TextCleaner.tsx)
- **B/C/D。** Regex `toolbar/actions`、UUID `toolbar/bar/actions`、SVG `compactActions`、Code Image `toolbar/zoomControls` 重复组合对齐、紧凑间距及换行。先共享可换行的动作排列和可选紧凑字形，保留 QR 两侧工具条、Code Image 导出倍率、媒体时间轴、Canvas 菜单各自的位置与状态。Astro 和 React 站点导航使用各自原生渲染、共同数据/SCSS 与脚本，当前左侧七分类及右侧精选保持。 [Regex 样式](../../../src/tools/regex-tester/workbench.module.scss) · [UUID 样式](../../../src/tools/uuid-generator/workbench.module.scss) · [SVG 样式](../../../src/tools/svg-converter/studio.module.scss) · [Code Image 样式](../../../src/tools/code-image-generator/studio.module.scss) · [ToolboxDisclosure Astro](../../../src/components/site/ToolboxDisclosure.astro) · [导航样式](../../../src/components/site/ToolboxDisclosure.module.scss)

## 11. FileDropzone / FileTaskList

- **共享接口。** `FileDropzone` 提供 `label/hint/disabled/appearance=expanded | compact/accent=lavender`、约束、错误文案和选择/通过/拒绝/原始输入回调。至少 14 款工具直接使用，Audio、PDF Merge、SVG、Video 还经 `general/Picker` 获得单选、目录和错误处理。`FileTaskList` 接受 `label/items/children`，`FileTaskRow` 接收带状态、进度、媒体、输出和预览/下载/移除/重试动作的 `item`。EXIF、File Hash、Compressor、Converter、Resize 用列表或行组件。 [Dropzone](../../../src/ui/FileDropzone.tsx) · [Dropzone 样式](../../../src/ui/FileDropzone.module.scss) · [TaskList](../../../src/ui/FileTaskList.tsx) · [TaskList 样式](../../../src/ui/FileTaskList.module.scss) · [General Picker](../../../src/tools/general/ui.tsx)
- **参考与 A/C/D。** Image Converter 的 Expanded→Compact、可处理/失败/重试、已生成预览为基础参考。File Hash 自定义行直接绑定公共列表样式实现选中与进度，Resize BatchPanel 同样复用行配方。普通文件动作继续复用列表与有限的 slot，拖动重排/编号、批次和 PDF/漫画页图网格保留。每个工具继续持有文件、Blob、URL、版本与发布条件。 [ConverterTaskRow.tsx](../../../src/tools/image-converter/ConverterTaskRow.tsx) · [FileHash.tsx](../../../src/tools/file-hash/FileHash.tsx) · [Resize BatchPanel](../../../src/tools/image-resize-crop/BatchPanel.tsx) · [ComicGallery](../../../src/tools/comic-page-organizer/ComicGallery.tsx) · [ImageGallery](../../../src/tools/images-to-pdf/ImageGallery.tsx)

## 12. Preview / Checkerboard / Zoom

- **共享接口。** `tools/image/ImagePreviewViewport` 使用 `src/width/height/alt/labels/onLoad/onError`，处理适配、原尺寸、平移、缩放和解释。直接用于 Comic、EXIF、Images to PDF、PDF Split，另由 ImageComparisonDialog 服务 Converter、Compressor、Resize、Watermark。ImageComparisonDialog 接受 `open/onOpenChange/name/source/output/composition/labels/finalFocus`，复用 FilePreviewDialog。 [ImagePreviewViewport.tsx](../../../src/tools/image/ImagePreviewViewport.tsx) · [Viewport 样式](../../../src/tools/image/ImagePreviewViewport.module.scss) · [ImageComparisonDialog.tsx](../../../src/tools/image/ImageComparisonDialog.tsx) · [Comparison 样式](../../../src/tools/image/ImageComparisonDialog.module.scss)
- **参考与 A/C/D。** Converter 对比预览适合本地图像。SVG `Preview` 已共用 `preview-geometry`，另有白/深色/透明棋盘、拖动对比、并排和矢量显示。Code Image Stage、Palette ImageSampler、Watermark Canvas、Video 播放器的受控变换与采样各自不同。若场景适合可复用几何/图标或不修改作品的棋盘格配方；保留采样坐标、分隔线、绘制比例、原始图像对齐与 QR 自有作品底色。 [SVG Preview](../../../src/tools/svg-converter/Preview.tsx) · [SVG 样式](../../../src/tools/svg-converter/studio.module.scss) · [Code Image Stage](../../../src/tools/code-image-generator/Stage.tsx) · [Palette ImageSampler](../../../src/tools/palette-extractor/ImageSampler.tsx) · [WatermarkPreview](../../../src/tools/image-watermark/WatermarkPreview.tsx)

## 13. Empty / Loading / Progress

- **现有能力与参考。** 文件空态由有效导入入口和实际参数组成，Image Converter、PDF Merge 和 ZIP 可比较。FileTaskRow 接受实测 `progress` 与 `status`，Button 有加载变体，ToolRuntime 支持 Suspense 加载占位和 ErrorBoundary，文本面板有 `busy`。站点目录原生 `CatalogEmpty`（`region/locale`）承接地区无工具，筛选后无匹配由 `ToolsCatalog` 自己显示，两者都使用站点语义。Audio/Video 有直接 `<progress>` 及取消动作，数值和无数值两种语义都存在。 [FileTaskList](../../../src/ui/FileTaskList.tsx) · [ToolRuntime](../../../src/tools/ToolRuntime.tsx) · [CatalogEmpty](../../../src/components/site/CatalogEmpty.astro) · [CatalogEmpty 样式](../../../src/components/site/CatalogEmpty.module.scss) · [Audio Trimmer](../../../src/tools/audio-trimmer/AudioTrimmer.tsx) · [Video Frame Extractor](../../../src/tools/video-frame-extractor/VideoFrameExtractor.tsx)
- **C/D。** 建议只提取可复用的进度条/加载行表面、对比及可见状态。保留取消、数据读取、波形构建、帧处理、运行时占位和队列统计的所有权，避免将不确定时长显示成模拟进度。QR 与 Code Image 首屏加载占位是 RC-B 已做的特定工作区适配。 [ToolRuntime 样式](../../../src/tools/ToolRuntime.module.scss)

## 14. Status / Error / Warning / Toast

- **共享接口。** `FieldFeedback/useField` 保持错误与控件关联，`general/ErrorText` 是带 `role=alert` 的内联错误，`errorText` 仅做错误消息映射。Tooltip 和 Toast 由工具级 UiProvider 提供；`useToast.notify` 接受 `id/title/description/type/timeout`，四种意图、队列上限 3、重复成功同一槽、不同默认停留。真实生产消费者为 Color Contrast 和 Palette，UILab/FilesLab 亦有演示。 [Field](../../../src/ui/Field.tsx) · [General UI](../../../src/tools/general/ui.tsx) · [UiProvider](../../../src/ui/UiProvider.tsx) · [Toast](../../../src/ui/Toast.tsx) · [Toast 样式](../../../src/ui/Toast.module.scss)
- **参考与 A/C/D。** 字段格式错误用 FieldFeedback，工具级持续失败用 ErrorText 或相同语义的内联提示，复制/保存瞬时反馈可用 Toast 或就近状态。Audio/Video 及时状态、Regex 验证、UUID 复制 Tooltip、QR 非阻断预览验码、Color Contrast WCAG 状态的持久性和严重程度不同。仅共享语义色、图标及排布，保留诊断来源、实际结果和读屏公告时机。 [Regex 工作区](../../../src/tools/regex-tester/RegexTester.tsx) · [UUID 控件](../../../src/tools/uuid-generator/controls.tsx) · [QR Studio](../../../src/tools/qr-code-generator/QrStudio.tsx) · [ContrastResults](../../../src/tools/color-contrast/ContrastResults.tsx)

## 15. Pagination

- **现有能力与参考。** 目录 `ToolsCatalog` 写静态导航/弹框，`catalog-controller` 做筛选、页码、直达、当前标记、焦点与 URL；`catalog-state` 提供解析、pageNumbers、合法页码和结果分页。UUID `PageControls`（`total/page/setPage/t`）仅 previous/next 与 live 数字，CSV 表格有行列双向，JSON Tree 有节点/长值/路径分段，PDF Split 有缩略图批次，Subtitle CueList 有页跳转。 [ToolsCatalog.astro](../../../src/components/site/ToolsCatalog.astro) · [目录样式](../../../src/components/site/ToolsCatalog.module.scss) · [目录控制器](../../../src/site/catalog-controller.ts) · [目录状态](../../../src/site/catalog-state.ts) · [UUID 控件](../../../src/tools/uuid-generator/controls.tsx) · [CSV 表格](../../../src/tools/csv-json-converter/TablePreview.tsx) · [JSON 树](../../../src/tools/json-formatter/JsonTree.tsx) · [PDF pages](../../../src/tools/pdf-split/PdfPages.tsx) · [Subtitle cues](../../../src/tools/subtitle-tools/CueList.tsx)
- **B/C/D。** 可共享上一页/下一页图标、显示当前/总页、极值禁用与辅助标签，先比较 UUID、PDF 和 CSV 的实际需要。目录路由历史与无脚本工作方式、CSV 双轴、树节点局部加载及字幕定位不能强塞进统一分页状态。

## 16. Typography / Icon Size

- **共享配方。** `tokens.scss/global.scss` 定义字体/前景色，`controls.module.scss` 有 18px/600 heading、13px 辅助文字、14px 字段文本。FileTaskRow、Image Converter、TextEditorPane 的文字层级可作工作台参考。Phosphor SVG 在组件内显式传 size，Chevron 常见 12–18，行内操作 15–18，常规图标按钮 18–20，状态可能更大。像素工具图标的 Astro 入口 `FeaturedToolIcon({id,size=40})` 在首页、目录 ToolCards 和 ToolIntro 复用 `getToolIcon` 及响应式源；工具导航等 React 路径使用同一图标表，32 px 为其布局规范。 [Tokens](../../../src/styles/tokens.scss) · [Global](../../../src/styles/global.scss) · [Controls](../../../src/ui/controls.module.scss) · [FeaturedToolIcon](../../../src/components/home/FeaturedToolIcon.astro) · [像素 icon 样式](../../../src/components/home/FeaturedToolIcon.module.scss) · [ToolIntro](../../../src/components/site/ToolIntro.astro) · [图标数据](../../../src/site/tool-icons.ts)
- **C/D。** 只为重复的行内操作、标准操作、标题或辅助文字合并常用规格。保留首页 Hero 和故事标题的展示层级、真实像素图标尺寸、文档层级、UUID/代码等宽数字及专业数据色。`RoleIcon` 接受 `id/media?`，由角色素材和导航图标回退决定，属于站点内容组件。 [RoleIcon](../../../src/components/home/RoleIcon.astro) · [RoleIcon 样式](../../../src/components/home/RoleIcon.module.scss) · [HomeHero](../../../src/components/home/HomeHero.astro) · [WorkflowStory](../../../src/components/home/WorkflowStory.astro)

## 17. Motion / Focus / Selected

- **共享配方和参考。** `controls` 的通用按钮 200 ms、输入 200 ms、`workspaceFocus` 以 `focus-visible`/pointer 标记区分键盘。`motion.module.scss` 带 280 ms selection 与 300 ms 淡入/轻缩 Dialog/Backdrop，支持 reduced-motion。`menu.module.scss` 是 Base UI 菜单的通用配方，站点原生 disclosure 和 LanguageMenu 另有自己的 CSS 增强。`FilePreviewDialog`、普通 Segment、LanguageMenu 分别适合看模态、选中、原生导航。 [Controls](../../../src/ui/controls.module.scss) · [Motion](../../../src/styles/motion.module.scss) · [Menu](../../../src/styles/menu.module.scss) · [LanguageMenu 样式](../../../src/components/site/LanguageMenu.module.scss)
- **B/C/D。** 通用 `Button[aria-pressed]` 配方有边框和下划线，普通 Segment 明确使用淡 Lavender 无框选中，UUID/Regex/QR/SVG/Code Image 用工具局部覆盖表达不同状态。传播视觉规则时分别验证真实 `:focus-visible`、hover、pressed、selected、invalid、disabled、forced-colors 和 reduced-motion。工具里有 140/160/200/280/300/420 ms 过渡，统一依据用途。保留 QR 轮播、底部尺寸输入/时钟、拖拽导引、主题过渡和首页演出。 [Form 布局](../../../src/workbench/form-tool-layout.module.scss) · [QR Workspace 样式](../../../src/tools/qr-code-generator/qr-workspace.module.scss) · [日期/时间样式](../../../src/ui/date-time/date-time.module.scss) · [CSS Layer](../../../src/styles/_layer-order.scss)

## 站点组件与边界

| 所有权 | 当前组件和调用 | 保留/治理范围 |
| --- | --- | --- |
| 站点导航 | `SiteLayout` 有 Astro Brand、NavigationControls、ToolboxDisclosure；正式工具的 `ToolPageFrame` 复用相同数据与样式，通过 React 路径覆盖普通导航和 Canvas 溢出菜单。LanguageMenu 的 Props 为 `navigation/inPopover`；ToolboxDisclosure 另有 `toolbox/currentToolId/compact`。 | 保留 native details、真实链接、站点脚本与已批准的双栏。只整理无业务依赖的视觉配方。 |
| 静态阅读 | `ToolIntro`（content/toolId）、`ToolGuide`（content/locale/related）、`ToolCards`（entries/locale/layout）、`InformationPage`（kind/locale）、`NotFoundPage`、`SiteFooter`。 | 当前 Astro 输出、阅读宽度、FAQ 原生开合、关于/隐私/条款链接和静态 SEO 继续由站点层拥有。 |
| 首页内容 | HomeHero、WorkflowStory、PrinciplesStory、ThreePillars、RoleShowcases、FeaturedTools、HomeMedia、CommunitySupport。卡片与角色读取固定精选、图标及本地化资源。 | 页面构图、角色原图、故事动效及图标排布是专属设计。可复用独立图标资源和已存在文字层级。 |
| 进度 Dock | 正式 `DocumentScrollDock.astro` 的静态布局和 `SiteLayout` 内联增强共用 `scroll-metrics.js`。受控语言函数 `getLabel(percent)` 的 React ScrollDock 仅 FilesLab 使用。 | 两个实现面向原生站点和 Lab，度量已共用。进一步合并需衡量是否引入生产 hydration。 |

[SiteLayout](../../../src/layouts/SiteLayout.astro) · [ToolPageFrame](../../../src/tools/ToolPageFrame.tsx) · [InformationPage](../../../src/components/site/InformationPage.astro) · [ToolCards](../../../src/components/site/ToolCards.astro) · [FeaturedTools](../../../src/components/home/FeaturedTools.astro) · [DocumentScrollDock](../../../src/components/site/DocumentScrollDock.astro) · [React ScrollDock](../../../src/ui/ScrollDock.tsx) · [scroll-metrics](../../../src/ui/scroll-metrics.js)

## 待核实的无消费者项

- `HelpPopover`、`tools/general/TextWorkspace`、`general/FileRows` 在 `src` 中无实际调用。`HelpPopover` 有组件测试，`TextWorkspace` 路径出现在测试的交付边界断言中。`Copy`、`TextDelivery` 当前只有 General UI 内和未使用的 `TextWorkspace` 路径。G1/G2 如需要清理，先复查动态导入、非源码测试与实际产物。 [Tooltip.tsx](../../../src/ui/Tooltip.tsx) · [TextWorkspace.tsx](../../../src/tools/general/TextWorkspace.tsx) · [General UI](../../../src/tools/general/ui.tsx)
- 旧样式的治理需要分辨同一 CSS 模块中仍在调用的类。ConfirmDialog 和 FileTaskList 都有外部直接样式引用，适合把视图样式的公共入口写清楚。Tool 私有类受 RC-B 构建范围控制，跨工具移动时同步检查所有真实消费者与样式加载路径。 [构建守卫](../../../scripts/verify-build.mjs)

## 正式工具的共享调用索引

以下为工具目录内的直接调用或导入。Button 的 29 个调用目录与表中一致，因而省略该列。IconButton 在 28 个工具目录直接导入，Image Converter 通过 FileTaskRow 等共享组件间接使用。素材选择器在 QR 与 Code Image 中动态导入。表格未展开同一工具的多个场景、经共享组件间接到达的其他调用、工具自己实现的编辑器或等价能力。

| 工具 | 选择与字段 | 文件与预览 | 外壳、编辑器与反馈 |
| --- | --- | --- | --- |
| `audio-trimmer` | TextField、SelectField | Picker → FileDropzone | Frame、Tooltip |
| `batch-file-renamer` | TextField、SelectField、CheckboxField | FileDropzone | Frame、Tooltip |
| `code-image-generator` | TextField、NumberStepper、SelectField、SliderField | — | Frame、TextEditor、Tooltip |
| `color-contrast` | SelectField | — | Frame、Tooltip、Toast |
| `comic-page-organizer` | TextField、SelectField、SliderField | FileDropzone、FilePreviewDialog、ImagePreviewViewport | WorkbenchShell、Tooltip |
| `csv-json-converter` | SelectField、CheckboxField | — | Frame、TextEditor、TextWorkbench + Pane、Tooltip |
| `exif-metadata` | — | FileDropzone、FileTaskList、FilePreviewDialog、ImagePreviewViewport | WorkbenchShell、Tooltip |
| `file-hash` | FieldFrame | FileDropzone、FileTaskList | Frame、Tooltip |
| `image-compressor` | TextField、SelectField、SliderField、FieldFrame | FileDropzone、FileTaskList、ImageComparisonDialog | WorkbenchShell |
| `image-converter` | TextField、CheckboxField、SliderField、FieldFrame | FileDropzone、FileTaskList、ImageComparisonDialog | WorkbenchShell、ConfirmDialog |
| `image-resize-crop` | TextField、SelectField、CheckboxField、SliderField | FileDropzone、FileTaskList、ImageComparisonDialog | WorkbenchShell、Tooltip、ConfirmDialog |
| `image-watermark` | TextField、SelectField、SliderField | FileDropzone、ImageComparisonDialog | WorkbenchShell、Tooltip |
| `images-to-pdf` | — | FileDropzone、FilePreviewDialog、ImagePreviewViewport | Frame、Tooltip |
| `json-formatter` | — | FileDropzone | Frame、TextEditor、TextWorkbench + Pane、Tooltip |
| `markdown-editor` | — | — | Frame、Tooltip |
| `palette-extractor` | SelectField、SliderField | FileDropzone | WorkbenchShell、Tooltip、ConfirmDialog、Toast |
| `pdf-merge` | — | Picker → FileDropzone | Frame、Tooltip |
| `pdf-split` | TextField | FileDropzone、FilePreviewDialog、ImagePreviewViewport | Frame、Tooltip |
| `qr-code-generator` | TextField、TextAreaField、SelectField、CheckboxField、SliderField、DatePicker + TimePicker | — | Frame、Tooltip |
| `regex-tester` | TextField、TextAreaField、SelectField、CheckboxField | — | Frame、TextEditor、Tooltip |
| `subtitle-tools` | TextField、TextAreaField | FileDropzone | Frame、TextEditor、Tooltip |
| `svg-converter` | TextField、CheckboxField、SliderField | Picker → FileDropzone | Frame、TextEditor |
| `text-cleaner` | CheckboxField | — | Frame、TextEditor、TextWorkbench + Pane、Tooltip |
| `text-diff` | CheckboxField | — | Frame、TextEditor、TextWorkbench + Pane、Tooltip |
| `timestamp-converter` | TextField、DatePicker + TimePicker | — | Frame、Tooltip |
| `url-base64` | — | — | Frame、TextEditor、TextWorkbench + Pane、Tooltip |
| `uuid-generator` | TextField、TextAreaField、NumberStepper、SelectField | — | Frame、Tooltip |
| `video-frame-extractor` | TextField、SelectField、CheckboxField | Picker → FileDropzone、FilePreviewDialog | Frame、Tooltip、ConfirmDialog |
| `zip-manager` | — | FileDropzone | Frame、Tooltip |
