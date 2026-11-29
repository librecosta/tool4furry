# B13-2D-R2-C2 定位图案与架构清理

## 作品

- [Finder 联系表](finders.png) 与 [7×7 局部细节](finder-details.png) 使用 A1 基础方阵、`https://example.com`、ECC M、513 px PNG。包含 Standard 和十三款可调图案。Standard 与方印默认轮廓相同，方印可调整外环及内核。
- [完整预设](presets.png) 包含 Standard、A1/方印、A1C/圆环、A1P/行星、R1/柔角、C1/柔角、H1/切角及 G1/柔角。[原型对照](reference-comparison.png) 展示留白 QR 现有构建实际下载的 2400 px PNG，以及 Tool4Furry 的 513 px 输出。前者用 uqr 与原型分段/Mask 和布局，后者用 qrcode 与独立分类。A1 系列的点径规则、R1 圆角与 G1 着色沿用 C1，C1/H1 的跨格形状裁剪到暗 Data 区域。定位图案采用原型外环、内核、底环、轮廓与卫星规则，并应用独立几何保护。
- [CN 中文 Dark](cn-dark.png) 与 [Global 英文 Light](global-light.png) 为 Chromium 实际工作区。分别使用 1280×1000 桌面与 390×844 模拟触屏，记录 Finder 选择、颜色、参数重置、预设切换保留已选择的 ECC、失败保留、真实下载及修改后文件失效。

## 本轮清理

| 范围 | 处理 |
| --- | --- |
| Recipe 与 UI | 删除 `recipe/legacy.ts`、无运行时消费者的 `recipe/share.ts` 和 `recipe/wire.ts`。删除旧分享输入、恢复动作、状态、样式、双语提示及相关恢复测试。用当前严格校验拒绝旧 Schema、旧 Engine revision 和未知参数。 |
| 引擎与 Finder | 收敛 `StandardBody` 与 `CreativeBody` 为统一 `ModuleBody`，移除按历史 revision 选择运行分支的逻辑及未消费的图像场类型。删除独立的 `finders/standard.ts`，Standard 在同一 Finder Registry 管理，保留逐格校验和整格行段。 |
| 构建 | 清理旧场景模块、诊断字符串、文件名守卫。保留二维码工具私有源码图守卫及静态产物路由、Worker、许可证、样式与 Lab 检查。全仓检查未发现退休 3D/地貌/艺术运行入口和历史 Recipe 入口。`pnpm why` 查无 Three.js、R3F、`@types/three`。Wavefield 仍使用 `@webgpu/types`。qrcode 和 jsQR 许可证继续随工具保留。 |
| 文档与研究 | 移除通用工具说明内已失效的 A0、A1、B0 运行路径及旧工作区说明，更新实施路线、现行架构和扫码合同。保留 R2 基线证据、R2-A 对照与 Image Fusion Lab 记录，按各自基线解释。 |

## 当前参数与几何保护

现行 `CreativeQrRecipe` 使用 schema 2，Module Geometry 使用 revision 3，`grid` 和 `shape` 是当前明确的绘制策略。Finder revision 为 1，参数类型按 ID 区分，拒绝未知字段、非有限数值和非整数环数。控制名称、实际默认值、范围和步进见 [results.json](results.json) 的 `parameters`，源码以 `finders/catalog.ts` 为准。选择图案应用注册默认值，重置同时恢复定位颜色。定位颜色只作用于 Finder。

- Planet 将实际卫星半径限制到 `3.45 − orbitRadius`，默认半径 0.48 经约束后的实际绘制半径为 0.45 格，与原型一致。底环笔宽取 1 与 `2 × (3.5 − orbitRadius)` 的较小值，高半径端保持描边在 7×7 内。Orbit 卫星净边使用 `3.4 − orbitRadius`。
- Bullseye 在高环数和较粗笔宽组合下缩短环间距，最内环保留正半径。柔断独立限制矩形圆角到相应宽高的一半。括号由闭合 L 形填充轮廓表达原型的直角笔画与方形端帽。
- 标准行段对矩阵逐格校验。创意 Finder 检查填充和描边的实际外接边界，并用矩阵三个原点上的整数 SVG 子视区裁剪真实栅格结果。早期探针观测到柔角的抗锯齿影响左侧一个像素，加入子视区后逐像素确认 Finder 外 RGBA 一致。62 份作品检查了 5,353,675 个静区像素、1,493,462 个功能模块像素及 445,467 个 Finder 邻近数据像素。检查包括 Separator、Timing、Format、Alignment、Version 与 Fixed Dark。验证器限定 SVG 节点、属性、数值、笔宽、两段虚线、颜色与同文档裁剪引用。

## 实际读回

Chromium 156.0.8078.4 生成实际 SVG、PNG、JPEG。PNG 和 JPEG 从浏览器编码 Blob 重新解码，SVG 先解析原文件再在目标尺寸栅格化。jsQR 1.4.0 与独立 ZXing-C++ 3.1.1 比较原始内容及 UTF-8 字节，Pillow 13.0.0 复检输出尺寸和编码。129 份研究文件中 jsQR 通过 **79**，ZXing-C++ 通过 **91**，双解码器通过 **73**。失败样本保留当前几何，工作区仅在对应真实文件通过 jsQR 后开放下载。

| A1 Finder 默认，513 px 三格式 | jsQR | ZXing-C++ |
| --- | --- | --- |
| Standard、方印、柔角、切角、圆环、断框、行星、印章 | 24/24 | 24/24 |
| 像素、柔断、双线、括号 | 0/12 | 12/12 |
| 靶心 | 0/3 | 0/3 |
| 轨道 | 3/3 | 0/3 |

- 完整预设默认三格式中，Standard 和六款创意风格 21/21 双通过。A1C + 圆环在 0.5 点径与 0.30 不透明度下三份均只通过 ZXing-C++。单独调整到 0.70 和 0.80 的 PNG 双通过，默认值仍取原型值。A1P + 行星在此次默认组合三格式均双通过。
- 代表性组合端点在 384 px 实测。V14 长文本以 640 px、JPEG 质量 70% 测试，V40 另外测试了三个重点定位的 768 px PNG 和 2048 px 最大参数 H1 SVG。行星 V40 默认 PNG 双通过，轨道 V40 默认 PNG 只通过 jsQR。三个 V40 最大参数 SVG 均未识读。Bullseye 本轮各样本均未通过。128 px 样本和预览 512 px 的结果与 513 px 文件存在差异，Pixel 的 512 px 预览可通过 jsQR，513 px 的三份实际文件均失败。
- 两个工作区实际下载了 512 px PNG、SVG、JPEG，三份均独立通过 ZXing-C++。Lab 的 Blend、Colored Halftone、Hybrid 共 18 次实测扫描通过，实际下载 PNG 独立复验通过。留白 QR 七款原型输出均通过 ZXing-C++。
- [逐文件结果与当前参数](results.json) 包含格式、尺寸、密度、ECC、Mask、几何生成时间、图元、SVG 字节和预览验码。浏览器原始文件和失败样本位于 `.local/qr-r2-c2/`。复跑使用 `pnpm dev`，将 `PLAYWRIGHT_REQUIRE` 指向已安装 `@playwright/test` 的 QA 项目 package.json，将 `LIUBAI_ROOT` 指向只读参考项目，然后运行 [浏览器录制](browser.cjs) 和 [独立复检](decode.py)。

## 工程回归

- `pnpm check` 为零错误、警告和提示。191 项定向测试通过，覆盖矩阵、几何、参数、文件交付、Image Fusion Lab、工作区与发布契约。CN/Global 正式构建及隔离守卫通过，每地区各 56 个工具详情页。
- 保留 qrcode 唯一编码器和全部 40 个 Version 分类对照。SVG 保持 2 MiB 上限，作品最多 31,329 图元，单个定位最多 25 个图元，输出 128–2048 px。
- QR 保持 Draft，29 款工具中 28 款 Published。实体手机扫码、印刷、Firefox、Safari 及跨参数普遍识读资格留待后续。Bullseye 和 Orbit 继续作为实验图案，最终资格进入 R2-E。
