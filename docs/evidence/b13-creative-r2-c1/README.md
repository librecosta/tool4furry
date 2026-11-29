# B13-2D-R2-C1 几何候选与 Paint 验收

本页记录提交 `321167f4bcdd` 的阶段结果。复跑请使用对应提交。现行契约与验收见 [R2-C2](../b13-creative-r2-c2/README.md)。

基线 `cb0bab8df673`。QR Code Generator 保持 Draft，工具总数 29，其中 28 Published。七款候选共用 Module Geometry、Paint、Artwork 与实际文件验码。本轮所有作品使用 `standard-square` Finder。

![Standard 及七款候选的 513 px 作品联系表](contact-sheet.png)

[留白 QR 原型与本轮输出对照](reference-comparison.png) · [方形、圆形、种子与渐变对照](details.png) · [C1、H1 越界裁剪细节](geometry-protection.png) · [CN 深色桌面](cn-dark.png) · [Global 浅色窄屏](global-light.png)

## 算法来源与差异

| 候选 | 来源与本轮实施 | 推荐 ECC / 原型 Finder |
| --- | --- | --- |
| A1 基础方阵 | 留白 QR `src/renderers/A1.tsx` 的居中方形/圆形，直径或边长乘 1.01 后上限为 1。 | M / square |
| A1C 轻圆点 | 同 A1，固定直径参数 0.5，不透明度 0.3。 | M / ring |
| A1P 行星点阵 | 同 A1，`src/lib/rand.ts` 的坐标混合与用途 salt 1 产生 0.3–1 的尺寸。本轮以显式 Seeded 取代原型尺寸 0 的约定。 | M / planet |
| R1 柔方 | `src/renderers/Body.tsx` 的居中圆角矩形，边长 0.88、半径为边长的 0.34 倍。尺寸上限 1 保证形状留在格内。 | M / soft |
| C1 流线 | 同文件的正交邻域、约 0.02 重叠、最大 1.04 以及 0.42 上限圆角。只有正交相邻的暗 Data 可取消对应边的圆角或接收外扩。 | M / soft |
| H1 六角 | 同文件的六个角度及半径 `0.6 × size`。保持六边形，尖角可进入邻接暗 Data，落入其它区域的部分被裁剪。 | H / cut |
| G1 渐变 | 同文件的 0.86 圆点和逐图元 `#0B2D97 → #9A3412`，默认角度 45°。径向中心 (0.5, 0.5)、半径 0.72 沿用原型。 | H / soft |

预设参数取自参考项目 `src/data/styles.ts` 与 `src/components/ControlPanel.tsx`。浏览器只读加载其现有 `dist` 并重新下载七张 2400 px PNG。所用 JS SHA-256 为 `4227c3c46dc0e2f799bcc70657625ee6c18b0c0e0c578e1dea048465ebac4201`，离线 ZXing-C++ 七张均读回原文和字节。对照图采用同一 `https://example.com`，Finder 差异来自当前统一标准图案，矩阵差异还包含 qrcode 和原型 uqr 的编码及 Mask 选择。裁剪图在同一新矩阵上对比诊断探针关闭裁剪与正常裁剪的 Body 图层。

## 实现与安全边界

- Recipe 保持 Schema V1。Module Geometry revision 1 保留原 Standard，revision 2 组合形状、Fixed/Seeded、种子映射和预设。Style 切换保留已选 ECC、Version、Mask 与原始载荷。DEV 的推荐 ECC 只在用户未自行选择时生效。参考内容的示例种子来自 FNV-1a，之后可编辑或使用 Web Crypto 换种子。同 Recipe 和矩阵序列化结果一致。
- Paint 独立校验六位颜色、线性角度 0–360°、径向中心各 0–1、半径 0.01–1.5。Primitive 使用形状包围盒，Symbol 锚定编码矩阵边界。Body 不透明度 0.05–1 在主体组应用，功能格与 Finder 使用独立不透明实色。
- 几何先检查每个暗 Data 中心的实际覆盖、图元归属及局部范围，再按需将外扩裁剪到暗 Data 行段并集。功能格、Finder、分隔区和静区独立保护。Chromium 对 16 个样本的完整图和移除功能图层的诊断图逐像素检查，合计核对 583,328 个功能区域像素、1,203,136 个静区像素，以及 7,820 个暗、8,012 个浅 Data 中心。
- 预览、缩略图和文件共用坐标及序列化。标准路径保留整格合并和像素对齐，创意图形保留子模块抗锯齿。SVG 走精确内容与 XML 白名单、结构化坐标、同文档引用和再栅格化。PNG/JPEG 对实际 Blob 重新解码。实际验码失败后继续显示作品和具体调整建议，当前文件保持不可下载。
- 输入及资源边界维持 2,000 UTF-16 单元、128–2048 px、至少四格静区、31,329 个图元与 2 MiB SVG。尺寸输入以模块为单位，方形、圆形和柔方 0.2–1，流线 0.55–1.06，六角 0.65–1.3。2 px/模块仍为几何下限，创意低密度交付取决于实际读回。表中采样结果用于继续研究。

## 实际文件与扫码

Chromium 156.0.8078.4 中以 jsQR 1.4.0 对实际 SVG、PNG、JPEG 验证完整载荷和 UTF-8。Pillow 13.0.0 验证实际位图编码和尺寸，独立 XML 解析核对 SVG，离线 ZXing-C++ 3.1.1 再比较文本和原始字节。SVG 的独立解码输入是从实际文件在指定边长重画出的 PNG。**90 份样本中 jsQR 通过 80，ZXing-C++ 通过 81，双通过 78。**

| 样式 | 样本数 | jsQR 通过 | ZXing-C++ 通过 | V7 长文本 PNG 双通过的最低试验密度 |
| --- | ---: | ---: | ---: | ---: |
| Standard | 9 | 9 | 9 | 2 px/模块 |
| A1 | 11 | 11 | 11 | 2 px/模块 |
| A1C | 14 | 5 | 7 | 6 px/模块 |
| A1P | 11 | 10 | 9 | 3 px/模块 |
| R1 | 9 | 9 | 9 | 2 px/模块 |
| C1 | 10 | 10 | 10 | 2 px/模块 |
| H1 | 11 | 11 | 11 | 2 px/模块 |
| G1 | 15 | 15 | 15 | 2 px/模块 |

- 512 px 预览单独验码，Standard 和六款候选通过，默认 A1C 未检出。下列结果均来自实际文件。
- 每组包括 513 px 的三种格式、513→256 px 的实际缩小 PNG、V7 固定 Mask 3 的 128/159/212/318 px 长文本 PNG，以及 318 px、质量 70% 的真实 JPEG。V7 对应 2/3/4/6 px 每模块。
- A1C 原型默认的 513 px PNG、SVG、JPEG 通过 ZXing-C++，jsQR 均未检出，DEV 不开放交付。同一个 V7 长文本中，6 px/模块 PNG 双通过，质量 70% 的 JPEG 两端失败。0.05 不透明度的明确反例未通过；把尺寸参数提高至 0.70、不透明度至 0.80 后，513 px 三个格式均双通过。原型预设仍保留 0.5 与 0.3。
- A1P 的 V7 128 px PNG 两端失败，159 px 双通过，212 px 只有 jsQR 通过，318 px 再次双通过。观测随尺寸和解码器变化，3 px/模块是本样本的最低一次通过记录。
- V40 固定 Mask 7 的三份 2048 px SVG 均双通过。C1 为 15,771 个图元、1,266,097 B、54.2 ms。H1 默认半径为 15,629 个图元、1,707,837 B、62.8 ms。同 H1 将尺寸参数提至 1.3 后为 1,737,101 B、61.2 ms。时间是单次构图及 SVG 序列化观测，文件回读另行运行。
- 交互实测覆盖 CN Dark 1280 × 1000 与 Global Light 390 × 844 模拟触屏的样式切换、明确选择的 ECC、Fixed/Seeded 切换、种子重置、键盘调低不透明度、失败保留及文件失效。两个工作区实际下载 G1 径向 Symbol SVG，独立离线读回均匹配。Lab 的 Blend、Colored Halftone、Hybrid 共 18 次扫描通过，下载 PNG 也通过 ZXing-C++。

逐文件记录见 [results.json](results.json)。包含尺寸、编码、时间、失败、原文与完整字节结果，以及两次真实工作区下载和 Lab 回归。源文件及失败样本保存于 `.local/qr-r2-c1/`。复跑时启动 `pnpm dev`，设置 `PLAYWRIGHT_REQUIRE` 指向可解析 `@playwright/test` 的 QA 项目 `package.json`，设置 `LIUBAI_ROOT` 指向参考项目，运行 [浏览器探针](browser.cjs) 和已安装指定 Pillow/ZXing-C++ 的 [独立复检](decode.py)。

## 工程回归与后续

- Standard 的 Version 7、2048 px SVG 与 R2-B 实际文件 SHA-256 一致。`pnpm check` 为零错误、警告和提示。12 个定向文件的 175 项测试通过，覆盖全部 40 个 Version 分类、Recipe、标准文件、文件交付、Lab 与隔离契约。
- CN、Global 正式构建与守卫各生成 56 个正式工具详情页。QR、Lab 和私有资源维持 Draft/DEV 隔离。继续保留 qrcode 与 jsQR 原许可证，无新增运行时依赖。
- 实体手机扫码、印刷、Firefox、Safari、其余内容/ECC/Mask/参数组合和候选发布资格待后续验收。Finder 图案进入 R2-C2。
