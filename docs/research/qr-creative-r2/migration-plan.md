# B13 后续实施路线

## R2-B 保留、重构与退出

R2-B 先稳定一条标准二维码路径，再删除无消费者的实现。整个阶段保持 Draft，正式目录、其它工具和 DEV Lab 的隔离各自通过检查。

| 当前文件或模块 | R2-B 处理与验收 |
| --- | --- |
| `definition.ts`、Registry、工具 Loader | 保留 ID、Slug、区域和 Draft。以当前 CN/Global 产物守卫确认动态加载与无公开路由。 |
| `qr-input.ts`、`core.ts`、`matrix/qr-matrix.ts` | 保留原始文本、独立容量和双语错误。增加实际 Version/Mask、精确 `kinds` 及 40 版对照。给 Lab 保留兼容入口或同步迁移到新的中立矩阵 API。 |
| `recipe/{types,codec,validate,seed,defaults}.ts` | 新建版本化 V1，与旧 `version:1` 按不同字段区分。拆出纯 payload/ECC 基础及有界旧片段读取。旧地形与艺术参数只在兼容迁移读取，给用户说明结果仅恢复内容与 ECC。 |
| `art/render.ts`、`art/export.ts` | 替换 2D 标准绘制与验码交付实现。保留静区、密度判定、源图同构、文本/字节比较和释放逻辑。新的实际文件验证通过后停用自动回退。迁移 jsQR NOTICE 并更新 Lab 及正式守卫引用。 |
| `art/{aeolian,contour,strata}.ts` | 退出旧艺术主题及缩略图生产依赖，保留原 Git/B13 文档。 |
| `graphics/{DioramaScene,DioramaObjects}.tsx`、`graphics/{scene-transition,scene-capture,diorama-terrain,diorama-qr,terrain-math}.ts` | 移除 React/R3F 场景、镜头姿态、地貌构建、材质、捕获、扫描以及 3D 独占数学。删除前再次对全仓搜运行时与测试引用。 |
| `QrCodeGenerator.tsx`、`QrArtworkControls.tsx`、`qr-workspace.module.scss` | 移除 3D 模式、景别、地貌选择及其样式/属性。复用公共控件、任务取消与输入体验，保留最小标准入口供 DEV 验收，R2-D 实施正式二维 UI。 |
| 锁文件、`graphics/graphics.NOTICE.txt` | 目前 `three@0.187.0`、`@react-three/fiber@9.8.2`、`@types/three@0.187.0` 是 QR 3D 退出的卸载候选，在现有 `src/` 只有 QR 图形代码引用。卸载前用 `pnpm why` 和全仓检索确认消费者及传递依赖。`@webgpu/types@0.1.74` 继续保留，`src/env.d.ts` 全局引用，`src/visuals/wavefield/gpu-renderer.ts` 使用 WebGPU。 |
| `astro.config.mjs`、`scripts/verify-build.mjs` | 将保护焦点转到真实 QR 2D、Worker、解码器、配置及私有资源。旧 Three/Diorama 守卫随清理更新。保持独立 image-fusion 检查以及 QR 路由/Draft 约束。共享 Creative Asset 本已由其他工具正式消费，守卫验证 QR 专属链路与请求归属。 |
| `tests/qr-{diorama,diorama-workspace,terrain}*`、`tests/qr-{matrix,artwork,export,recipe,protection,workspace}*` | 退役 3D 专属用例及 mocks。矩阵、原文、四级纠错、保护、失败、取消、过期交付和合法旧片段继续受测试，并加实际文件及共享 Lab 的消费断言。 |
| `src/lab/image-fusion/`、`tests/image-fusion.test.ts`、`docs/evidence/b13-image-fusion/` | 保留 Lab、样图、源码和证据。适配矩阵形状、ECC 常量及 NOTICE 导入，重新验证 Lab 工作流。无需引入 3D 或新产品依赖。 |

现有直接依赖候选只在 R2-B 中变更。本轮不替换编码器，不搬迁留白 QR 应用。旧研究内容可通过已有 Git 提交和证据追溯。保留 `qrcode` 与 `jsqr` 的完整 LICENSE/NOTICE。

## R2-B 退出结果

最小 DEV 标准工作区和真实文件验码接通后，Lab 迁移到中立矩阵，再退出 `graphics/`、旧 `art/`、旧工作区与 Terrain Recipe 生产路径及专属测试。保留有界旧分享片段迁移入口、qrcode 和 jsQR NOTICE、Lab 样图、Worker 与历史验收。Three.js、React Three Fiber、`@types/three` 已卸载，Wavefield 的 `@webgpu/types` 保留。构建守卫已切换到二维 QR 源码、Worker 和样式路径。[R2-B 验收](../../evidence/b13-creative-r2-b/README.md)

## 每阶段完成定义

| 阶段 | 顺序及验收结果 |
| --- | --- |
| R2-B · Parametric QR Foundation | 编码仍为 qrcode。完成单一分类、标准几何、Recipe 与三个 Registry 最小实现、受限场景、标准 SVG/PNG/JPEG 及回读。保留旧片段的载荷兼容和 Lab。按上述清单执行 3D 退出。证据要覆盖全部版本的保护、旧图片/矩阵回归和文件 key 失效。正式 Studio、C2 界面与完整风格移植留在后续。 |
| R2-C · Style & Finder Migration | 先移植方印和 Module Geometry 的 A1/A1C/A1P，再接 R1/C1/H1/G1、A2 七线型、SP1 和 C2。Finder 按优先六款、补强五款、实验两款的顺序进入可开发目录，小尺寸和参数夹具同步。对照原型几何及视觉，加入功能格保护，复检 A2 Cross、Bullseye、Orbit，保留可追溯的失败样本。 |
| R2-D · Creative Studio Integration | CN/Global 双语二维工作区、AI 占位、共享图像及本地文件、实时预览、参数联动、明确失败和显式标准方案。验证切换、取消、旧任务失效、共享素材真实按需和图片交付。 |
| R2-E · Style Quality & Scan Qualification | 逐款及按组合实测，冻结可用参数、默认目录、复杂度与输出限制。纳入多内容、Version、纠错、尺寸、JPEG、数字变换、真实相机和独立解码器。实验算法保持可研究，默认目录依据本阶段证据。 |
| D2 · Bilingual SEO & Beta Publication | 产品验收及 L2 条件满足后补双语 SEO、发现入口及地区发布守卫。实际 CN/Global 构建、交付和隔离通过后再提升源码资格。 |

[产品决策](product-reset.md) · [矩阵与 Recipe](architecture-contract.md) · [三层验证](verification-contract.md)
