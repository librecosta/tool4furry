# 前端设计收敛计划

G0 审计基线为 `806d646`。下列变更按 G1–G4 排列。建议先从重复消费现有视觉配方的组件入手，再决定是否扩大抽取范围。工具的业务数据、操作语义、品牌视觉和资源加载继续由现有实现约束。

## 样式及依赖归属

| 层 | 现行源码与建议归属 |
| --- | --- |
| 主题与站点基础 | `src/styles/tokens.scss` 是两套外观色值的来源，`theme.ts` 和 `appearance-controller.js` 负责主题选择，`global.scss` 负责字体、基础元素及页面根。颜色分别按表面、操作、选中、焦点和反馈理解。共用空间、圆角、层级与时长优先从既有值取用。同色的 token 可以保留各自的设计语义。 |
| CSS 优先级 | `src/styles/_layer-order.scss` 声明 `reset → base → t4f-controls → t4f-ui → t4f-tools`。`src/ui/controls.module.scss` 同时定义原语层和组合规则。`form-tool-layout.module.scss` 位于 Workbench，CSS 仍在 `t4f-tools` 层，二维码等工具在同层进一步设置尺寸。文件路径体现维护归属，层顺序体现级联。先记录真实覆盖结果，再评估是否迁移规则所在层。 |
| 受控 UI | `src/ui/` 提供按钮、字段、浮层、文件交互及日期时间等。无障碍名称、键盘行为、焦点、禁用和加载状态由组件契约承担。CodeMirror 的内部皮肤走作用域内的 `EditorView.theme`，外层尺寸及焦点表面走 SCSS Modules。`UiProvider` 保留在 `ToolRuntime` 与 `LabRuntime` 根。 |
| Workbench | `WorkbenchShell.tsx`、`form-tool-layout.module.scss` 和 `TextWorkbench` 提供布局与组合配方。Canvas 持有面板可见状态与焦点，表单拥有宽度、列、间距和窄屏顺序，文本双栏拥有独立断点。工作区消费 UI，工具给工作区传入槽位。 |
| 工具与站点组合 | 文件、任务、配方、预览和导出都由工具维护。QR 的 ECC、Finder、风格轮播和 Code Image 的画布工具栏分别拥有局部外观及交互。站点导航由 `src/components/site/` 的 Astro 与 React 实现消费同一导航数据与样式。当前双栏精选、左七分类、右两精选以及十五语菜单属于站点组合。 |
| DEV 与交付 | `src/lab/` 消费真实组件与合成样本。`scripts/tool-style-scope.mjs`、`astro.config.mjs` 和 `scripts/verify-build.mjs` 管理实际样式所有者、首屏链接、私有 chunk 与 Lab 隔离。移动共享规则时同时检查 owner 路由、Vite 懒加载和浏览器请求。 |

直接 import 检索未在 `src/ui/` 或 `src/styles/` 中找到直接指向具体工具模块的相对依赖。`WorkbenchShell` 从 `tools/types` 导入类型，这是元数据边界。Workbench 的分段 CSS 被 QR、时间戳、ZIP 和文本等工具复用，是当前最明确的跨布局共享案例。创造独立视觉表现的颜色、尺寸、画布坐标和动画值先留在局部样式。共享图标尺寸、控件密度、焦点配方或动效变量应有实际消费者、相同使用语义和可比的视觉证据。

## DEV UI Gallery

沿用 `/lab/ui/`。现有 `src/lab/UILab.tsx` 直接使用 Button、IconButton、TextField、TextAreaField、SelectField、CheckboxField、SliderField、Tooltip、ConfirmDialog 和 Toast。示例通过受控状态触发加载、禁用、错误、确认和通知。`/lab/files/` 已使用真实 FileDropzone、ScrollDock、确认和通知。Workbench 的真实组件另有 `/lab/form/`、`/lab/batch/`、`/lab/canvas/` 三个示例。Gallery 优先扩充 UI 页面，并从 UI 页面链接有交互的文件和布局示例。

| 展示区 | 推荐补齐及验证方式 |
| --- | --- |
| Token 与排版 | 简短样本并排使用当前根变量，覆盖表面、正文/次要文字、操作与反馈色、空间和层级。在真实站点外观开关下切换 Light/Dark。使用现有字体链显示短标签、长德语标签和混排中文/日文。 |
| 操作与选择 | 延续真实 Button 的 primary、secondary、ghost、danger、sm/md、加载和禁用状态，加入有意义的图标名。为实际选择控件提供单选、切换和 tab 各自的示例，用键盘验证选中和焦点，保留不同的导航语义。 |
| 字段与浮层 | 现有字段补齐 NumberStepper、DatePickerField、TimePickerField 的受控例子。展示标签、提示和错误关联、窄屏选择器位置。通过真实 Tooltip、ConfirmDialog、HelpPopover、Toast 和 Canvas Sheet 演示同层、嵌套、Escape 和焦点回归。 |
| 文件与布局 | 使用合成小文件和现有 FileDropzone、FileTaskList、FilePreviewDialog。在 Form、Batch 和 Canvas Lab 用真实 WorkbenchShell 验证表单空态/有文件、Canvas 桌面/窄屏和单实例状态。普通工具素材、高清 AVIF 和工作区 Worker 继续由各自入口取得。 |
| 动效与密度 | 从真实组件演示 hover、键盘 focus、selected、disabled、loading、error、compact 和 regular。记录 reduced-motion 和长文案布局；hover 用真实指针，focus 用真实 Tab。动画基础沿用现有变量、`motion.module.scss` 和组件指定的反馈规则。 |

每块给出组件的源码路径、最小用法及可观察状态。`pnpm dev` 同时启动 CN `127.0.0.1:4321` 和 Global `127.0.0.1:4322`。从对应站点的 `/lab/ui/` 进入，在真实站点壳检查中英文及长文本布局。以 1280px 和 390px 为常见复查视口，只有紧凑浮层或溢出风险时增加 320px。同一示例支持默认主题切换和系统 reduced-motion。拓展 `src/lab/` 中的真实示例即可复用现有基础，组件库文档和依赖保持轻量。

`src/lab/routes.ts` 只在 DEV 输出页面，`src/pages/lab/[mode].astro` 已标记 `noindex`。`LabRuntime.tsx` 的 DEV 保护和 Astro 的 Lab 客户端入口排除都保留。若示例新增入口、样式或素材，以正式构建产物核对页面、脚本、CSS、发现文件和素材无泄漏。Gallery 是组件发现及验证工具，不增设发布资格或审批。

## 当前规范与历史说明

| 现行入口 | 核实结果与后续处理 |
| --- | --- |
| `AGENTS.md`、`.agents/playbook.md`、`contracts/publication.md` | 三者继续沿用 RC-A 的 L1/L2/L3。Playbook 已将纯文档和受影响 UI 的检查分开，发布契约仍由工具 Registry、地区语言投影及正式构建承担。审阅这些现行入口未发现重新启用七项机械门槛。把组件发现入口加到现有导航，保留按影响范围验证。 |
| `.agents/architecture.md:30,77,82` | 第 77 行仍写 Global 英文加八语，当前 Region Registry 为十五语。第 30 和 82 行关于 Astro 无需列工具的说法限定为**工具资格和一般注册**。当前已有专属 chunk 配置及首屏 CSS owner 映射，是资源交付例外，继续以现有 build guard 验证。 |
| `docs/workbench-appearance.md:50,70` | QR 工作区仍被称为 DEV，Markdown Editor 被列作 Draft。两者当前定义均为 CN/Global Published。该页应继续保留工作区布局/API 和懒加载说明，纠正发布状态并链接 Registry / 现行发布契约。Finder 和作品预设共用轮播组件时各自的图像来源仍归 QR。 |
| `docs/README.md`、`docs/ui-primitives.md` | 现有 UI 指南声明 API 以源码为准，保有早期证据。后续在当前段补上日期时间、文本编辑器与 Gallery 的入口，并把已入表的 NumberStepper 和文件预览关联真实样例。文档导航将国际化“最后六语路线”改成已有正式交付，旧验收从历史入口访问。 |
| `docs/visual-foundation.md`、`docs/styling-foundation-v0.9.md` | 保留原来的主题值、StyleX 验收、8 Published / 21 Draft 和当时构建页数等时间点证据。视觉基础中的“当前 V0.5-C4-A”容易与文首 V0.8 和 tokens 源码冲突，后续明确为历史。通过一个当前入口分别链接 token 源码、层顺序、组件和验证证据。 |
| `docs/history/`、`docs/research/` | 历史假设和实验结论保留原时点，入口标注适用阶段。例如国际化 translation-inventory 的 28 Published / 196 个潜在组合、source-audit 的双语及 I18N-B 待办是该阶段的审计口径。旧二维码 3D 沙盘、地貌实验及历史扫码结果继续从原研究记录访问。当前约束链接到现行模块、测试或契约。避免把历史条件提升为生产门槛。 |

AGENTS 适合保留跨仓不变量和查阅入口。架构文档保留依赖方向。Workbench 文档记录布局用法与例外，准确数字以 SCSS 为准。UI 指南注明组件接口、何时复用，以及一到两个成熟工具例子。发布和隐私边界仍查既有契约。G0 的组件清单和样式审计作为证据，不需要把所有档案抄成第二份手册。

## G1–G4 实施顺序

| 阶段 | 实施建议 | 验证依据 |
| --- | --- | --- |
| G1 · Shared Visual Foundation | 在现有 `/lab/ui/` 补齐 Gallery。先用 Button、SelectField、DatePickerField 和 ConfirmDialog 验证现有 token、紧凑控件和焦点覆盖。对 `controls.module.scss` 与 Workbench 的分段配方列出实际重复项，支持现有颜色和状态，不先增加更多主题色或结构。 | 两主题、桌面和窄屏的实交互示例，关注键盘、错误、长文案、reduced-motion 和 Portal。两区正式构建复用现有 Lab 隔离守卫。 |
| G2 · Workbench & Tool Convergence | 先迁共享视觉公因数，再按实际语义迁移控件。优先检查 Image Converter、Batch File Renamer 和 ZIP Manager 的 `form.segmented`，以及 JSON Formatter / URL & Base64 中相近的选择组合。Comic Page Organizer 的 `radiogroup`、QR 模式真正的 Tabs、Regex 的 flags 和画布的独立命令继续分别拥有其角色、事件和按键。若可共享，只共享被证实相同的样式或受控行为。再评估 Web 工具通用字段密度、操作组、菜单和空态，保留文件、画布和文本的不同布局。 | 每类先选一到两个真实消费者。对照 G0 截图、计算尺寸与焦点行为，并检查 form submit、disabled/loading、数据保留、真实文件下载及资源图。只有移除最后消费者且确认无信号差异时才删除旧样式。 |
| G3 · Documentation & Repository Governance | 修正文档表中确认的陈旧说明，从 AGENTS、架构和文档索引分别指向同一组件入口。Guide 每类列真实组件、适用范围、成熟工具及有理由的例外。维护来源优先级，避免重复精确尺寸、再次引入审批或把 Lab 当作产品验收证据。 | 文档和源码交叉检查，确认现行链接、历史证据完整、现行政策独立于历史判断。纯文档按 Playbook 检查链接与 diff。 |
| G4 · Governance Verification | 按实际迁移范围做最终回归。复拍受影响代表页并与 G0 同条件比对，检查桌面/手机、两主题、长文案、键盘、嵌套浮层和独有工作区。针对实际改动复验交付及资源边界。 | `tests/react-styling.test.tsx`、`tests/styling-foundation.test.ts`、`tests/workbench.test.tsx`、`tests/visual-contrast.test.ts`、相关工具行为测试和两区正式构建。已验证范围与剩余设备差异分开记录。正式站点页面没有 Lab 及研究资源。 |

首个可交付切面建议以现有 Button、Field 和 Overlay 补成 Gallery，并用两个共享分段样式的文件工作区作为 G2 小样。二维码、代码分享图、Regex 及文本工作区最先用于验证边界，抽取优先来自业务语义重合的部分。单次变更按实际风险验证。
