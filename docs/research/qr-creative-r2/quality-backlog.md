# R2-E 质量待办

## B13-D2 默认作品

Chromium 静态候选产物使用 `https://example.com`、浅沙 `#F2E6D6` 与 50% 暮色光斑背景。各预设使用当前默认编码、图形和定位参数。512 px PNG 的原文及 UTF-8 字节复检中，Standard、A1、C1 两套解码器均通过，七款仅 ZXing-C++ 通过，SP1 两套均未通过。

| 事项 | 当前复现与结果 |
| --- | --- |
| A1C 轻圆点 | Ring、ECC M、点径 0.75、不透明度 0.50。512 px PNG 仅 ZXing-C++ 通过，1024 px PNG 两套均未通过。 |
| A1P 行星点阵 | Planet、ECC M、随机点径 0.3–1。512 和 1024 px PNG 仅 ZXing-C++ 通过。 |
| A2 交错线 | Soft、ECC Q、默认 Interlock、线宽 0.60。512 和 1024 px PNG 仅 ZXing-C++ 通过。同样默认背景与 ECC Q 下，切换 Cross 的 512 px PNG 两套均未通过。 |
| C2 图像半调 | Pixel、ECC H、Version 8、程序山景、两项功能图案均融合。512 px PNG 仅 ZXing-C++ 通过，1024 px PNG 两套均未通过。Pixel 与半调同时出现，结论只适用于此组合。 |
| SP1 构成派 | DSJ、ECC M、Version 2、Mask 2、色块和 X 笔画宽度各 0.45。512 px PNG、SVG、JPEG，以及 1024/2400 px PNG 均未被两套解码器完整读回。ZXing-C++ 在 512 px SVG/JPEG 和 2400 px PNG 报校验错误。 |

使用 A1 单独搭配 DSJ Soft 或 Bracket 的 512 px PNG 均仅 ZXing-C++ 通过。本地 PNG 作为半调源的 C2 512 px PNG 也仅 ZXing-C++ 通过。SP1 的软件复检结果保留为兼容性证据，B13-D2 当时保持 Draft。RC-A 维护者反馈实体手机识读成功，并决定发布完整工具。[完整样本、文件与 L3 范围](../../evidence/b13-d2-publication/README.md)

## 早期样本

下表为 R2-C3/D 及更早阶段的历史样本，使用 https://example.com。除非另有说明，PNG 与 SVG 为 513 px，JPEG 为 257 px、质量 72%。扫码结果限定于相应参数、文件和解码器。Style Registry 将 Standard 标记为基线，十款创意风格标记为候选。

| 事项 | 复现及实际结果 | R2-E 检查方向 |
| --- | --- | --- |
| A1C 轻圆点 | Ring、ECC M、点径 0.5、不透明度 0.30。R2-C3/D 的 513 px PNG 仅 ZXing-C++ 通过。R2-C2 使用 0.70 或 0.80 不透明度的两个 PNG 双通过。 | 在浅色和深色输出中同时观察圆点效果、边长和解码阈值。 |
| A1P 行星点阵 | Planet、ECC M、坐标 Seeded 0.3–1，R2-C3/D 默认 PNG 两套解码器通过。固定 Seed 及更小输出的点径下限仍待分层验证。 | 比较低分位点径、多个 Seed 和缩小条件的表现。 |
| Pixel、DSJ Soft、Bracket | R2-C2 中各款的 A1 搭配文件在 jsQR 失败、ZXing-C++ 通过。R2-C3/D 的 C2 Pixel 的 PNG 和 SVG 同样有解码器分歧。 | 分开测定位识别、装饰影响及 Body 对比度。 |
| A2 Cross | Soft、ECC M、线宽 0.6、默认 Seed 的 513 px PNG 双通过。参考原型曾在默认样本失败。 | 复查多 Seed、小尺寸、压缩及斜线边缘裁剪。 |
| SP1 构成派 | DSJ、ECC M、内容与 X 笔画宽度均为 0.7。PNG、SVG、JPEG 三次在两个解码器均失败。研究图保留蓝色 X、红色纵条、黄色横条及余下方块。 | 分别测试 DSJ、三色的光学对比和密块中心覆盖，保持原有构成关系。 |
| C2 图像半调 | Pixel、ECC H、R2-C3/D 功能区融合默认关闭，R2-E0 已恢复默认融合。山景 PNG/SVG、共享 AVIF 和本地 WebP 的 PNG 仅 ZXing-C++ 通过。山景 257 px JPEG 双通过。三个 C2 513 px PNG 均通过静区、受保护功能模块及浅 Data 中心像素校验。 | 分离 Pixel 识别、色调与颗粒密度、输出缩放和 JPEG 光学差异。独立资格测试 Timing 与 Alignment 开关。 |
| 浏览器及实体扫码 | 当前验收使用 Chromium、jsQR、离线 ZXing-C++。实体手机由维护者报告 SP1 个别样本可读。系统性手机、印刷、倾斜与模糊、Firefox、Safari 及峰值内存待持续复核。 | 建立视觉与扫码分层验收，保留失败文件、原始参数和扫描条件。 |

[R2-C3/D 逐文件记录](../../evidence/b13-creative-r2-c3-d/engine-results.json) · [R2-C2 定位专项](../../evidence/b13-creative-r2-c2/README.md)

维护者复测后移除了双线、靶心和轨道。R2-C2 记录保留三款的历史扫码结果。

## R2-E0 复现

V7、Mask 0、512 px 栅格化预览。A1C 的时序及校正全部艺术化或全部标准黑白时，jsQR 均未通过。C2 程序山景全部融入图像时未通过，改为全部标准黑白时通过。两个模式都保留静区和定位分隔带。这些结果用于后续逐风格精修，作品保留原样供维护者调节。[图案前后对照](../../evidence/b13-creative-r2-e0/functional-patterns.png)
