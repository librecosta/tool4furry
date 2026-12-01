# 发布与地区契约

## 状态含义

| 概念 | 含义 |
| --- | --- |
| Draft | 开发中的真实工具；只在 DEV 当前地区可访问，不进入正式站点 |
| Published | 维护者批准的源码功能资格，可以参与所登记地区的正式构建 |
| 正式构建 | 生成可独立托管的静态页面与所需资源，不执行上传或上线 |
| 实际部署 | 将产物发布到托管环境的独立操作，需要明确授权 |

Registry 当前有 29 款工具，28 款取得 CN/Global Published 源码资格，QR Code Generator 处于 Draft。**两个地区均未部署**。

Image Resize & Crop (`image-resize-crop`) 已通过 A1-D2 L2 审计，并依据维护者本任务授权提升源码资格。两地区正式构建包含其双语页面、按需实现、局部裁剪 CSS 和完整 ISC 许可声明；其他 Draft、Lab 和 Fixture 继续隔离。审计证据与 L3 边界见 [模块说明](../docs/image-resize-crop-implementation.md#a1-d2-beta-资格审计2026-10-31)。

Palette Extractor (`palette-extractor`) 已通过 A2-D2 L2 审计，依据维护者本任务授权提升源码资格。两地区正式构建包含双语页面、按需实现、局部选色器样式及 Color Thief / react-colorful 完整 MIT 通知；首页既有画家/动画师精选 ID 继续受 Registry 过滤。证据与 L3 范围见 [模块说明](../docs/palette-extractor.md#a2-d2-beta-资格审计2026-11-01)。

Image Compressor (`image-compressor`) 依据 B1-D1 授权通过 Beta 审计后提升源码资格；冻结双语 SEO、批量压缩、四格式输出和 C1-R1 步进器进入正式构建。AVIF 复用既有按需 ST Worker/WASM 与完整许可，不新增发布门；漫画整理的源码发布资格与遗留验收范围见下文。证据与 L3 范围见 [基础图片工具说明](../docs/image-basics.md)。

EXIF Metadata (`exif-metadata`) 依据 B4-D1 授权通过 L2 审计后提升源码资格；冻结双语 SEO、批量无损清理、字段对照与原图预览进入 CN/Global 正式构建，按需实现分发完整 exifr MIT 通知。只复用 Registry 资格，不改变 Loader 或增加发布开关；证据及 L3 边界见 [基础图片工具说明](../docs/image-basics.md#exif-metadata--b4-d1-beta-资格2026-11-02)。

Image Watermark (`image-watermark`) 依据 B3-D1 授权通过 L2 审计并提升源码资格；双语静态 SEO、批量文字/Logo、旋转平铺、严格安全 SVG、按需 AVIF 与完整 react-colorful MIT 通知进入两地区正式构建。复用既有首页身份配置，不新增精选或发布名单。实际证据与 L3 边界见 [基础图片工具说明](../docs/image-basics.md#image-watermark--b3-d1-beta-资格2026-11-02)。

Comic Page Organizer (`comic-page-organizer`) 的 B2-D1 双语 SEO 已更新。2026-11-02 维护者明确要求提升其 CN/Global 源码 Published 资格，本次按要求修改 Registry，不代表 L2 证据补齐。原格式 ZIP/CBZ 已实际下载复检；转换归档真实落盘仍受浏览器安全检查阻断，相关输出验证未覆盖，不可宣称 L2 全部通过。记录见 [基础图片工具说明](../docs/image-basics.md#b2-d1--seo-与-beta-审计进展)。

PDF Merge (`pdf-merge`) 依据 V0.8-B1-D1 授权进入 CN/Global Published；双语静态 SEO、现有 dnd-kit 排序、顺序合并与下载进入正式构建，分发 pdf-lib / dnd-kit 完整 MIT 通知。不改变首批 15 款/次批 7 款的历史集合。真实下载内容复检、构建、CI 与 L3 范围见 [通用工具说明](../docs/general-toolbox-v0.8.md#pdf-merge--v08-b1-d1-beta资格2026-11-04)。

PDF Split (`pdf-split`) 依据 V0.8-B2-D1 授权完成双语静态 SEO、真实 PDF/ZIP 输出复检和必要 Beta 验收，具备 CN/Global Published 源码资格。页面预览按需加载本地 PDF.js / Worker / 二进制资源，完整 Apache-2.0 和附带许可随工具交付；pdf-lib 和 ZIP 仍负责独立验证的输出。该次发布后为 29 款（9 Published / 20 Draft），不新增发布开关或改动其他工具资格。下载命名、实际证据和未测平台见 [通用工具说明](../docs/general-toolbox-v0.8.md#pdf-split--v08-b2-d1-beta-资格2026-11-04)。

Images to PDF (`images-to-pdf`) 依据 V0.8-B3-D2 授权完成双语静态 SEO 与 L2 输出复核，提升为 CN/Global Published。冻结 PNG/JPEG 画廊、排序与预览、直接嵌入和宽松非阻断资源策略；共享 Comic PDF 模块及完整 pdf-lib MIT 通知按实际依赖交付，不改变其他工具资格。该次发布后共 29 款（10 Published / 19 Draft）；实际下载、既有大批量证据、构建与 L3 范围见 [通用工具说明](../docs/general-toolbox-v0.8.md#images-to-pdf--v08-b3-d2-beta-资格2026-11-04)。

ZIP Manager (`zip-manager`) 依据 V0.8-B4-D3 维护者授权提升 CN/Global Published 源码资格。冻结创建/打开双模式、目录选择、单文件下载、所选重打包及自动时间戳命名；Store 打包不保证体积减小，读取支持 Store/Deflate，路径、CRC、加密拒绝和资源预算保持不变。双语静态 SEO 与完整 fflate MIT 通知随按需工具交付。该次发布后 29 款（11 Published / 18 Draft）；真实下载、独立解压、CI 待完成项和 L3 边界见 [通用工具说明](../docs/general-toolbox-v0.8.md#zip-manager--v08-b4-d3-beta-资格2026-11-05)。

Batch File Renamer (`batch-file-renamer`) 依据 V0.8-B5-D1 授权完成双语静态 SEO、Visual Filename Composer 核心操作与真实 ZIP 原字节复核后，提升为 CN/Global Published。可选统一名称、序号及高级起始值/位数/连接符共用 `renamePlan()`，不直接修改磁盘文件；已删除的前后缀/查找替换不再宣传。保留 100 文件 / 单项 32 MiB / 累计 96 MiB / ZIP 输出 128 MiB、安全名称和完整 fflate MIT 交付。该次发布后共 29 款（12 Published / 17 Draft）；实际证据、构建和 CI 结论见 [通用工具说明](../docs/general-toolbox-v0.8.md#batch-file-renamer--v08-b5-d1-beta-资格与详情页展示2026-11-05)。

File Hash (`file-hash`) 依据 V0.8-B6-D3 维护者授权完成双语静态 SEO、Registry 短文案及必要 Beta 输出复核，提升 CN/Global Published 源码资格。默认 MD5，可选 SHA-1/SHA-256/SHA-512/CRC32，多文件导入后自动串行计算；单 Worker 按 2 MiB 分块读取，无旧 32 MiB 配额。比对、完整复制与当前算法已完成项的 TXT 导出保持冻结 UI；MD5/SHA-1/CRC32 不宣传来源认证或现代抗碰撞能力。本地 Worker 和内嵌 WASM 仅从懒加载入口到达，完整 hash-wasm MIT 与必要上游声明随工具交付。该次发布后共 29 款（13 Published / 16 Draft）；实际 Chromium、独立摘要复核、四个正式页面、构建、CI 与 L3 边界见 [通用工具说明](../docs/general-toolbox-v0.8.md#file-hash--v08-b6-d3-seo-与-beta-资格2026-11-05)。

Text Cleaner (`text-cleaner`) 依据 V0.8-B7-D2 维护者授权完成双语静态 SEO、Registry 短文案与真实文本/TXT 复核，提升 CN/Global Published 源码资格。冻结 CodeMirror 双编辑器与快速/高级规则，默认保留行首缩进、清理行尾、合并连续空行并输出 LF；高级可选 LF/CRLF，实际 TXT 字节由工具生成，不承诺保留原混合行尾。旧 50 万代码单元配额已移除，实际规模取决于设备。当时共 29 款（14 Published / 15 Draft），未部署。CodeMirror 编辑器与完整 MIT 通知后来与 Text Diff、Subtitle Tools 共享。当时 JSON Formatter 与 Markdown Editor 仍为 Draft。既有 PDF 预览测试同步问题、正式产物、CI 与 L3 范围见 [通用工具说明](../docs/general-toolbox-v0.8.md#text-cleaner--v08-b7-d2-seo-与-beta-资格2026-11-05)。

Text Diff (`text-diff`) 依据 V0.8-B8-D2 维护者授权取得 CN/Global Published 源码资格。正式构建生成双语 SEO，保留实时逐行比较与可读 TXT 报告。仅 Text Diff 的懒加载入口访问其本地 Worker、报告与完整 diff BSD-3-Clause NOTICE；CodeMirror JS、SCSS 和完整 MIT NOTICE 与 Text Cleaner 共用。该阶段共 29 款（15 Published / 14 Draft），每地区 30 个工具详情页。浏览器、TXT 落盘、CI 和 L3 边界见 [通用工具说明](../docs/general-toolbox-v0.8.md#text-diff--v08-b8-d2-seo-与-beta-资格2026-11-22)。

Subtitle Tools (`subtitle-tools`) 依据 V0.8-B9-D2 维护者授权取得 CN/Global Published 源码资格。保留快速与高级模式、SRT/WebVTT 双向转换、Cue 编辑及 CodeMirror 校验草稿；双语静态 SEO 如实说明资源限制、WebVTT 兼容性与元数据损失。Subtitle Tools 专属 JS/CSS 动态交付，与 Text Cleaner、Text Diff 共享 CodeMirror 和完整 MIT 通知。该阶段全站共 29 款（16 Published / 13 Draft），每地区 32 个工具详情页。真实下载、CI 与 L3 证据见 [通用工具说明](../docs/general-toolbox-v0.8.md#subtitle-tools--v08-b9-d2-seo-与-beta-资格2026-11-22)。

JSON Formatter (`json-formatter`) 依据 V0.8-B10-D2 维护者授权取得 CN/Global Published 源码资格。双语静态 SEO 如实说明严格格式化、压缩、行列诊断、只读树与资源上限。数字字面量、转义、字段顺序与重复键保持保真。JSON 语言扩展、专属 Worker、样式及独立 MIT 通知按需交付，并复用共享 CodeMirror 与完整 MIT 通知。全站共 29 款（17 Published / 12 Draft），每地区 34 个工具详情页。浏览器下载、构建隔离、CI 与 L3 证据见 [通用工具说明](../docs/general-toolbox-v0.8.md#json-formatter--v08-b10-d2-seo-与-beta-资格)。

URL & Base64（`url-base64`）依据 V0.8-B11-D2 维护者授权取得 CN/Global Published 源码资格。双语静态 SEO 和英文默认示例对应冻结的 URL/Base64 工作区。专属 Worker 和局部样式按需交付，复用共享 CodeMirror 与完整 MIT 通知。全站 29 款（18 Published / 11 Draft），每地区 36 个工具详情页。TXT、构建、CI 和 L3 证据见 [通用工具说明](../docs/general-toolbox-v0.8.md#url--base64--v08-b11-d2-seo-与-beta-资格)。

工具详情页的 `ToolIntro` 静态复用既有像素图标，`ToolGuide` 直接复用目录 `ToolCards`；相关推荐仍由 `getRelatedTools()` 按同组、当前地区、资格和原顺序筛选，最多三项。目录 Fixture 不参与真实推荐，不增加业务 Island 或客户端数据请求。

## 唯一可用性来源

- [registry.ts](../src/tools/registry.ts) 的工具定义、`status` 和 `regions` 决定可用性：DEV 为当前地区 Draft + Published，生产为当前地区 Published。
- [validate-registry.ts](../src/tools/validate-registry.ts) 检查 ID/Slug、分类关系、地区、双语内容与可用 Loader。没有有效实现和静态说明不能伪造 Published 工具。
- [Astro/Vite 配置](../astro.config.mjs) 读取纯 Registry，由 [build-availability.ts](../src/tools/build-availability.ts) 为每个合法 ID 生成 `import.meta.env.T4F_TOOL_<ID 大写、连字符转下划线>_AVAILABLE`。值仅为 `published && regions.includes(region)` 的静态布尔投影；非法 ID、重复常量或非法发布配置会失败，不是独立发布设置。
- [loaders.ts](../src/tools/loaders.ts) 在每个字面量动态 import 前直接使用对应常量（DEV 保留开发入口），让 Vite 在依赖发现前消除不可用分支；不得改成运行时 flags 索引、动态路径或全量 glob 扫描。配置读取 Loader AST 检查每个显式分支对应自身 ID，防止复制错资格常量；不生成或改写 Loader。当前地区 Published 缺 Loader、双语短文案或静态内容必须失败；未登记的 Loader 也必须失败。不得增加发布 Store、开关、staging 或第二套路径。
- 正式工具自然进入当前地区路由、完整目录、适用的精选/手工角色/相关推荐与公开发现文件；精选排序或身份配置不能绕过发布门，也不强制所有工具出现在每个精选槽。

Timestamp Converter（`timestamp-converter`）依据 V0.8-B12-D2 维护者授权获得 CN/Global Published 源码资格。两地区正式构建共用 Registry 和双语 Astro 内容，该阶段每地区有 38 个工具详情页，全站 29 款（19 Published / 10 Draft）。共享日期与时间选择器随该工具按需加载，构建守卫验证 JS/CSS 归属和 Base UI、Phosphor 的完整 MIT 许可。实际输出验收使用各格式的真实剪贴板值。[功能、验收和 CI](../docs/general-toolbox-v0.8.md#timestamp-converter--v08-b12-d2-seo-与-beta-资格)

Color & Contrast（`color-contrast`）依据 V0.8-B14-D2 维护者授权获得 CN/Global Published 源码资格。该阶段全站 29 款（20 Published / 9 Draft），每地区有 40 个双语工具详情页。正式构建验证工作区 JS/CSS、共享选色样式归属及 react-colorful MIT 通知。实际输出验收以真实剪贴板读取的 HEX、RGB 和 HSL 为准。[功能与验收](../docs/general-toolbox-v0.8.md#color--contrast--b14-d2-seo-与-beta-资格)

## 构建与部署隔离

语言资格由 [Region Registry](../src/config/region.ts) 管理。已发布语言必须属于目标与已审阅集合，默认语言必须正式，资格与工具 Registry 独立。现阶段每区有两种正式语言、56 个工具详情页及 10 个站点页面。七个 Global 候选语种排除于正式路由、菜单、专属字体与发现投影。正式语言需要实质本地化的页面、目录及法务内容，少量界面回退须在审阅中记录。逐语言登记所需人工和法务审阅及维护者批准。自动覆盖与构建报告作为审阅证据。

Global 的 `SITE_LOCALE_PREVIEW=all` 使用同一套静态路由和菜单，在 `.local/i18n-preview/all` 联合生成正式语言与候选语言。新增候选页面保持 `noindex, nofollow`，正式发现文件只读取正式资格。`node scripts/verify-locale-preview.mjs all` 复核真实页面、投影、发现与字体资源。 [I18N-E 审阅及资格矩阵](../docs/evidence/i18n-e/README.md)

站点使用 [PageKey/PageVariant 图](../src/site/page-variants.ts) 计算自指 canonical 及 HTML/Sitemap 中同一组 hreflang。当前 CN 本地集群使用 `zh-CN`、`en-CN`，Global 本地集群使用 `zh-Hans`、`en`，并将有对应英文版本的页面作为 `x-default`。跨域关系依据 [activeSnapshot](../src/config/alternate-publication.ts) 激活，两域使用同一经核验的发布快照。正式构建不依赖公网响应。用户切站时的目录回退与搜索替代图分别计算。

`pnpm i18n:check` 在 CI 检查语言资格、英文基准、译文参数/复数、已正式页面的静态内容与生产文案投影。正式构建继续核对真实 HTML 和发现文件、同文档脚本策略、工具按需资源和共享模块归属。工具页面通过 Astro 岛属性接收当前语言的工具和必要共享消息。翻译源词典保留在构建侧，客户端与 Worker 产物守卫检查 Rollup 模块图。

Audio Trimmer（`audio-trimmer`）依据 V0.8-B15-D2 授权取得 CN/Global Published 源码资格。全站 29 款（21 Published / 8 Draft），每地区 42 个双语工具详情页。音频专属样式、媒体 Worker、编码 Worker、许可与对应重建资料仅随工具按需交付。[实际下载和许可验收](../docs/evidence/b15-audio/README.md#b15-d2-production-builds)

Markdown Editor（`markdown-editor`）依据 V0.8-B16-D2 授权取得 CN/Global Published 源码资格。全站 29 款（22 Published / 7 Draft），每地区 44 个双语工具详情页。工作区、渲染器、KaTeX 样式和字体按需交付，完整 NOTICE 由编辑器的许可证链接提供。预览默认加载合规的远程 Markdown 图片，可通过工具栏关闭。HTML 交付始终使用图片占位。[正式产物、实际剪贴板和下载验收](../docs/evidence/b16-markdown/design-qa.md#b16-d2-正式产物验收)

Video Frame Extractor（`video-frame-extractor`）依据 V0.8-B17-D2 授权取得 CN/Global Published 源码资格。全站 29 款（23 Published / 6 Draft），每地区 46 个双语工具详情页。视频工作区、专属样式、同源 Worker 和完整 NOTICE 按需交付。视频与音频使用同一版本的 Mediabunny，视频加载链排除音频编码器及 WaveSurfer。[正式产物与真实输出验收](../docs/evidence/b17-video/README.md#b17-d2-正式产物验收)

CSV / JSON Converter（`csv-json-converter`）依据 V0.8-B18-D2 授权取得 CN/Global Published 源码资格。全站 29 款（24 Published / 5 Draft），每地区 48 个双语工具详情页。转换工作区、专属样式、同源 Worker 和完整 Papa Parse MIT 通知按需交付。CodeMirror JSON 语言与 JSON Formatter 共享。[正式产物、剪贴板及实际下载验收](../docs/evidence/b18-csv-json/README.md#b18-d2-正式产物验收)

Code Image Generator（`code-image-generator`）完成 B19-D2 双语 SEO 和输出复核，依据维护者明确授权取得 CN/Global Published 源码资格，每地区正式构建有 50 个双语工具详情页。共享选择器及样式在打开时按需加载 WebP 缩略图，确认后请求单张同源 AVIF。正式构建按当前地区的实际 Published 消费链验证归属。[B19-D2 发布复核](../docs/evidence/b19-code-image/README.md#b19-d2-发布复核)

SVG Converter（`svg-converter`）依据 V0.8-B20-D2 授权取得 CN/Global Published 源码资格。全站 29 款（26 Published / 3 Draft），每地区 52 个双语工具详情页。XML 工作区、专属样式和完整 NOTICE 随工具加载。普通矢量化由按需 Worker 加载 ImageTracerJS，像素艺术使用独立的同色区域合并。静态 SVG 安全策略和 Image Watermark 的独立限制继续适用。[正式产物与实际输出验收](../docs/evidence/b20-svg-converter/README.md#b20-d2-正式产物验收)

Regex Tester（`regex-tester`）依据 V0.8-B21-D2 授权取得 CN/Global Published 源码资格。全站 29 款（27 Published / 2 Draft），每地区 54 个双语工具详情页。regexpp、正则 Worker、解释、结构图、示例、样式及 NOTICE 由工具按需交付。共享 CodeMirror 由实际编辑器消费方加载，Papa Parse 仅由 CSV / JSON 转换 Worker 和正则提取 Worker 消费。B21-D2 时 UUID Generator 与 QR Code Generator 仍为 Draft。[正式产物及交付验收](../docs/evidence/b21-regex-tester/README.md#b21-d2-正式产物验收)

如托管启用 CSP，请允许文档和媒体 Worker 通过 `worker-src 'self'` 创建同源 Worker，并在媒体 Worker 及两个编码 Worker 的响应策略中使用 `script-src 'self' 'wasm-unsafe-eval'`。媒体 Worker 用 WASM SIMD 编译探测能力，在禁用时保留 WAV 及可用的原生编码。页面脚本可使用自身行内脚本的哈希。以上策略已在两地区本地正式产物验证，实际托管响应头仍需在部署阶段单独复核。

- CN/Global 独立域名、缓存与 `dist/cn` / `dist/global`；同地区包含中英文，不把英文页面自动投向另一地区。
- Draft、Lab、目录 Fixture、实验代码及其专用资源不得泄漏到正式页面、发现文件或资源图。不可用工具的 Worker/WASM 也应排除；当前已登记 Published 图片工具所需资源则正常生成并按需请求。
- 私有依赖应通过可分析的源码导入链进入构建图，不放入会无条件复制的 `public/`。被合法 Published 工具实际使用的共享模块可以保留；不能只凭库名出现判定 Draft 泄漏。既有正式品牌、字体和授权文件不受此规则要求迁移。
- robots/Sitemap/llms 从实际公开页面生成，不用 robots 代替 Draft 隔离；不得用假页面、假链接填充空态。
- 构建产物不是上线证据，localhost HTTP 缓存不等于 CDN/公网 HTTPS 已验证。备案、DNS、CDN 和搜索平台操作均需独立授权。
- 未经维护者授权不修改发布分支、线上环境或部署服务，不自动合并、部署、创建 Release/Tag。

UUID Generator（`uuid-generator`）依据 V0.8-B22-D2 授权取得 CN/Global Published 源码资格。该阶段全站共 29 款工具（28 Published / 1 Draft），每地区 56 个双语工具详情页。Quick v4 使用 Web Crypto，时间型 v7、高级生成和验证解析分别按需加载。Papa Parse 还由 UUID Advanced 用于 CSV 交付，正式构建校验它的消费范围及完整 uuid MIT NOTICE。B22-D2 时 QR Code Generator 是唯一 Draft。[正式产物及交付验收](../docs/evidence/b22-uuid-generator/README.md#b22-d2-正式产物验收)

QR Code Generator（`qr-code-generator`）在 B13-D2 完成双语静态 SEO 与发布候选产物复核。Standard 的当前默认作品经两套解码器读回原文与 UTF-8 字节。SP1 默认作品的 512 px PNG、SVG、JPEG 及 1024/2400 px PNG 均未完整读回，发布资格保持 Draft，待维护者确认。两地区正式构建各保留 56 个双语工具详情页，QR 路由及私有资源按 Draft 策略隔离，Image Fusion DEV Lab 和夹具沿用独立隔离规则。[样本及 L2 复核](../docs/evidence/b13-d2-publication/README.md)

执行约束见 [playbook](../.agents/playbook.md)；资格审计保留 [L1/L2/L3 政策](../AGENTS.md#mvp-beta-release-policy-2026-10-10)，其中 L2 七项和维护者最终决定不能被状态字段替代。

权威验证：[静态资格/Loader 契约测试](../tests/build-availability.test.ts)、[Registry 测试](../tests/taxonomy.test.ts)、[地区/发现测试](../tests/discovery.test.mjs)、[夹具隔离测试](../tests/catalog-fixture.test.ts)、[实际静态产物守卫](../scripts/verify-build.mjs)。架构理由见 [ADR-0001](../docs/decisions/0001-static-regions-publication.md)。

多工具机制变更时，按需执行 `node scripts/verify-tool-fixture.mjs cn` / `global`：在仓库外 `../.validation/multi-tool-*` 复制源码，让配置与编译共用测试 Registry，验证地区组合、Draft/Published 转换、缺 Loader/内容失败、共享模块与真实 JS/CSS/Worker/WASM 链。普通工具文案、UI 或参数修改不要求重复这些构建；不新增 CI 矩阵，也不将夹具注册到真实产品。

## 构建图归属

- 固定 ToolRuntime 通过显式动态 Loader 到达工具入口，其静态依赖闭包不得包含工具实现。普通静态页面的增强脚本（含动态依赖）不得到达工具 Runtime 或实现；工具页仍只有一个 `client:load` 根。
- [专项夹具](../scripts/verify-tool-fixture.mjs) 使用 [测试专用探针](../tests/fixtures/build-graph.mjs) 记录 Vite 的输出模块、Chunk 导入及 CSS/资源信息；逐项核对工具 ID → 实际 Loader → 动态入口，不能仅靠资源总数判断 Loader 是否正确绑定。合法共享模块可以复用。
- Client 与 Worker 分别采集输出图；Worker URL 和 Worker 内的 WASM 引用必须与实际发出的文件对应。图与归属证据仅写在隔离验证目录，不进入真实配置或生产产物。它不替代浏览器执行、任意运行时拼接 URL 的追踪或移动端兼容验证。
- 专项反例先确认构建及原有静态守卫成功，再明确验证目标归属失败：提前静态引入 Published 实现、共享入口引入 Draft 依赖、互换两个 Published Loader（两套资源仍齐全）。保留升降级与地区私有资源排除检查，不关闭既有约束。
