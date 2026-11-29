# B13-2D-R2-E0 工作台恢复验收

## 工作台

两张桌面图均为 1280 × 1000 的 Chromium 中文深色视口。历史图从提交 c56237785a81 的独立工作树运行并切至 2D。恢复图使用同源 SCSS 和 Motion 控件，画布 1230 × 600，居中作品边长 414 px。

| 查看 | 图像 |
| --- | --- |
| c56237785a81 原工作台 | [历史实拍](historical-workbench.png) |
| 恢复后的工作台 | [2D 工作台](restored-workbench.png) |
| 工作台和能力展示区 | [完整页面](workbench-and-controls.png) |
| 全部风格及 Finder | [风格目录](all-styles.png) · [Finder 目录](all-finders.png) |
| A2、SP1、C2 | [线型参数](a2-parameters.png) · [构成参数](sp1-parameters.png) · [半调参数](c2-parameters.png) |
| 功能图案与窗口操作 | [原型绘制与标准黑白](functional-patterns.png) · [全屏与尺寸预设](fullscreen-size-presets.png) |

## 功能对照

| 原型或历史能力 | 当前实现 | UI 入口 | 是否完整 |
| --- | --- | --- | --- |
| 历史 Tool4Furry 画布、输入与生成、模式动画、拖动轮播、视图工具栏、ECC、尺寸及全屏 | 恢复历史控件和 SCSS。2D 使用现行 Artwork，AI 为占位 | 上方工作台 | 已接通 |
| 留白 QR 十款风格与整款重置 | Style Registry 另提供严格 Standard。重置恢复当前风格、图案、材料、图源及内容派生 Seed，保留显式编码选择、静区和输出参数 | 底部轮播及全部风格 | 已接通 |
| A1、A1C、A1P、R1、C1、H1、G1 几何 | 方形、圆形、柔方、正交连接、六边形、固定尺寸、随机尺寸区间、颜色和不透明度。C1 保留居中外框、正交邻居及二次曲线 | 内容图形与颜色 | 已接通 |
| A2 线条 | 横、纵、交错、放射、两种斜向和 Cross。线宽、颜色、不透明度、确定性种子直接参与绘制 | A2 参数及 Seed | 已接通 |
| G1 渐变 | 纯色、线性和径向材料。起止颜色，逐图元及整码坐标，方向、中心、半径和不透明度 | G1 材料 | 已接通 |
| SP1 构成 | 3×3 与 2×2 密块、蓝色 X、红纵条、黄横条和余下色块。两项笔画独立，定位风格蓝及原型墨色可选 | SP1 参数及 Finder | 已接通 |
| 十三种创意 Finder 和全部独立参数 | 另含 Standard。全部 48 项原型参数按当前图案展开。单独重置几何保留当前定位色。Planet 底环在 7×7 内裁剪，Bullseye 按原规则停止无法容纳的内环 | Finder 目录与参数 | 已接通 |
| 时序、校正及其他非 Finder 功能区域 | 十款创意风格通过原型各自 Body 表现绘制。Timing 与 Alignment 独立切换标准黑白。保留矩阵、定位分隔带和静区 | 时序与校正图案 | 已接通 |
| C2 山景、局部文件、亮度、对比度和功能图案融合 | 默认山景及两种功能区融合，保留 3×3 采样。加入既有共享素材、Cover/Contain、缩放、位置、资源状态及手动 Seed | 图像与半调、时序与校正及 Seed | 已接通 |
| 二维码图片识别及原文导入 | 本地 jsQR 识别，保持可无损读回的原文与 UTF-8，旧结果随编辑和取消失效 | 识别图片 | 已接通 |
| 输出及当前作品状态 | 128–2400 px，涵盖原型的 2400 px 输出。PNG、SVG、JPEG 点击即生成和复检，可调 JPEG 质量。当前验证通过才自动保存 | 图标工具栏与导出参数 | 已接通 |

工作台和下方平铺区共享内容、样式、Finder、背景、种子、ECC、Version、Mask、Quiet Zone、尺寸、JPEG 质量及验证状态。选择器仍可打开共享素材库。图片入口采用已验证的静态 PNG、JPEG、WebP、AVIF。其余已知视觉和扫码风险集中在原质量清单。[质量清单](../../research/qr-creative-r2/quality-backlog.md)

## 实际验证

- V7、Mask 0、512 px 工作图逐像素核对。在 A1C 和 C2 的艺术化、标准黑白两种模式下，每张图的 98,119 个静区像素与 3,645 个定位分隔像素保持浅色。标准 Timing 的 3,888 个像素和 Alignment 的 12,150 个像素符合原矩阵。C2 默认融合样本未通过 jsQR，切到两项标准黑白后通过。A1C 对照两种模式均未通过。作品继续保留，下载资格由实际文件验码决定。

- Chromium 156.0.8078.4 验证 CN Dark 1280 × 1000 和 Global Light 390 × 844。实测轮播点击、键盘与拖动，AI 返回后保留作品，全屏及尺寸预设，平铺的 11 款风格、14 种 Finder 和 7 种 A2 线型。手机模拟视口无整页横向溢出。[Global 手机工作台](global-workbench-mobile.png)
- 实际下载 2400 px PNG、513 px SVG、513 px JPEG。Pillow 13.0.0 复核文件尺寸与编码，ZXing-C++ 3.1.1 对三种产物读回包含首尾空格、汉字、Emoji 与 CRLF 的完整文本及相同 UTF-8 字节。延迟验证 Worker 后取消或修改尺寸，未触发过期文件下载。[浏览器与文件记录](browser-results.json)

- pnpm check 无错误；19 个 QR、共享素材、Image Fusion Lab、交付和发布契约测试文件共 258 项通过。CN 与 Global 构建和资源守卫通过，每地区各 56 个正式工具详情页。Registry 保持 29 款工具、28 Published、1 Draft。
