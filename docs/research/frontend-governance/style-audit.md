# G0 全仓样式审计

审计基线为 develop 的 806d646c0effd5f2938e76032c6ade55e4ab1999。样式盘点读取 Git 跟踪文件及实际引用，样式归类以对应的组件结构、交互状态与所有权为准。

## 样式入口与分布

| 位置 | 文件 | 当前职责 |
| --- | ---: | --- |
| src/styles | 6 | 样式层顺序、全局基础、主题 Token、浮层菜单与动效、字体回退 |
| src/ui | 19 | 共享控件、表单、文件列表、日期时间、文本编辑器与素材浮层 |
| src/workbench | 2 | 工作区外壳、通用工具布局与表单区 |
| src/tools | 47 | 工具专属样式、工具家族样式和专用编辑预览 |
| src/components/site 与 src/components/home | 22 | 站点导航、目录、信息页和首页呈现 |
| src/layouts 与 src/pages | 3 | 布局与页面专属样式 |
| src/lab | 7 | DEV Lab 各工作区、独立预览和实验件 |
| tests/fixtures | 3 | 构建资源隔离测试的有意注入样式 |

共 109 个跟踪 CSS／SCSS，源文件 106 个，其中 99 个位于 Lab 之外。盘点解析 TS、TSX、Astro、JS、CSS 与 SCSS 的字面相对导入、Sass @use 和 @forward，统计 CSS Modules 字面类引用、Token、媒体条件及常见尺寸。所有 CSS Modules 都定位到直接模块消费者。类名级结果仍需核对动态选择、类组合与层叠，例如 Toast 按类型读取 styles[type]，Markdown 导出读取 CSS 原文，CodeMirror 可从 TS 读取 CSS Token。计数适合定位热点，选择器命中和实际样式须结合页面运行状态。逐文件输出包含导入位置及统计口径。

- 样式层顺序是 reset、base、t4f-controls、t4f-ui、t4f-tools。全局样式先导入 Token 与字体回退，reset 的 [hidden] 是本次扫描发现的唯一 !important，维护 DOM 的隐藏语义。共享控件在 t4f-controls，常用容器与组件在 t4f-ui，工具局部设置多在 t4f-tools。站点和首页不少 CSS Modules 由各组件直接拥有且处于非分层样式中，任何迁层都需要先验证层叠。见 src/styles/_layer-order.scss:1、src/styles/global.scss:1、src/styles/global.scss:13、src/ui/controls.module.scss:1、src/workbench/form-tool-layout.module.scss:1。
- 工具布局样式有实际共享。图像转换的 converter.styles 由图片转换、压缩、尺寸与裁切、水印、漫画页整理五款工具引用，涵盖导出状态、帮助文案、底色控制等。后续可小范围整理这一家族的公共组合样式。见 scripts/tool-style-scope.mjs:4、src/tools/image-resize-crop/BatchPanel.tsx:20、src/tools/image-resize-crop/BatchPanel.tsx:160。
- 样式加载已有具体生产契约。RC-B 在 Astro build:done 按实际路由过滤提取后的首屏样式链接，并保留 Vite 懒加载图。代码编辑器按九个真实工具消费者加载，取色样式服务四个真实消费者，创意素材选择器只在打开时加载。构建守卫比较每个正式工具页面的样式所有者，另有 Markdown、KaTeX、QR 及各工具的资产归属断言。共用 Token、样式配方与组件抽取都须保持这些消费边界。见 astro.config.mjs:43、scripts/tool-style-scope.mjs:35、scripts/verify-build.mjs:925、scripts/verify-build.mjs:1843、scripts/verify-build.mjs:1980、scripts/verify-build.mjs:2050、docs/evidence/rc-b/README.md:60。

只读检查现存 dist/cn 和 dist/global 的首屏样式链接，CN 58 页和 Global 435 页与实际样式所有者配置全部一致。两站首页与目录均未链接映射内的工具样式。QR 首屏为 QrStudio、TimePickerField 和 react-colorful，代码分享图为 CodeImageGenerator 和 TextEditor，两个代表页面均未链接 CreativeAssetPicker。检查使用现存静态产物，按文件链接计数，运行时加载范围见上述 Vite 构建守卫。

在共享表单容器内有少量刻意提高同层特异度的规则，例如 .columns.columns、.leading.leading 和 .segmentSelected.segmentSelected。选中态同时清除边框、下划线与阴影，确保附着到实际选择控件时保持现有填色。后续可以在变体拥有明确优先级且当前工具对照通过时删除重复选择器。见 src/workbench/form-tool-layout.module.scss:12、src/workbench/form-tool-layout.module.scss:84、src/workbench/form-tool-layout.module.scss:117。

## Token 与局部样式

| 当前观察 | 后续处理 |
| --- | --- |
| --t4f-text-secondary 242 次、--t4f-text-primary 122 次、--t4f-accent 124 次、--t4f-surface-panel 77 次、--t4f-input-surface 73 次、--t4f-support-lavender 与 --t4f-surface-hover 各 72 次 | 优先在现有色彩语义中找对应项。accent 与 support-lavender 的当前主题色相同，两者在使用代码中分别承担文本／品牌强调和选中染色等角色，保留所有权与现有色值。 |
| --t4f-space-8 189 次、space-12 92 次、space-4 88 次、radius-sm 87 次。字面 gap 8px 仍有 51 处 | 只有同一控件或容器角色的尺寸才适合替换成已有 Token。全局圆角已有 8／10／14／18px 等级，紧凑 Tabs 的 6px 与 SVG 容器的 12px 先按密度或分隔语义判断。预览坐标、时间轴和媒体构图等尺寸归原工具。 |
| 字面 13px、12px、14px 字号分别出现 118、80、64 次。字面 600、650 字重分别出现 59、31 次。44px 与 36px 的最小高度分别出现 37、35 次 | 先审定正文、辅助文案和控件密度规格，再决定是否新增少量语义 Token。专业工作区的紧凑排布及数据字号保留。图标尺寸大量来自 JSX 的 size，CSS 数字仅供线索。 |
| 基础控制边框、边框宽度、焦点和弹层阴影均已有 Token。日期输入、普通表单和搜索等具有不同外观及焦点实现 | 校对普通表单、轻量输入和工具专属输入的状态配方。日期时间采用各自的交互边界，键盘焦点持续状态与短暂背景动效各自保有用途。 |
| 基础 fast 为 140ms。字面 transition-duration 的 180ms 出现 15 次，300ms 出现 12 次。reduced-motion 媒体条件出现 76 处 | 以公共交互目的建立少量动效配方。长动画、选中动画、工作区转场按当前设计保留。 |
| max-width 600px 条件出现 66 次，900px 22 次，899px 19 次，760px 15 次，700px 13 次，767px 11 次 | 在同一布局家族中查找相同触发条件。900／899 可能分别服务整点边界与其互补条件，布局测试先覆盖断点两侧。 |
| CSS 字面扫描唯一未找到 var 消费者的主题名 --t4f-editor-font 由 CodeMirror 扩展读取 | 属于已用 Token。删除前应检查 JS 设置的样式、运行时类名及导出 CSS。 |

表中的计数依据当前跟踪源文本，包含 Lab 和测试样式。主题定义与实际消费者见 src/styles/tokens.scss:16、src/styles/tokens.scss:34、src/styles/tokens.scss:48、src/styles/tokens.scss:54、src/styles/tokens.scss:64、src/styles/tokens.scss:105、src/styles/tokens.scss:119、src/ui/text-editor/TextEditor.tsx:53。按钮的悬停、按下、禁用和键盘聚焦在 src/ui/controls.module.scss:8、src/ui/controls.module.scss:15、src/ui/controls.module.scss:81、src/ui/controls.module.scss:174、src/ui/controls.module.scss:207。

## A — 直接复用现有共享接口

| 实例与证据 | 影响及处理 |
| --- | --- |
| CSV／JSON 完整单元格弹层的图标关闭按钮使用 Button 加手动 aria-label 与 XIcon。现有 IconButton 自身通过相同的 Button 渲染并提供 label 接口。见 src/tools/csv-json-converter/TablePreview.tsx:107、src/tools/csv-json-converter/TablePreview.tsx:112、src/ui/Button.tsx:45。 | 后续遇到该区域改动时复用 IconButton，保留 Dialog.Close render、现有图标尺寸与焦点恢复。当前视觉已使用公共样式，收益是收敛同类调用和无障碍标签。 |

## B — 共享基础的合理扩展

| 实例与证据 | 影响及处理 |
| --- | --- |
| SVG 转换器和代码分享图分别在共享 Button 上实现有输入底色的轻型动作。SVG 用于替换、矢量化、取消及复制，代码分享图用于导入和素材操作。见 src/tools/svg-converter/studio.module.scss:25、src/tools/svg-converter/BitmapStudio.tsx:144、src/tools/svg-converter/BitmapStudio.tsx:220、src/tools/svg-converter/Rasterize.tsx:291、src/tools/code-image-generator/studio.module.scss:68、src/tools/code-image-generator/CodeImageGenerator.tsx:347。 | 先对齐字段动作的底色、悬停、禁用、忙态和密度，若两处能遵循同一角色，可给 Button 加一个窄范围外观。保持业务布局和原有 ghost 语义。 |
| 文件哈希的结果对比字段复用 FieldFrame 与控件样式，自行拼接 input、状态图标和 aria-live 反馈。共享 TextField 支持命名、错误、提示与外部描述，但缺少对照此场景的尾端状态插槽。见 src/tools/file-hash/FileHash.tsx:55、src/tools/file-hash/FileHash.tsx:64、src/ui/TextField.tsx:20、src/ui/TextField.tsx:32。 | 只有出现第二个同类文本输入及结果尾缀需求时再增加明确插槽。保留哈希比较的 match／mismatch 图标、无效输入语义和视觉隐藏 live 描述。 |
| 普通工具和音频工具用共享的 44px 分段视觉，按钮圆角 8px，过渡 280ms。QR 用 Base UI Tabs 并覆盖局部状态。UUID 有 36px／6px／140ms 主 Tabs 和更紧凑的 32px 选项，Regex 为 39px／6px／160ms 的主 Tabs，SVG 为 36px 的按压选择行，容器圆角 12px。见 src/workbench/form-tool-layout.module.scss:59、src/tools/image-converter/ImageConverter.tsx:263、src/tools/audio-trimmer/AudioTrimmer.tsx:251、src/tools/qr-code-generator/QrStudio.tsx:464、src/tools/uuid-generator/workbench.module.scss:47、src/tools/regex-tester/workbench.module.scss:58、src/tools/svg-converter/studio.module.scss:13、src/tools/svg-converter/Preview.tsx:14。 | 共享时先区分 Tabs 的面板关系与单行参数的 aria-pressed，再共享外观、密度、键盘焦点及 reduced-motion 配方。保留明确的紧凑规格；无需给分段设置一个全站固定高度。 |

## C — 可抽取的共同视觉配方

| 实例与证据 | 影响及处理 |
| --- | --- |
| 首页精选、角色展示、内容支柱、工作流、开发原则和 InformationPage 的链接复用同一种左端收缩下划线。页脚的链接是从隐藏到展开的另一套配方。见 src/components/home/FeaturedTools.module.scss:89、src/components/home/PrinciplesStory.module.scss:297、src/components/home/RoleShowcases.module.scss:74、src/components/home/ThreePillars.module.scss:11、src/components/home/WorkflowStory.module.scss:157、src/components/site/InformationPage.module.scss:68、src/components/site/SiteFooter.module.scss:91。 | 优先抽取现有首页及 About／Privacy／Terms 的同型配方。保留原入口颜色、hover 与 focus-visible、方向和 reduced-motion。页脚保留自己的下划线配方。此处近期已有实际同步需求，适合先做小范围验证。 |
| 确认弹层、菜单、日期时间弹层、QR 内容弹层、Regex 示例弹层和代码分享图浮层各自组合面板表面、阴影、偏移及堆叠。见 src/styles/menu.module.scss:1、src/styles/motion.module.scss:1、src/ui/ConfirmDialog.module.scss:1、src/ui/SelectField.module.scss:41、src/ui/date-time/date-time.module.scss:24、src/tools/qr-code-generator/qr-content-editor.module.scss:10、src/tools/qr-code-generator/QrContentEditor.tsx:234、src/tools/regex-tester/workbench.module.scss:248、src/tools/regex-tester/workbench.module.scss:479、src/tools/code-image-generator/studio.module.scss:379。 | 先抽取明确复用的 surface／backdrop 组合和动效，分别保留宽度、碰撞约束、锚点、全屏 Portal 容器及实际层叠关系。z-index 数值差异仅是线索，须用嵌套与全屏状态核对冲突。 |
| 多个图像工具从图像转换工具借用错误、说明、底色等样式，同时使用公共 settingsPanel。见 src/tools/image-converter/converter.styles.module.scss:1、src/tools/image-resize-crop/BatchPanel.tsx:92、src/tools/image-resize-crop/BatchPanel.tsx:160、scripts/tool-style-scope.mjs:5。 | 已被五个工具复用的组合样式可以放回图像家族或 workbench。如移动样式实体，须同步真实首屏所有者及构建校验，验证相关工具按需加载，并确认无关路由没有提前请求。 |
| 共享表单设置用 token 化的面板边距、表面及圆角。代码分享图工具栏、SVG viewerBar 与专业工具结果区都各自组合 flex、换行和内边距。见 src/workbench/form-tool-layout.module.scss:39、src/tools/code-image-generator/studio.module.scss:13、src/tools/svg-converter/studio.module.scss:57、src/tools/uuid-generator/workbench.module.scss:125、src/tools/regex-tester/workbench.module.scss:44、src/tools/audio-trimmer/audio.module.scss:179、src/tools/video-frame-extractor/video.module.scss:212。 | 可比较公共标题行和纯动作组的对齐、换行与语义间距。工具的查询、编辑器、播放位置、预览控制、响应分栏与 Creative Studio 坐标分别保留。 |

## D — 应保留的工具专属样式

| 实例与证据 | 影响及处理 |
| --- | --- |
| QR 工作区的沉浸式画布、风格条与遮罩、缩略图、ECC 轻量控件和全屏浮层属于创作工作流。见 src/tools/qr-code-generator/qr-workspace.module.scss:18、src/tools/qr-code-generator/qr-workspace.module.scss:390、src/tools/qr-code-generator/QrStudio.tsx:664。 | 保留底部风格轮播、无边框焦点处理、短屏缩放和 Portal 定位。QR 创作预设在运行时数据中还拥有自己的颜色及几何。 |
| Regex 的捕获组与匹配高亮、UUID 的可辨读等宽输出和状态强调。见 src/tools/regex-tester/workbench.module.scss:2、src/tools/regex-tester/workbench.module.scss:411、src/tools/uuid-generator/workbench.module.scss:2、src/tools/uuid-generator/workbench.module.scss:89。 | 语法色及输出强调各自服务语义。UUID 的 --uuid-good 选用独立 Light／Dark 成功色，Regex 的 --rx-* 负责区分专业数据，音频的 --audio-selection 和 QR 的 --art-* 绑定时间轴和预览动效。属于同类状态的局部颜色可优先比对已有 positive、danger、focus，再用实测的结果文本与键盘状态确认是否适用。 |
| SVG 可拖动的双栏、代码分享图舞台、音频波形和视频选帧时间轴。见 src/tools/svg-converter/studio.module.scss:38、src/tools/svg-converter/studio.module.scss:141、src/tools/code-image-generator/studio.module.scss:83、src/tools/code-image-generator/studio.module.scss:404、src/tools/audio-trimmer/audio.module.scss:72、src/tools/video-frame-extractor/video.module.scss:74、src/tools/video-frame-extractor/video.module.scss:121。 | 工具拥有各自的内容比例、长视区约束、拖拽和媒体叠层。共享容器可提供基础表面，交互几何继续由工具计算。 |
| 依赖外部组件选择器的颜色选择器及裁切覆盖。Markdown 文章 CSS 同时用于浏览器预览和自包含文件导出。见 src/tools/palette-extractor/color-picker.css:2、src/tools/image-resize-crop/crop.css:1、src/tools/markdown-editor/MarkdownEditor.tsx:23、src/tools/markdown-editor/delivery.ts:4。 | 保留各自真实消费边界。CSS Modules 静态类计数无法识别外部库样式选择器。Markdown CSS 的任何结构调整须同时检查导出文件。 |
| Lab 的七个样式文件有独立实验消费者。见逐文件盘点的 src/lab 分组。 | 实验 CSS 适用本地实验边界。正式构建的 Lab 和测试夹具隔离继续由现有守卫保证。 |

## E — 可清理的无引用样式

| 实例与证据 | 影响及处理 |
| --- | --- |
| src/tools/general/ui.module.scss 的 .panel、.pre、.table、.cell、.scroll、.added、.removed、.canvas、.qr，定义位于该文件第 27、71、80、86、95、100、105、110、119 行。仅有 ui.tsx 与 TextWorkspace.tsx 直接导入，使用其余 8 个类，静态核对未见别名访问。见 src/tools/general/ui.tsx:2、src/tools/general/TextWorkspace.tsx:7。 | 后续可删除这些局部选择器。保留仍服务通用文本工具的样式文件和有效类。 |
| 图片尺寸与裁切的局部 .note 未找到消费者。真实批处理说明用转换家族的 c.note。见 src/tools/image-resize-crop/resize.styles.module.scss:158、src/tools/image-resize-crop/BatchPanel.tsx:20、src/tools/image-resize-crop/BatchPanel.tsx:165。 | 可移除未用选择器，保持共享说明和批量提示。 |
| 漫画页整理的 .empty 和 Palette Extractor 的 .field 在各自模块的直接消费者里未找到访问。见 src/tools/comic-page-organizer/styles.module.scss:389、src/tools/palette-extractor/styles.module.scss:119。 | 适合与局部清理一起处理。正式改动前再核对动态类、视觉空态及选择器组合，避免把组件层内仍需的类纳入删除。 |

## 收敛次序

1. 先明确普通控件的尺寸、交互状态和已有例外。A 类替换须经对应组件验证，可以随同小范围维护完成。
2. B 类先校验组件真实需求，C 类先抽取职责一致、已有多个消费者的视觉配方。局部 SCSS 配方放 src/styles，控件具体状态放 src/ui，工作区级组合放 src/workbench，共享图像业务样式放工具家族。
3. 用代表性的普通表单、专业紧凑编辑器和全屏创作工作区验证 Light／Dark、focus-visible、reduced-motion、320／390px 以及长文案。对弹层再覆盖滚动、嵌套和 Portal，对轮播、媒体预览和文件导出覆盖对应入口。
4. 工具局部样式继续由工具拥有。避免把工具 SCSS、以 Base UI 或 CodeMirror 实现的浮层／编辑器及高清创意素材聚合进公共入口。核对 CN／Global 正式工具路由实际首屏 CSS 和 Vite 懒依赖清单。
5. 最后做 E 类选择器清理。实际浏览器消费、动态类访问、:global、原始 CSS 导出和 Lab／Fixture 守卫均属于扫描结论的必要校对来源。
