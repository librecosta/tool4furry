# Tool4Furry — Agent Entry

## Repository Purpose

开源浏览器工具箱，Astro SSG + 按需 React + TypeScript。全站 Astro、React、29 款工具及 DEV Lab 使用 SCSS Modules / CSS Variables，V0.9 已移除 StyleX。保持工具业务独立，以实际源码、测试和最小可复现验证协作。

## Current State

- 全部 29 款工具为 CN/Global Published。CN 正式提供中英文，Global 正式提供十五种语言。两区尚未部署。工具与语言资格分别来自工具 Registry 和 Region Registry。
- QR Code Generator 按 RC-A 维护者决定取得源码资格。保留 SP1 和现有创意风格，预览验码为参考提示。实际背景、格式、限额和历史软件解码结果见 [工具说明](docs/general-toolbox-v0.8.md#qr-code-generator--b13-2d-r2-e0) 与 [RC-A 验收](docs/evidence/rc-a/README.md)。
- 首页和导航精选由独立的人工名单管理。完整工具箱、分类、身份和相关推荐继续使用 Registry 投影。详见 [首页与导航](docs/site-homepage.md)。
- 当前没有后端、数据库、SSR 服务或用户系统。Draft、Lab 和 Fixture 隔离继续有效。模块入口、各阶段实测及剩余兼容事项见 [文档索引](docs/README.md)。
- I18N-F 完成十五语扩展。RC-B 已完成正式产物复核和部署准备，首次生产部署需明确授权。详见 [RC-B 验收](docs/evidence/rc-b/README.md) 与 [部署说明](docs/deployment.md)。

## Start Here

1. 核对当前分支、工作区、任务范围和禁止事项。
2. 按需阅读 [.agents/architecture.md](.agents/architecture.md)、[.agents/playbook.md](.agents/playbook.md)。
3. 阅读相关契约：[兼容性](contracts/compatibility.md)、[发布](contracts/publication.md)、[图片处理](contracts/image-processing.md)、[上游](contracts/upstream.md)。
4. 从 [docs 索引](docs/README.md) 找当前模块说明，再检查对应源码和测试；重要架构变化另查 [ADRs](docs/decisions/README.md)。无需每次通读所有 History/Research/Evidence。

## Repository Map

| 位置 | 所有者 / 职责 |
| --- | --- |
| `src/pages/`、`src/layouts/`、`src/components/` | 静态路由、SEO、站点/首页 UI |
| `src/site/`、`src/config/`、`src/i18n/` | 内容/发现投影、地区与语言 |
| `src/tools/` | 元数据 Registry、Loader、ToolRuntime 及工具业务 |
| `src/ui/`、`src/workbench/` | 受控原语、可选工作区布局 |
| `src/styles/`、`src/visuals/`、`src/lab/` | 样式、正式视觉增强、隔离的 DEV 演示 |
| `tests/`、`scripts/`、`.github/workflows/ci.yml` | 行为测试、静态守卫和既有 CI |
| `.agents/`、`contracts/`、`docs/` | 执行上下文、稳定约束、当前说明与历史证据 |

## Sources of Truth

优先级从高到低：

1. 当前源码与实际行为测试。
2. 类型、配置、Schema、构建契约及机器可读约束。
3. 当前 `contracts/` 与已接受 ADR。
4. 当前模块说明。
5. 历史设计、研究及验收记录。

发现冲突先核实代码与测试，标记过时说明并在当前入口记录真实状态；不能静默改写旧结果，也不能为了文档一致而改变已验收行为。

## Critical Rules

- **可用性**：Registry 的 `status` + `regions` 是唯一发布来源；DEV 为本地区 Draft + Published，生产仅 Published。Loader/Vite 只投影该状态，不新增发布开关、路径或 Store，不泄漏 Draft/Lab/Fixture 及其专用资源。
- **地区/语言**：CN/Global 独立构建。将语言定义写入 [Locale Registry](src/i18n/locale-registry.ts)。[Region Registry](src/config/region.ts) 的 `targetLocales` 描述支持范围，`publishedLocales` 是唯一语言发布资格。开发预览不改变资格。英文回退可追踪，正式页面的主要 SEO 内容应具有实质性本地化。语言切换同源，切站使用真实链接。HTML 与 Sitemap 共用 [页面替代图](src/site/page-variants.ts)，跨域关系依赖实际部署快照。
- **新增可见文案**：站点及共享工作区文案使用英文基准、类型化 Key、命名参数与构建期投影。工具/共享控件资源按所有权放在 `src/i18n/resources/`，静态 SEO、目录与法务保留结构化内容。Worker 和业务错误使用稳定错误码或消息键及必要参数，显示时本地化。显式记录有意保留的英文，用 `pnpm i18n:check` 检查源 Key、参数、复数、生产投影和回退报告。操作见 [本地化指南](docs/research/i18n/localization-guidelines.md)。
- **默认演示数据**：内置默认示例、首次载入样例及 Load Sample 演示内容默认使用英文，跨地区和界面语言保持一致。标签、帮助、错误和 SEO 继续按 locale 本地化。用独立测试覆盖多语言与特殊字符，保留用户输入的 Unicode 支持。只有工具明确以某种语言的文本为处理对象且有充分理由时才可例外。
- **日期与时间输入**：正式工具默认使用 `src/ui/date-time/` 的共享 DatePickerField / TimePickerField，通过站点自有面板提供选择体验。组件负责文字输入、格式检查和选择，时区、夏令时与业务合法性由工具核心判断。仅实际使用的工具按需引入，避免接入全站入口。TextField 的原生 date/time 类型保留给特殊或历史场景。
- **静态与交互**：页面正文、唯一 H1、指南/FAQ 保留 Astro 静态输出；固定 ToolRuntime/LabRuntime 才挂必要 React，工具实现懒加载。无全站 React Provider/业务 Store；静态页面受精确脚本审计，不随意加 JS 或 preload。
- **所有权**：WorkbenchShell 只管布局/插槽/面板，UI 原语受控；文件、设置、任务和释放归工具。不得因断点切换或开关面板重建业务状态。具体 Canvas/预览合同见 [工作区说明](docs/workbench-appearance.md)。
- **文件表单布局**：具备文件导入、文件列表以及参数或操作面板的 Form/Batch 工具，默认采用左侧文件与预览、右侧设置与操作的布局。优先复用 `src/workbench/form-tool-layout.module.scss` 和既有 WorkbenchShell，不自行创建重复的双栏样式。复用同时包括完整设置面板、标题、间距、空状态、嵌入式模式切换和操作区，以 Image Converter 为视觉基准；仅复用左右列不算完成。没有真实参数时不得为了填充设置栏添加无意义控件。Canvas、单一输入工具及其他不适用场景可以例外，例外应有明确理由。
- **文本工作区**：大段文本、结构化文本、代码及需要编辑器能力的工具默认复用 `src/ui/text-editor/` 的 TextEditor / TextEditorPane；TextWorkbench 提供上方规则、下方等宽输入/结果的布局，不套用文件工具的 350px 设置栏。短文本、单行设置和简单备注仍可用 TextField/TextAreaField，不批量迁移旧工具。编辑器只拥有编辑状态与生命周期，语言扩展按需传入；算法、规则、复制/下载与任务有效性归具体工具。
- **样式**：组件、工具和 Lab 使用所有权内的 SCSS Modules；`global.scss` 只负责 reset、字体与基础规则，`tokens.scss` 是完整 `--t4f-*` 主题值的唯一来源。层顺序为 reset → base → t4f-controls → t4f-ui → t4f-tools；工具通过 className 在工具层覆盖公共控件，状态与响应式优先级须明确，不依赖 Chunk 顺序。同步 head 控制器只通过 `data-appearance` 管理主题与偏好，Portal 继承根变量；不恢复 StyleX、运行时 CSS 注入器或主题 Provider。见 [样式基础](docs/styling-foundation-v0.9.md)。
- **编辑器内部样式例外**：CodeMirror 必需的运行时规则仅限 `.cm-editor` 内部；内部覆盖由引用现有变量的 scoped `EditorView.theme` 管理，因为其未分层规则优先于 layered SCSS。外壳、尺寸、面板和操作仍由 SCSS Modules 管理，不增加全站注入器或第二套主题值。编辑器、依赖及完整 NOTICE 只从使用它的工具懒加载，Draft 专用资源不得进入正式产物。
- **静态素材**：组件内部图片、插画与工具图标默认放在 `src/assets/`，用 Astro/Vite 静态导入参与构建；只有确实需要固定公开 URL 或原样独立分发的品牌、Favicon、OG、法律声明等资源放在 `public/`。不将 Draft 私有素材提前导入公共模块；既有 Worker/WASM、局部 CSS 与按需许可证维持工具所有权。字节必须保持的 PNG/AVIF 使用 `?url&no-inline`，不交由图片优化器重编码。
- **固定 DEV 端口**：CN `4321`、Global `4322` 由 `src/config/dev-origins.mjs` 唯一定义。未经维护者明确要求，禁止修改端口、引入备用端口或关闭 `strictPort` 来绕过占用。占用者可能是维护者自行启动的同仓库服务；先确认归属，再通过 `pnpm dev stop` 或已核实的精确 PID 停止旧实例，仍用原端口调试。归属不明时保留进程并报告，不误杀、不改端口。操作步骤见 [playbook](.agents/playbook.md#本地服务与固定端口)。
- **本地文件与隐私**：不上传/持久存储用户文件；不削弱真实输出、默认隐私、版本隔离与取消保证，资源策略按工具授权调整。名称不触发编码，失效结果不得下载或进入 ZIP。详见图片处理契约。
- **本地资源策略**：纯浏览器本地工具原则上采用宽松、用户可控的资源策略；人为预算优先作为性能提醒，只有真实技术、安全或数据正确性边界才硬性拒绝。按工具授权逐项调整，不借此批量放宽其他工具的现有预算。
- **范围与授权**：最小完整修改，不顺带依赖升级、重构或伪造工具。保留 BSD 和第三方授权。未经授权不合并发布分支、创建 Release/Tag 或部署；当前流程为 `develop → PR → pre-master → PR → master`。
- **本地提交**：有改动的任务完成后默认提交到本地；推送须有维护者明确要求，并以最新指令为准。不把“本地提交”自动扩展为推送、PR、合并或发布。

## Verification

按下面政策选最小充分验证，实际命令及适用场景见 [playbook](.agents/playbook.md#验证选择)。完整工程检查包含 `pnpm check`、`pnpm i18n:check`、`pnpm test`、`pnpm build:cn` 和 `pnpm build:global`。

check/build 前停止两个 DEV 服务，不混用同地区缓存；日常定向验证，完整 CI 优先由既有 GitHub Actions 执行。报告未测平台，不以 jsdom 或手机视口模拟代替真实浏览器/移动设备证据。

## MVP Beta release policy

- **L1 — Daily Development**。按改动范围选择必要的类型检查、测试、浏览器复核和构建。文档修改以内容、引用及 diff 检查为主。
- **L2 — MVP Beta**。以核心功能可用、实际输出正确、必要工程检查和维护者产品决定为基础。发现明确数据损坏、严重安全问题、隐私泄漏或核心流程失效时及时报告并优先解决。普通 UI 缺陷、局部艺术效果、部分设备兼容差异及非核心限制可如实记录，由维护者决定是否随 Beta 交付。
- **L3 — Continuous Improvement**。按真实反馈改进浏览器兼容性、移动体验、性能、翻译、创意算法及视觉。兼容性和参数组合按风险抽查。验收结果与发布决定分别记录，未测项保留证据边界。
