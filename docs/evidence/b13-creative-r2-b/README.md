# B13-2D-R2-B 标准二维 QR 验收

本页记录提交 `cb0bab8df673` 的阶段结果。复跑请使用对应提交。现行契约与验收见 [R2-C2](../b13-creative-r2-c2/README.md)。

基线 `964804f30944`。QR Code Generator 继续提供 DEV 预览。工具总数 29，其中 28 Published、1 Draft。现阶段可选样式为 Standard。

## 实现

| 目录 | 职责 |
| --- | --- |
| `matrix/` | `qrcode@1.5.4` 编码，行优先 `Uint8Array`，独立功能分类，邻域、连续段、密块与占用表。 |
| `recipe/` | 当时的 Creative QR Recipe V1 与严格字段校验。当前契约见 R2-C2。 |
| `engines/`、`styles/`、`finders/` | Module Geometry 标准方格、Standard 默认配方、独立 7 × 7 标准 Finder。三项均为有 revision、参数检验与实际生成能力的基础项。 |
| `rendering/` | 实色标准 Artwork，行段合并及覆盖校验。同一 Artwork 契约驱动预览、样例缩略图、SVG 与目标尺寸位图。 |
| `verification/`、`delivery/` | 实际 Blob 结构检查、重新栅格化或解码、私有 jsQR Worker、过期保护及时间戳下载。 |
| `QrFoundation.tsx` | 最小双语 DEV 工作区，包含原文、容错、尺寸、质量、预览及手动文件验码。 |

40 个版本逐格核对 `reservedBit`。样本合计覆盖四档 ECC、八种固定 Mask，另测自动选版及自动 Mask。分类检查包括每版 45 个分隔格、30 个格式信息格、一个固定暗格、V7–V40 的 36 个版本信息格、Alignment 对 Timing 的覆盖与 V32 步长。篡改保留位会拒绝生成。载荷保留原始空白、CR、LF、CRLF 和完整 UTF-8。空或纯空白、孤立代理项、超过 2,000 UTF-16 单元及实际编码容量不足分别检查。

标准输出为 128–2048 px，至少 2 px/模块，矩阵外静区至少四格。图元最多 31,329，SVG 最多 2 MiB。尺寸不能整除时先保证整数模块边长，再分配剩余像素。PNG 和 JPEG 从实际编码 Blob 解码后使用 jsQR 1.4.0。SVG 对实际 XML 做闭合结构检查并在指定尺寸光栅化。验证成功才允许交付当前 Artwork 的文件。尺寸、格式、JPEG 质量和作品更改都会撤销旧文件资格。

## Chromium 与离线文件复检

Chromium 156.0.8078.4 分别以 CN 中文 Dark 1280 × 1000 和 Global 英文 Light 390 × 844 模拟触屏运行 DEV 工作区。两种视口均下载 513 × 513 的 PNG、SVG、JPEG，复核了主题、页面宽度、带 CR/LF/CRLF、中文、Emoji、百分号编码及首尾空格的粘贴载荷、格式或质量变更导致旧结果失效，以及连续下载文件名。CN 另外模拟扫描 Worker 加载失败，确认关闭交付并可恢复。定向测试覆盖 Worker 终止和迟到结果隔离。[CN 桌面截图](cn-dark.png) · [Global 窄屏截图](global-light.png)

另在浏览器直接运行同一生成与验证模块，用四档 ECC 和八个 Mask 生成下列文件。每行均包括 PNG、SVG、JPEG。浏览器界面 JPEG 质量采用 90%，固定版本矩阵采用 92%。

| Version | ECC | Mask | 边长 px |
| --- | --- | --- | --- |
| 1 | L | 0 | 129 |
| 2 | M | 1 | 129 |
| 6 | Q | 2 | 129 |
| 7 | H | 3 | 129 |
| 14 | L | 4 | 162 |
| 32 | Q | 6 | 307 |
| 40 | H | 7 | 371 |
| 7 | M | 5 | 2048 |

30 份标准作品先通过浏览器 jsQR 的文本和字节比较。Pillow 13.0.0 独立确认最终位图格式和尺寸，独立 XML 解析检查 SVG，ZXing-C++ 3.1.1 复检得到 30/30，文本及字节均匹配，包括 V14 的恰好 2 px/模块及 V40 的非整除 371 px 输出。SVG 复检输入为实际 Blob 按标注目标尺寸生成的 PNG。逐文件大小、原文、期望字节、解码字节及下载名见 [结果清单](results.json)。

Image Fusion Lab 保留独立界面、Worker 与样图。Chromium 复跑 Blend、Colored Halftone 和 Hybrid，同一默认样本三种算法在原尺寸、半尺寸、四分之一尺寸、两档模糊、JPEG 70% 六个条件下共通过 18 次 Lab 内部扫描。实际下载的 Lab PNG 经 Pillow 和离线 ZXing-C++ 复核匹配。该实验样本不代表未来创意样式的资格。

复跑时启动 `pnpm dev`，提供能解析 `@playwright/test` 的 QA 项目 `package.json` 路径作为 `PLAYWRIGHT_REQUIRE`，运行 [浏览器探针](browser.cjs)。随后用装有上述 Pillow 和 ZXing-C++ 版本的 Python 运行 [独立解码](decode.py)。生成图片、原始日志和截图输出到仓库的 `.local/qr-r2-b/browser/`。

## 回归与正式构建

- `pnpm check` 为 0 错误、0 警告、0 提示。QR、Lab、图片检查与交付、工具核心及发布契约共 12 个定向文件、154 项测试通过。
- CN 和 Global 两个构建及产物守卫通过，各 56 个正式工具详情页。正式输出无 QR Draft 工作区、专属扫描 Worker、样式、NOTICE、Lab、实验样图或旧 3D 资源。共享 Creative Asset Library 的 23 张高清 AVIF、23 张 WebP 缩略图分别通过字节一致性与独立资源检查。
- 退出 QR 独占的 Diorama、地貌和 Aeolian、Contour、Strata 生产路径。移除 Three.js、React Three Fiber 与 `@types/three`，保留 Wavefield 的 `@webgpu/types`。qrcode 和 jsQR 的完整许可随相应实现保留。

当前证据覆盖两种模拟视口、指定样本和两种解码器。实体扫码、印刷、Firefox、Safari、完整样式迁移和 R2-E 最终质量门槛未覆盖。
