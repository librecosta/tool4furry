# Tool4Furry — Agent Entry

## Repository Purpose

开源浏览器工具箱，Astro SSG + 按需 React + TypeScript。全站 Astro、React、29 款工具及 DEV Lab 使用 SCSS Modules / CSS Variables，V0.9 已移除 StyleX。保持工具业务独立，以实际源码、测试和最小可复现验证协作。

## Current State

- Image Converter、Image Resize & Crop、Palette Extractor、Image Compressor、Comic Page Organizer、Image Watermark、EXIF Metadata、PDF Merge、PDF Split、Images to PDF、ZIP Manager、Batch File Renamer、File Hash、Text Cleaner、Text Diff、Subtitle Tools、JSON Formatter、URL & Base64、Timestamp Converter、Color & Contrast、Audio Trimmer、Markdown Editor、Video Frame Extractor 、CSV / JSON Converter、Code Image Generator 、SVG Converter、Regex Tester 与 UUID Generator 二十八款工具均为 Published。CN/Global 双语正式构建与产物守卫通过，**两个地区均未部署**。源码 Published 不代表部署授权。
- 当前没有后端、数据库、SSR 服务或用户系统。Lab 仅供 DEV，不能进入生产路由/资源图。
- Image Compressor 已完成 B1-D1 SEO 与 Beta 资格收尾，保留 C1-R1 最长边步进器；EXIF Metadata 已完成 B4-D1 双语 SEO 与 Beta 收尾；Image Watermark 已完成 B3-D1 双语 SEO 与 Beta 收尾；Comic Page Organizer 已完成 B2-D1 双语 SEO，并按维护者明确要求提升为 CN/Global Published；转换归档真实落盘验收仍缺证据，不能声明 L2 已全部通过。当前能力、审计证据和 L3 边界见 [基础图片工具说明](docs/image-basics.md)。
- Image Resize & Crop 已完成 A1-D2 Beta 资格审计；单张裁剪、批量缩放、双语静态页面与所需资源进入两地区正式构建。实现、资格证据及 L3 未测范围见 [Resize/Crop 说明](docs/image-resize-crop-implementation.md)。A1 已收尾，不继续扩展裁剪工作区。
- Palette Extractor 已完成 A2-D2 Beta 资格审计；有界提色、色卡编辑/图片取色和 PNG 分享卡进入两地区正式构建，首页复用既有画家/动画师精选。证据与 L3 边界见 [Palette 说明](docs/palette-extractor.md#a2-d2-beta-资格审计2026-11-01)。A2 已收尾，不继续新增功能阶段。
- 当前能力与 D2 证据见 [Converter 说明](docs/image-converter-implementation.md)；旧阶段的 Draft、零工具、三格式和 CN-only 结论属于历史。

- V0.8 两批已增加 22 款通用工具初版（15 + 7）；PDF Merge / PDF Split / Images to PDF / ZIP Manager / Batch File Renamer / File Hash / Text Cleaner / Text Diff / Subtitle Tools / JSON Formatter / URL & Base64 / Timestamp Converter / Color & Contrast / Audio Trimmer / Markdown Editor / Video Frame Extractor / CSV / JSON Converter / Code Image Generator / SVG Converter / Regex Tester / UUID Generator 已完成各自双语静态 SEO 与核心输出复核并具备 CN/Global Published 源码资格。QR Code Generator 保持 Draft；最新远程 CI 状态单独记录，不能把本地验收等同于 L2 七项全部通过。PDF Split 的预览使用按需本地 PDF.js，真实输出仍由 pdf-lib 负责；三款 PDF 工具在点击下载时生成安全文件名和本地毫秒时间戳。Images to PDF 保留画廊排序、预览和宽松非阻断资源策略。Batch File Renamer 保留 Quick/Advanced 文件名组合器和 ZIP 原字节输出。File Hash 默认 MD5，五算法多文件自动计算、比对、复制与 TXT 导出；单 Worker / 2 MiB 分块和内嵌 WASM 按需加载，无旧 32 MiB 配额，完整 hash-wasm / 上游许可随工具交付。Text Cleaner 使用按需 CodeMirror 双编辑器，快速模式保留缩进，高级规则独立保存并明确生成 LF/CRLF；无旧 50 万字符配额，完整编辑器 MIT 通知与 Text Diff、Subtitle Tools 共享。Text Diff 使用专属 Worker 进行实时逐行比较，支持双行号、两行上下文、EOF 差异、忽略行尾空白与可读 TXT 报告，完整 diff BSD 通知随工具交付。Subtitle Tools 保留 SRT/WebVTT 双向转换、默认示例、分页 Cue 列表、整体偏移、单条编辑与通过校验后才应用的 CodeMirror 源码草稿；不支持 NOTE/STYLE/REGION，转换到 SRT 提示元数据损失。详情页统一静态标题像素图标，相关推荐直接复用目录 ToolCards，资格过滤不变。共 29 款工具（28 Published / 1 Draft）。实际能力、限制和验证见 [通用工具说明](docs/general-toolbox-v0.8.md)。

- CSV / JSON Converter 完成 B18-D2 双语静态 SEO 与正式产物验收，取得 CN/Global Published 源码资格。专属 Worker 分块读取 CSV 并保留 JSON 数字字面量。下载使用浏览器本地毫秒时间戳，同毫秒重复点击时追加序号。工作区、Worker 和局部样式按需交付。[转换与验收](docs/general-toolbox-v0.8.md#csv--json-converter--v08-b18-d1)
- Code Image Generator 完成 B19-D2 双语静态 SEO、Registry 文案和实际输出复核。维护者明确批准 CN/Global Published。专属 Worker、字体、预设缩图、选择器及 Creative Collection · Vol. 01 随当前地区合格消费者按需交付。[发布复核与证据](docs/evidence/b19-code-image/README.md#b19-d2-发布复核)
- SVG Converter（`svg-converter`）完成 B20-D2 双语 SEO 与输出复核，取得 CN/Global Published 源码资格。独立静态 SVG 策略验证源码及内嵌资源，预览和导出使用隔离图片上下文。位图工作区、描摹 Worker 和 ImageTracerJS 按需加载。[转换契约与实测](docs/evidence/b20-svg-converter/README.md#b20-d2-正式产物验收)
- Regex Tester（`regex-tester`）完成 B21-D2 双语静态 SEO 与正式产物复核，取得 CN/Global Published 源码资格。匹配列表窗口化渲染，匹配选项、解释和执行详情按需展开。专属 Worker 执行原生 JavaScript 正则，regexpp 及完整 MIT 通知和工作区按工具交付。[执行边界与实测](docs/evidence/b21-regex-tester/README.md)
- UUID Generator 完成 B22-D2 双语静态 SEO，取得 CN/Global Published 源码资格。快速模式使用 Web Crypto，v7 与高级模式共享时间状态。高级生成、验证解析、结构图及完整 MIT NOTICE 由工具按需交付。B22-D2 时每地区有 56 个工具详情页。[正式产物验收](docs/evidence/b22-uuid-generator/README.md#b22-d2-正式产物验收)

- JSON Formatter 完成 B10-D2 双语 SEO 与输出复核，具备 CN/Global Published 源码资格。复用 CodeMirror 双编辑器，支持严格保真的格式化与压缩、行列定位、分页只读树和完整 JSON 下载。专属同源 Worker、按需 JSON 语言包及 MIT 通知受正式产物守卫约束。验证和实际资源边界见 [通用工具说明](docs/general-toolbox-v0.8.md#json-formatter--v08-b10-d2-seo-与-beta-资格)。

- URL & Base64 完成 B11-D2 双语 SEO 与 TXT 复核，具备 CN/Global Published 源码资格。复用 CodeMirror 双编辑器，支持快速/高级、三种 URL 规则、标准 Base64 与 Base64URL、严格 UTF-8、反向查看及专属 Worker。URL & Base64 与 Subtitle Tools 的默认演示统一为英文。功能与验证见 [通用工具说明](docs/general-toolbox-v0.8.md#url--base64--v08-b11-d2-seo-与-beta-资格)。

- Timestamp Converter 完成 B12-D2 双语 SEO 与真实剪贴板复核，具备 CN/Global Published 源码资格。快速模式支持精确秒/毫秒和 UTC/浏览器本地日历输入，高级模式支持带偏移的 ISO 输入及 IANA 展示。DST 缺失和重复本地时间均拒绝转换。共享 DatePickerField / TimePickerField 首次随正式工具按需交付。[通用工具说明](docs/general-toolbox-v0.8.md#timestamp-converter--v08-b12-d2-seo-与-beta-资格)
- Color & Contrast 完成 B14-D2 双语静态 SEO，获得 CN/Global Published 源码资格。正式产物已复核前景与背景的颜色格式转换、WCAG 2.2 未舍入阈值、单侧修正、选色浮层和真实剪贴板。工具实现和共享选色样式按消费方交付，现有 react-colorful MIT 许可随工具提供。[验收记录](docs/evidence/b14-color-contrast/README.md#b14-d2-正式产物)

- Video Frame Extractor 完成 B17-D2 双语静态 SEO 与正式产物验收，取得 CN/Global Published 源码资格。使用真实帧 PTS 导航，逐帧提取排除范围起点之前及终点上的帧。视频 Worker、样式及 NOTICE 随工具按需交付。[视频取帧说明](docs/general-toolbox-v0.8.md#video-frame-extractor--v08-b17-d1)
- Audio Trimmer 完成 B15-D2 双语 SEO 和 CN/Global Published 源码资格审计。试听与导出共用样本裁切计划，媒体 Worker、编码 Worker、WASM 与许可证按需交付。MP3 默认 192 kbps，浏览器不支持时回退至可用格式。完整 LAME 对应源码、Bridge、构建及替换材料随工具交付。[音频实现和验收](docs/general-toolbox-v0.8.md#audio-trimmer--v08-b15-波形与-beta-资格)

- QR Code Generator 完成 B13-D2 双语静态 SEO。Standard 默认作品的 PNG、SVG、JPEG 均通过双解码器复检。SP1 默认作品在确认的格式及尺寸中均未完整读回，发布资格保持 Draft，待维护者确认。预览验码供参考，验证文件格式与当前作品后可直接下载。Image Fusion DEV Lab 共用分类矩阵，正式构建隔离工具及 Lab 私有资源。[当前工作台](docs/general-toolbox-v0.8.md#qr-code-generator--b13-2d-r2-e0) · [D2 复检](docs/evidence/b13-d2-publication/README.md)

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
- **地区/语言**：CN/Global 独立产物。将语言定义写入 [Locale Registry](src/i18n/locale-registry.ts)，由 [Region Registry](src/config/region.ts) 决定目标、审阅、正式及 DEV 候选资格。两区正式语言为简中与英文。Global 的七个候选语言可在独立九语产物中联合验收，逐语种记录人工、法务审阅及维护者批准后提升资格。语言切换同源，切站由真实链接跨区。HTML 与 Sitemap 共用 [页面替代图](src/site/page-variants.ts)，跨域关系依赖部署验收快照。参见 [I18N-E 验收](docs/evidence/i18n-e/README.md)。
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

按下面政策选最小充分验证；实际命令及适用场景见 [playbook](.agents/playbook.md#验证选择)。完整工程命令仍为 `pnpm check`、`pnpm test`、`pnpm build:cn`、`pnpm build:global`，不替换为模板命令。

check/build 前停止两个 DEV 服务，不混用同地区缓存；日常定向验证，完整 CI 优先由既有 GitHub Actions 执行。报告未测平台，不以 jsdom 或手机视口模拟代替真实浏览器/移动设备证据。

## MVP Beta release policy (2026-10-10)

This policy supersedes conflicting mandatory cross-browser/device/resource-matrix release requirements in V0.4-A/B documents. Preserve historical evidence, safety checks, format verification and necessary automated tests. A policy update does not authorize publication.

- **L1 — Daily development:** UI/copy/style changes need relevant behavior and necessary viewports only; controls/state changes need related tests; image-core changes need the affected formats, failures and actual outputs verified. Documentation-only changes need text consistency, diff review and `git diff --check`. Do not repeat all browsers, all Lab regressions, the full test suite or both regional builds for every small change; full CI primarily runs in existing GitHub Actions.
- **L2 — MVP Beta:** all seven requirements must hold:

  1. Existing GitHub Actions CI passes.
  2. At least one real Chromium browser completes import, conversion, preview and download.
  3. Actual output format, MIME, file contents and downloaded result are correct.
  4. Desktop and common phone viewport layouts are usable without blocking interactions.
  5. Runtime capability detection safely disables unsupported encoders or reports an explicit error.
  6. No known data corruption, severe crashes or other blocking issues remain.
  7. The maintainer makes the final decision to enter Beta.

- **L3 — Compatibility follow-up:** after Beta, target Firefox, Safari/WebKit, real iOS/Android devices and performance testing according to feedback and need. A full browser/device matrix or universal resource-limit validation is not a Beta prerequisite. Record untested platforms and resource-limit uncertainty honestly; never claim universal compatibility. Known blocking defects still block L2.
