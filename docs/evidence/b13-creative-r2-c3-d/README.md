# B13-2D-R2-C3/D 创意工作区验收

本轮接通 2D Studio、AI 占位、Standard 与十款创意风格、A2 七种线型、十三款创意定位图案及 Standard Finder。Module、Line、Composition、Halftone 共用当前 Schema 3、分类矩阵、Paint、Artwork 和文件交付。QR Code Generator 仍为 Draft。[架构契约](../../research/qr-creative-r2/architecture-contract.md) · [质量待办](../../research/qr-creative-r2/quality-backlog.md)

## 实际作品

![Standard 和十款创意风格联系表](styles.png)

![A2 七种线型](a2-lines.png)

![SP1 构成细节、C2 山景和实际图源](sp1-c2-details.png)

- A2 延续参考原型的行列和斜向遍历、交错段占用、圆头笔画及补点。Cross 保留两次斜向叠加与原型第二段的端点偏移，绘制通过暗 Data 联合区域裁剪。SP1 保留 3×3、2×2 密块优先顺序、蓝色 X、红纵条、黄横条和剩余色块，默认采用蓝色 DSJ Finder。
- C2 保留中心 QR 明暗、外围 3×3 图像点、原型山景、色调与种子规则。默认 Pixel Finder 和 ECC H，源图解码与构图分开，修改亮度、对比度及种子复用已解码内容。Timing 和 Alignment 独立实验开关置于图像参数内。
- Chromium 156.0.8078.4 生成 26 个实际文件，jsQR 1.4.0 通过 18 个，ZXing-C++ 3.1.1 通过 23 个，双通过 18 个。A2 七种线型的 513 px PNG 全部双通过。SP1 三种文件双失败。A1C PNG 和 C2 四个代表文件仅 ZXing-C++ 通过，C2 山景的 257 px JPEG 双通过。逐文件记录尺寸、实际格式、版本、Mask、ECC、图元数、SVG 字节、耗时和读回载荷。[逐文件证据](engine-results.json)
- C2 三份 513 px 栅格各检查 121,040 个静区像素、21,463 个受保护功能像素和 274 个浅 Data 中心。外围带图像点的浅格分别为 125（山景）、274（共享 AVIF）、206（本地 WebP）。默认山景包含 1,617 个图元，SVG 为 40,500 字节。工作尺寸与 JPEG 压缩可能改变验码结果。

## Chromium 工作区与交付

![CN 中文 Dark 桌面工作区](cn-studio-dark.png)

[Global 英文 Light 手机视口](global-studio-light.png) · [C2 本地图像工作区](cn-c2-local.png)

- Chromium 156.0.8078.4 实测 CN 中文 Dark 1280 × 1000 与 Global 英文 Light 390 × 844。两地均操作 11 款风格、7 种线型、14 种定位、显式编码设置、放大预览、AI 占位及文件资格过期。识别本地 QR 图片后原样保留首尾空格、汉字、Emoji 与 CRLF。快速改写原文取消待处理识别，结果未覆盖新输入。
- CN 工作区实际下载 513 px SVG、PNG，Global 工作区下载 513 px JPEG，质量 73%。jsQR 和 ZXing-C++ 均从实际文件读回 UTF-8 十六进制 2020e99baaf09fa68a0d0a412020。独立复查 PNG/JPEG 编码、SVG 尺寸和 viewBox，以及毫秒时间戳文件名。Image Fusion DEV Lab 三种方法的 18 次验码通过，592 px 实际 PNG 由 ZXing-C++ 复读。[交互及文件记录](studio-results.json)
- C2 在 CN 实际选择暮色光斑，确认前未请求高清 AVIF，确认后仅请求一次。调节亮度、Contain 及本地 PNG 缩放均生成不同画面；加载期间禁止验码旧作品，不支持格式拒绝导入。六张 512 px 预览的 ZXing-C++ 均读回原文，jsQR 的结果随图像及参数变化。本地 PNG 样本文件验码失败时禁用下载。[C2 图源联系表](c2-image-sources.png) · [逐项记录](c2-source-results.json)

## 边界

- 本地图片沿用共享图片检查，接受静态 PNG、JPEG、WebP、AVIF，限 20 MiB、16 MP、最长边 8192 px。独立二维码识别将扫码预览最长边限制为 1600 px，接受能无损恢复为当前文本契约的载荷。C2 上传文件仅在运行时持有。
- 输出维持 128–2048 px、最少 2 px/模块、至少四格不透明静区。C2 的 SVG 上限为 8 MiB，其他 SVG 仍为 2 MiB。端到端输出资格由当前文件的实际验码决定。
- 跨浏览器、实体手机及印刷，以及各风格更广的光学参数矩阵进入 R2-E。[复现参数及问题](../../research/qr-creative-r2/quality-backlog.md)

## 工程验证

pnpm check 检查 654 个文件，零错误、警告和提示。18 个 QR、Lab、共享素材、交付及发布契约测试文件共 244 项通过。CN 和 Global 正式构建及资源守卫通过，每地区 56 个正式工具详情页，QR 与 Image Fusion DEV Lab 仍隔离。Registry 保持 29 款、28 Published、1 Draft。
