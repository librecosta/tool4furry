# 双项目源码审计

## Tool4Furry

| 源码入口 | 实际行为 | 结论 |
| --- | --- | --- |
| `QrCodeGenerator.tsx`、`QrArtworkControls.tsx`、`qr-workspace.module.scss` | 默认 3D，场景通过交叉观察按需加载。支持正视验码、倾斜/世界视图、缩放、全屏及捕获。2D 三套预设，400 ms 内容提交、300 ms 一般绘制防抖，`useJob` 管理异步失效。 | 保留双语、表单与任务失效经验。R2-B 建立标准链路和短期接入，R2-D 统一为正式 Studio。 |
| `qr-input.ts`、`core.ts`、`recipe/validate.ts` | 实际入口是原始文本或 URL。单行展示把换行映射为空格，编辑/粘贴按原始偏移更新，保留 CR/LF/CRLF 和外侧空白。入口拒绝纯空白与超过 2,000 UTF-16 单元的内容，Recipe 拒绝孤立代理项。编码器仍独立判定真实容量。 | 复用原始载荷、合法 Unicode、独立容量错误。保留输入层边界，勿把显示值、trim 或 URL 规范化结果送去编码。 |
| `matrix/qr-matrix.ts` | `qrcode.create` 同次输出 row-major `Uint8Array` 位图和 `reservedBit`。当前类型仅区分保留/数据，静区为外部四模块。 | 复用编码器与紧凑数组，新增独立分类并与 `reservedBit` 校验。 |
| `recipe/{types,validate,codec,seed,defaults}.ts` | 旧 V1 存 `version/content/terrain/artwork/qr`，严格检查自有数据属性、字段数、ID 和 revision，按规定字节派生种子。分享片段采用严格 UTF-8/Base64URL/JSON，编码长度上限 8,192。 | 继承版本、校验及有界解码经验。新结构独立识别。旧片段只在显式迁移时带回内容和 ECC。 |
| `art/{aeolian,contour,strata,render}.ts` | 风沙相位、等高纹理、层理床面分别生成装饰框和色带。暗数据模块允许色带，功能暗格同色。艺术版矩阵占画幅约 68%，静区另加一个浅色保护格，2D 输出 128–2048 px，标准/艺术分别至少 2/4 px 每模块。 | 继承静区、像素对齐、合并行段与密度报错，定制外框和旧预设进入历史。 |
| `art/export.ts` | 同一个 SVG 光栅化，jsQR 比对原文与完整 UTF-8 字节，验通过才编码 PNG。实际 PNG Blob 未重新解码。艺术密度或解码失败会自动改发标准 SVG/PNG，界面有提示。 | 保留文本/字节比对及资源清理。分离预览、真实文件验码和标准回退。基线工作区的同值校验路径未覆盖 JPEG。 |
| `graphics/` | Three.js/R3F、地貌网格与砖柱、镜头切换、正视帧扫码、PNG 捕获、WebGL 故障回退。 | R2-B 清理二维码独占生产调用，证据保留。 |
| `src/lab/image-fusion/` | 私有 Worker 复用 `createQrMatrix` 与二值功能掩码。Blend 调亮暗目标，Colored Halftone 量化子格，Hybrid 用中央约束衰减恢复图像边缘。Lab 支持下载研究失败样本，有自己的 PNG 源图、证据和测试。 | 保留 DEV Lab。其 Worker 和 NOTICE 的跨目录引用是 R2-B 的兼容约束。C2 复用采样、透明铺白等经验。 |

关键运行路径和发布契约见 [旧 QR 工具记录](../../general-toolbox-v0.8.md) 与 [独立融合实验](../../evidence/b13-image-fusion/README.md)。`astro.config.mjs` 守卫检查 chunk 模块来源，`scripts/verify-build.mjs` 检查正式路由、发现入口和静态产物。现存公开项目仍为 28 款，QR、3D 和 Lab 不随正式产物交付。

## 留白 QR

| 源码入口 | 实际行为与迁移判断 |
| --- | --- |
| `src/App.tsx`、`src/components/{ControlPanel,Controls,StyleCard,LocatorPicker,QrArtwork}.tsx` | Vite/React 中文单页。一个全局 `StudioState`，每次选风格重置参数但保留内容。预设缩略图与当前 SVG 都由 `QrArtwork` 生成，缩略图使用三格静区、定位缩略图还压低底环不透明度。保留预设与渲染共用逻辑，改造状态、正式缩略图和可验码输出的契约。 |
| `src/lib/matrix.ts`、`src/lib/rand.ts` | `uqr.encode` 不插入边框也不自动提升 ECC。原始有效文本整体送入。按 uqr 类型加上自定义 Format、Version 及 Alignment 中心标记。默认种子哈希源文本的 UTF-16 单元，再按格坐标和 salt 取随机值。 | 继承确定性取样，按新分类契约保护功能格。 |
| `src/data/styles.ts`、`src/renderers/{A1,A2,Body,C2,Sp1}.tsx` | 十款预设共用五个渲染文件，生成 React SVG 元素。多个身体渲染器只排除 Finder，其他功能暗格会随身体线条、颜色或点形变化。可迁移的是几何、扫描次序、材料和图像采样。 |
| `src/locators/catalog.ts、types.ts、Locator.tsx` | 固定 13 条目录，稳定 ID、默认状态及滑杆说明。几何 switch 读取全局 21 个字段并部分二次钳制，建议拆成各自参数。使用三个 7×7 局部原点。白底 `[-1,8)²` 遮罩在矩阵内覆盖定位与分隔带，外延进入白色静区。轨道笔画和某些形状仍需独立边界检查。 |
| `src/lib/{c2,scan,export}.ts` | C2 用 3 倍网格的灰度场、内置程序山景或本地 Data URL，上传后尝试缩小到 1200 px。图片识别将文件解码并缩小到最大边 1600 px，用 jsQR 返回文字。导出复制当前 SVG，PNG/JPEG 以白底 2400 px 产生。无按文件验码门槛。 |
| `README.md`、`RESEARCH.md`、`docs/QRBTF-CASE-STUDY.md`、`docs/*.jpg` | 研究记录包括构成、连线、扫描实验、定位修改和截图。部分标题、描述与表格数字仍来自较早版本，目录以源码十款为准。历史记录声明自绘代码和图像，以 QRBTF 公开行为为研究输入。副本无项目 LICENSE，不整包搬迁。准备移植具体实现时逐项记录维护者贡献、原型文件和第三方来源。 |

原型锁定 `uqr@0.1.3`（MIT，含 Project Nayuki/Anthony Fu 声明）、`jsqr@1.4.0`（Apache-2.0）、React/DOM 19.3.1、Vite 8.3.8、Manrope 5.3.0。Tool4Furry 对照为 `qrcode@1.5.4`（MIT）、`jsqr@1.4.0`，现有 Three.js 和 R3F 的声明在 `graphics/graphics.NOTICE.txt`。原型没有自动化测试脚本或用例目录。本轮用已安装 TypeScript 5.9.3 执行只读 `tsc --noEmit --incremental false` 通过。另有现成 `dist`，本轮浏览器只读运行该构建，源码对照与实测分开记录。

## 可复用资源

`src/assets/creative/catalog.json`、`index.ts` 和 `image-urls.ts` 维护共同素材目录和稳定 ID，23 张 WebP 缩略图和 23 张 AVIF 高清图。缩略图地址随目录可用，确认选择才从动态导入取得高清 URL。共享选择器在 `src/ui/creative-assets/CreativeAssetPicker.tsx`。Code Image Generator 的 `use-local-photo.ts` 提供取消、迟到位图关闭和请求替换的参考，`delivery.ts` 的 `readBackground` 与 `src/tools/image/` 支持方向、尺寸、MIME 等检查。QR 应复用共同解码能力和选择器，工具业务 hook 仍由各工具持有。Catalog 当前没有 per-asset revision，R2-D 需冻结版本对应关系后才允许可恢复素材引用。[图像和资源契约](architecture-contract.md)
