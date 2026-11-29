# R2-E 质量待办

下表的 R2-C3/D 历史样本使用 https://example.com。除非另有说明，PNG 与 SVG 为 513 px，JPEG 为 257 px、质量 72%。当前样本通过只描述对应参数和文件。现阶段所有创意风格均为 Draft 内的候选。

| 事项 | 复现及实际结果 | R2-E 检查方向 |
| --- | --- | --- |
| A1C 轻圆点 | Ring、ECC M、点径 0.5、不透明度 0.30。R2-C3/D 的 513 px PNG 仅 ZXing-C++ 通过。R2-C2 使用 0.70 或 0.80 不透明度的两个 PNG 双通过。 | 在浅色和深色输出中同时观察圆点效果、边长和解码阈值。 |
| A1P 行星点阵 | Planet、ECC M、坐标 Seeded 0.3–1，R2-C3/D 默认 PNG 两套解码器通过。固定 Seed 及更小输出的点径下限仍待分层验证。 | 比较低分位点径、多个 Seed 和缩小条件的表现。 |
| Pixel、DSJ Soft、Twin、Bracket | R2-C2 的 12 个 A1 搭配文件在 jsQR 失败、ZXing-C++ 通过。R2-C3/D 的 C2 Pixel 的 PNG 和 SVG 同样有解码器分歧。 | 分开测定位识别、装饰影响及 Body 对比度。 |
| Bullseye、Orbit | R2-C2 中 Bullseye 全部失败，Orbit 默认样本存在失败，V40 默认 PNG 仅 jsQR 通过。R2-E0 保留实验入口，尚未重跑全参数矩阵。 | 保留候选轮廓，验证环、轨道和卫星在不同版本中的有效参数。 |
| A2 Cross | Soft、ECC M、线宽 0.6、默认 Seed 的 513 px PNG 双通过。参考原型曾在默认样本失败。 | 复查多 Seed、小尺寸、压缩及斜线边缘裁剪。 |
| SP1 构成派 | DSJ、ECC M、内容与 X 笔画宽度均为 0.7。PNG、SVG、JPEG 三次在两个解码器均失败。研究图保留蓝色 X、红色纵条、黄色横条及余下方块。 | 分别测试 DSJ、三色的光学对比和密块中心覆盖，保持原有构成关系。 |
| C2 图像半调 | Pixel、ECC H、R2-C3/D 功能区融合默认关闭，R2-E0 已恢复默认融合。山景 PNG/SVG、共享 AVIF 和本地 WebP 的 PNG 仅 ZXing-C++ 通过。山景 257 px JPEG 双通过。三个 C2 513 px PNG 均通过静区、受保护功能模块及浅 Data 中心像素校验。 | 分离 Pixel 识别、色调与颗粒密度、输出缩放和 JPEG 光学差异。独立资格测试 Timing 与 Alignment 开关。 |
| 浏览器及实体扫码 | 当前验收使用 Chromium、jsQR、离线 ZXing-C++。实体手机、印刷、倾斜与模糊、Firefox、Safari 及峰值内存尚未验证。 | 建立视觉与扫码分层验收，保留失败文件、原始参数和扫描条件。 |

[本轮逐文件记录](../../evidence/b13-creative-r2-c3-d/engine-results.json) · [R2-C2 定位专项](../../evidence/b13-creative-r2-c2/README.md)

## R2-E0 复现

V7、Mask 0、512 px 栅格化预览。A1C 的时序及校正全部艺术化或全部标准黑白时，jsQR 均未通过。C2 程序山景全部融入图像时未通过，改为全部标准黑白时通过。两个模式都保留静区和定位分隔带。这些结果用于后续逐风格精修，作品保留原样供维护者调节。[图案前后对照](../../evidence/b13-creative-r2-e0/functional-patterns.png)
