# B13-2D-R2-A 二维创意 QR 源码审计

审计日期 2026-11-29。Tool4Furry 源码基线为 `c56237785a81`。留白 QR 使用维护者提供的本地副本，项目版本 0.1.0，无 Git 元数据。其源码、锁文件与现有构建均按只读处理。两个项目的现状与下阶段建议分别记录。

| 文档 | 内容 |
| --- | --- |
| [产品决策](product-reset.md) | 2D Studio、AI Studio 占位和 3D 退出 |
| [双项目源码审计](source-audit.md) | 当前运行路径、可复用能力、差异和风险 |
| [编码器评估](encoder-evaluation.md) | 两个编码器、40 个 QR Version、资源开销、选型 |
| [十款风格与十三款定位图案](style-finder-inventory.md) | 绘制规则、参数、七种线型及复跑记录 |
| [二维架构契约](architecture-contract.md) | 矩阵、Recipe、Registry、材料、图像场和渲染 |
| [验证与文件交付](verification-contract.md) | 预览验码参考、文件完整性与独立扫码复检 |
| [迁移计划](migration-plan.md) | 旧代码退出清单及 R2-B 至 D2 验收边界 |

R2-B 建议沿用 `qrcode@1.5.4`，以同次编码的保留位掩码核对独立的精确分类。优先实现标准基线与统一交付，再进入风格及定位图案迁移。风格预设与几何/材料能力分离，风格或定位图案的历史解码记录不继承为产品资格。

R2-B 已落地标准二维生成、实际文件验码和 Lab 共用矩阵，并完成退休代码和依赖退出。[R2-B 实现及验收记录](../../evidence/b13-creative-r2-b/README.md)

R2-C2 当时迁移十三款创意 Finder，恢复七组预设默认搭配。[R2-C2 作品与实测](../../evidence/b13-creative-r2-c2/README.md)

R2-C3/D 完成 A2 七种线型、SP1 构成及 C2 半调。随后恢复沉浸式工作台，R2-F 增加九种内容类型。当前唯一 Recipe 为 Schema 4，Finder Registry 提供标准定位及十款创意定位。[当前架构](architecture-contract.md) · [结构化内容](../../evidence/b13-creative-r2-f/README.md) · [质量清单](quality-backlog.md)

B13-D2 完成双语 SEO 与静态发布候选复核。两套解码器当时均未完整读回 SP1 默认样本，QR 在该阶段保持 Draft。RC-A 由维护者决定提升 CN / Global 源码资格。维护者反馈其实体手机可以识读 SP1，现有十一款预设及参考性验码提示继续交付。[D2 原始结果](../../evidence/b13-d2-publication/README.md) · [RC-A](../../evidence/rc-a/README.md)

R2-A 运行当时的 QR 和 Image Fusion 定向测试，10 个文件共 92 项通过。额外执行 [编码器对照探针](probe-encoders.mjs) 及留白 QR 现有构建的 Chromium 导出复跑。样本、浏览器记录和未覆盖范围见对应文档。R2-A 时 Registry 有 28 Published、1 Draft。
