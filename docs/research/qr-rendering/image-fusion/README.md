# QR image fusion experiment

`pnpm dev` 启动后，从开发预览菜单打开「二维码图像融合实验」，也可直接访问 [CN 中文](http://127.0.0.1:4321/lab/image-fusion) 或 [Global 英文](http://127.0.0.1:4322/lab/image-fusion)。实验与正式二维码工作区使用同一个编码矩阵，但界面、栅格算法、样图、Worker 和验收证据都由 Lab 独立承载。本页其余验收记录来自 R0；R2-B 后由共用 `encodeText` 与 `CreativeMatrix.kinds` 提供矩阵及功能分类，三种实验算法与独立 Worker 保持原实现。[R2-B 历史回归](https://github.com/librecosta/tool4furry/blob/47bc92b55c58876da6a2f54e3d75c83102467c8f/docs/evidence/b13-creative-r2-b/README.md)

## 输入与算法

两张内置图为附件 `hybrid_qr_experiment.zip` 的原始 `source_chromatic.png` 与 `source_graphic.png`，均为 592 × 592。对照了附件研究文档、Python 源码、十张输出、局部放大、联系表、CSV 与 JSON 报告。Python 的手绘功能区掩码只用于离线原型。Lab 在同一次 QR 编码中取得位矩阵与 `functionalMask`，以整数像素画完整功能格，并在四边留出至少四模块纯白静区。

| 管线 | 实现 |
| --- | --- |
| Blend | 对整格按深浅目标逐像素压缩亮度，保留颜色方向与部分原图纹理。 |
| Colored Halftone | 每格最多 4 × 4 个子单元量化出彩色墨点，中央方形区域施加深浅约束。 |
| Hybrid | 保留彩色底图，可叠加低幅抖动。中央约束用平滑权重衰减到格边。 |

可选的局部自适应亮度用子单元平均亮度移动目标中点，并按局部明暗跨度扩展深浅阈值。亮度采用加权 sRGB 工程近似。源图在 Worker 中按中央正方形取样，透明像素铺白。结果图标出中央 7 × 7 模块的放大位置。

| 参数 | 范围 |
| --- | --- |
| 图像 | 两张内置图或本地 PNG、JPEG、WebP；文件最多 20 MiB，解码图像最多 4,000 万像素。 |
| 内容 | 最多 2,000 个 UTF-16 代码单元，实际容量由内容和纠错等级决定。 |
| 中央约束 | 边长比例 25–100%，影响 Halftone 和 Hybrid。 |
| 约束强度、目标对比度 | 各 0–100%。对比度调节深浅目标间距，强度调节目标混合量。 |
| 抖动 | 不抖动、有序 Bayer、Floyd–Steinberg。Halftone 在不抖动时仍做双色阶量化。 |
| 纠错 | L / M / Q / H。H 与 592 px 仅是本实验的参考起点。 |
| 输出 | 128、256、384、512、592、768、1024、1536、2048 px；至少 2 px／模块。 |

实验逐次运行，可取消。输入编辑后旧结果可供对照，必须重新运行才能下载当前参数对应的文件。PNG 保留原始实验结果，包括失败样本。显式下载的 JSON 会包含输入文本、源文件名及参数。图像、生成和解码均在浏览器本地完成。

## 实测

Windows Chromium 157.0.8103.79 实测 CN 中文深色桌面及 Global 英文浅色桌面、390 px 触控模拟视口。另用 OpenCV 5.1.0 与 ZXing-C++ 3.1.1 离线复解 36 张实际下载的 PNG。计数对应原尺寸、半尺寸、四分之一尺寸、0.7 px 模糊、1.2 px 模糊与 JPEG 70 六种数字条件。浏览器与 OpenCV 使用各自的插值、模糊和 JPEG 实现。jsQR 比较文本和 UTF-8 字节，OpenCV 将返回文本重新编码为 UTF-8，ZXing 比较原始字节。

下表每格依次为 **jsQR / OpenCV / ZXing** 的通过次数，满分各 6。

| 样本 | Blend | Colored Halftone | Hybrid |
| --- | ---: | ---: | ---: |
| 柔和彩色 · 50% | 6 / 6 / 5 | 6 / 0 / 6 | 6 / 4 / 6 |
| 柔和彩色 · 60% | 6 / 6 / 5 | 6 / 5 / 6 | 6 / 6 / 6 |
| 柔和彩色 · 72% | 6 / 6 / 5 | 6 / 6 / 6 | 6 / 6 / 6 |
| 柔和彩色 · 85% | 6 / 6 / 5 | 6 / 6 / 6 | 6 / 6 / 6 |
| 高对比度几何 · 50% | 6 / 6 / 5 | 6 / 0 / 6 | 6 / 0 / 6 |
| 高对比度几何 · 60% | 6 / 6 / 5 | 6 / 3 / 6 | 6 / 2 / 6 |
| 高对比度几何 · 72% | 6 / 6 / 5 | 6 / 6 / 6 | 6 / 6 / 6 |
| 高对比度几何 · 85% | 6 / 6 / 5 | 6 / 6 / 6 | 6 / 6 / 6 |
| 高对比度几何 · 72%，自适应 | 6 / 6 / 6 | 6 / 6 / 6 | 6 / 6 / 6 |
| 高对比度几何 · 2048 px、Q、Bayer、自适应 | 2 / 2 / 6 | 6 / 6 / 6 | 6 / 5 / 6 |
| 高对比度几何 · 0% 约束，失败对照 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| 手机模拟 · 透明横图、Unicode、384 px、M | 6 / 6 / 6 | 6 / 5 / 6 | 6 / 5 / 6 |

50% 半色调重现了原实验的跨解码器分歧。几何图 Hybrid 从 60% 提高到 72% 后，OpenCV 通过次数从 2/6 到 6/6，色差 MAE 同时从 75.93 增至 87.50。2048 px 的 Blend 原尺寸在 jsQR 和 OpenCV 都未读回，ZXing 读回成功。当前样本中，自适应让几何图 592 px Blend 的 ZXing 从 5/6 到 6/6，单一样本不能推断普遍收益。

592 px 基础扫描的单张渲染为 **11–38.8 ms**，三种图像、18 次 jsQR 检测及 PNG 输出的整轮 Worker 计时为 **375.8–722.4 ms**。本次 2048 px 样本单张渲染为 **78.7–97.7 ms**，整轮 **2,453.9 ms**。计时不含页面加载或 Worker 启动。测试照片和参数规模有限，尚未覆盖真实相机、印刷、极端透视、密集二维码样本和真实移动设备。

## 证据与复现

- [算法联系表](contact-sheet.png)含两张 72% 对照和一张 0% 约束失败对照。
- [浏览器参数、耗时、色差与 jsQR 记录](browser-results.json) · [下载后离线复解](offline-decode.json)
- 开启 DEV 后，在仓库根执行 `node docs/research/qr-rendering/image-fusion/browser.cjs`。脚本需要本地 Chrome 和可解析 `@playwright/test` 的 `package.json`，可经 `PLAYWRIGHT_REQUIRE` 指定。新截图、运行结果及 `samples/` 下的下载文件写入 `.local/qr-rendering/image-fusion/`。同行保留的结果文件来自原始实验。
- 在仓库根执行 `python docs/research/qr-rendering/image-fusion/verify.py` 读取同一次浏览器运行的记录和 PNG，在该 `.local/` 目录写入解码数据和联系表。离线 QA 使用 `opencv-python-headless==5.1.0.95`、`zxing-cpp==3.1.1` 与 `numpy==2.2.6`。Python 只用于复核，从浏览器实现与正式构建中排除。

本实验将尺寸、插值、局部对比度和解码器区分为独立变量。结果仅适用于上面的样本与条件。
