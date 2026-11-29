# 二维生成架构契约

R2-A 冻结模块权责和序列化边界。下面 TypeScript 为 R2-B 的契约示意，数值常量和对外格式需要通过对应阶段验收。

## 矩阵与保护

```ts
type Ecc = 'L' | 'M' | 'Q' | 'H';
type Mask = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
enum ModuleKind {
  Data, Finder, FinderSeparator, Timing, Alignment,
  FormatInfo, VersionInfo, FixedDark,
}
type CreativeMatrix = Readonly<{
  version: number;
  size: number;
  cells: Uint8Array;  // row * size + col, 0 = light, 1 = dark
  kinds: Uint8Array;  // same indexing, one ModuleKind per cell
  ecc: Ecc;
  mask: Mask;
  quietZone: number;  // layout outside the encoded matrix, at least 4
}>;
```

- 矩阵边长 `n = 17 + 4 × version`，Version 1–40。坐标为 `(row, col)`，右下边界采用半开区间。存储归编码适配器所有，使用侧禁止改写。Data 包含数据流区域内的余数位，当前不承诺码字/余数位重建。Finder 中心和 Alignment 中心由独立坐标表提供，无需为中心改写父类。
- Finder 原点为 `(0,0)`、`(0,n-7)`、`(n-7,0)`，各 7×7。每个内侧 L 形 Separator 含 15 个浅格。矩阵外的静区至少 4 格，整体连续、浅色且不透明。
- Timing 位于 r6 或 c6，两端扣去 Finder 和 Separator。Alignment 从 v2 起，以标准中心坐标表布置 5×5，跳过三处 Finder 角。Alignment 覆盖相交的 Timing 格。位置生成或表必须核对 40 版，包括 v7 与 v32 特例。
- 第一份 Format 有 r0–5/c8、r7/c8、r8/c8、r8/c7 和 r8/c0–5。第二份为 r8/c(n−8)–(n−1) 和 c8/r(n−7)–(n−1)。两份共 30 格。固定暗格为 `(n−8,8)`。v7–40 的 Version 两份区域各 18 格，r0–5 × c(n−11)–(n−9) 及转置。
- 分类顺序先 Timing 后 Alignment。Finder、分隔带、Format、Version、固定暗格各有明确位置，意外交叠视为实现错误。全 40 版核对功能/数据并集与编码器保留位，另对覆盖关系、坐标边界、浅格及暗格逐类断言。分类错误停止生成。
- 标准与创意基础对全部非 Data 深浅格作整格保护。自定义 Finder 只能替换自身 7×7，边界覆盖通过参数验证或裁剪约束，Separator 单独画。数据浅格中心、静区与任意功能整格不得被图片点、跨格形状、描边或装饰覆盖。C2 只在 Data 的外围子格置图像点，正式版未来若放开 Timing/Alignment 需独立资格测试。

共享 `dataWindow` 提供坐标有效性、Data 暗格邻域、连续段的起止和长度、方形密块枚举及可选占用表。A2 与 SP1 可共享遍历工具，各自规定方向、顺序、最大段长和消耗策略。实现维护有界的图元生成及验证，覆盖数据中心是验收约束，不能仅用 `used` 代替像素覆盖检测。

## 版本化 Recipe 与目录

```ts
type RevisionRef<Id extends string> = Readonly<{ id: Id; revision: number }>;
type Hex = `#${string}`; // Runtime validation accepts six hex digits.
type Paint =
  | { kind: 'solid'; color: Hex }
  | { kind: 'linear' | 'radial'; space: 'symbol' | 'primitive'; from: Hex; to: Hex };
type Size = { kind: 'fixed'; value: number } | { kind: 'seeded'; min: number; max: number };
type LineType = 'horizontal' | 'vertical' | 'interlock' | 'radial' | 'tl-br' | 'tr-bl' | 'cross';
type ImageRef =
  | { kind: 'procedural'; asset: RevisionRef<'mountain'> }
  | { kind: 'collection'; asset: RevisionRef<string> }
  | { kind: 'local'; slot: 'halftone'; sha256?: string };

type Body =
  | { engine: 'module'; revision: number; shape: 'square' | 'circle' | 'rounded' | 'connected' | 'hexagon'; size: Size }
  | { engine: 'line'; revision: number; line: LineType; width: number }
  | { engine: 'halftone'; revision: number; source: ImageRef; fit: 'cover' | 'contain';
      crop: { x: number; y: number; zoom: number }; brightness: number; contrast: number }
  | { engine: 'composition'; revision: number; stroke: number; xStroke: number };

type FinderParams = {
  square: { ringWeight: number; coreScale: number };
  planet: { orbitRadius: number; dashGap: number; satelliteSize: number; coreRadius: number; underlay: number };
  // The remaining 11 keys derive from the migration inventory.
};
type FinderChoice = {
  [Id in keyof FinderParams]: { id: Id; revision: number; params: FinderParams[Id] }
}[keyof FinderParams];

type CreativeQrRecipeV1 = Readonly<{
  schemaVersion: 1;
  content: { kind: 'text'; value: string };
  encoding: { revision: 1; ecc: Ecc; version: 'auto' | number; mask: 'auto' | Mask };
  style: RevisionRef<string>;
  body: Body;
  finder: FinderChoice;
  protection: { policy: 'strict-v1'; quietZone: number };
  appearance: { body: Paint; finder: Hex; light: Hex; opacity: number };
  seed: number;
}>;
```

`schemaVersion` 标识载荷形状，`encoding.revision` 锁定编码器及选版/分段/Mask 规则，Body 的 revision 锁定几何与种子映射，Style 的 revision 锁定预设默认参数，Finder 的 revision 锁定自身参数及绘制，Asset 的 revision 锁定已确认素材字节。选择 Style 时一次性写入默认值，编辑会更新相应字段。保持现有 Recipe 的严格对象、尺寸、有限数字、枚举及新旧版本检查语义。外部数据通过检查再使用，未知 revision 报可恢复失败，不自动选最新版本。SVG 输出尺寸和文件格式由独立 ExportSpec 记录。保留原始文本与 UTF-8 字节、先报告空白/孤立代理项/容量。旧片段的兼容入口只提取原文和 ECC，明确提示失去旧地貌、种子解释及色带。

| Registry | 输入和输出 |
| --- | --- |
| Engine | `(id,revision)`、参数验证器、共享数据窗及稳定种子、图元生成方法、预算。引擎只接收通过校验的业务参数和所需 ImageField。 |
| Style | `(id,revision)`、双语名称、已知引擎引用、Recipe 默认值、实际图形生成的缩略图与验收证据、资格状态。G1 组合 Circle 和 Paint，不增加第五个引擎。 |
| Finder | `(id,revision)`、双语名称、每款独立参数和范围、默认、控件描述、7×7 内生成函数、同逻辑的缩略图及资格状态。参数使用判别联合。 |

Seed 为 uint32，按独立算法版本对格坐标、子格和用途 salt 混合。栅格化差异不改变几何确定性，跨浏览器同像素仍需实测。Paint 的 `primitive` 归一空间对应单模块渐变，`symbol` 锚定编码矩阵原点与边长。功能格采用专用深浅色，限制 Alpha 和浅色变化，对整个渐变范围和输出样本检验对比。SP1 只定义本款固定色槽，无通用规则语言。

## R2-B 已实现的基础

- `matrix/` 提供行优先矩阵、独立分类及拓扑查询。每次编码都用同次 `reservedBit` 核对 8 类模块的功能区域并集。静区在矩阵外，Recipe 接受 4–16 格。
- `recipe/` 按 Schema、Encoding、Engine、Style、Finder revision 和字段结构严格校验，分享串按 8192 字符限额处理。旧分享片段经显式迁移恢复文本及 ECC。Asset revision 留在图像资源引用契约，标准 Recipe 无需素材。
- `engines/`、`styles/` 与 `finders/` 目前各有一个可运行项。Standard 应用注册表默认参数后，参数保存于 Recipe。示例缩略图和作品均走 `buildQrDesign` 与 `serializeArtwork`。
- `rendering/` 目前使用实色及整模块矩形行段。上限为 31,329 个矩形图元、2 MiB SVG，输出画布最大 2048 × 2048。数据、功能格及 Finder 各自核对覆盖。线性及径向渐变空间已有类型定义，图像场处理与具体渲染器进入 R2-C。
- `verification/` 和 `delivery/` 分别负责 Worker 验码、文件回读与交付。作品对象标识绑定当前 Artwork revision，规格同时绑定尺寸、格式与 JPEG 质量。扫描每任务上限 6 秒，完成、失败或取消均回收 Worker。[验收结果](../../evidence/b13-creative-r2-b/README.md)

## R2-C1 几何与材料扩展

- Creative QR Recipe 保持 `schemaVersion: 1`。Module Geometry revision 1 保留 Standard 的原字段和整格 SVG 字节。revision 2 以 `shape`、`size` 和点径扩展参数定义创意 Body，`fixed` 与 `seeded` 均采用模块单位。切换 Style 保留原文、Seed 及编码选择。研发工作区在 ECC 未主动选择时使用预设推荐值。
- Style Registry 注册七个候选，记录来源预设、双语名称、推荐 ECC 及原型 Finder 名称。实际 Recipe 使用现有 `standard-square`。G1 是 Circle 和 Paint 的组合。
- `rendering/geometry.ts` 描述矩形、圆形、圆角矩形、六边形及结构化流线。Standard 仍逐格核对行段。创意路径校验各暗 Data 中心、局部几何边界和格归属。C1 仅接受正交暗 Data 邻居；C1、H1 的越界区域通过暗 Data 行段并集裁剪。整格功能、Finder 和浅色静区独立绘制。
- Paint 负责六位色值、实色与两色渐变，线性角度及径向中心和半径进入 Recipe。Primitive 用图元包围盒，Symbol 用编码矩阵区域，不含静区。Body 透明度只在图形组应用，功能格用稳定实色。三种格式以同一序列化结果作为来源。详细参数和实测见 [C1 验收](../../evidence/b13-creative-r2-c1/README.md)。

## 图形、异步边界与资源

```ts
type ImageField = { side: number; darkness: Uint8Array }; // side === matrix.size * 3
type ExportSpec =
  | { format: 'svg' | 'png'; size: number }
  | { format: 'jpeg'; size: number; quality: number };

type Artwork = Readonly<{
  viewBox: readonly [number, number, number, number];
  layers: readonly ArtworkLayer[];
}>;
// encodeText -> classify -> buildArtwork -> serialize or rasterize -> verify -> deliver
```

`encodeText` 只依赖载荷和编码参数，输出预期 UTF-8 字节与实际符号信息。矩阵分类、邻域、几何、定位和材料均为纯计算。Artwork 的层使用受限 rect/run、circle、line、polygon、结构化 path 和 group，坐标有限，受控颜色、渐变及裁剪，不接收任意 XML 和用户 CSS。绘制顺序为浅底及静区、限定在 Data 的图像和图形、功能格深浅保护、自定义 Finder。渲染使用同一场景和输出几何规则，普通预览可以用较低分辨率。风格缩略图使用固定样例 Recipe 并走同一渲染。标准路径整格正交、在目标像素对齐。SVG 保持自包含，PNG/JPEG 从同一图形在目标尺寸重新生成。

- 本地 File、目录 Asset、程序图像是三种源。Recipe 本地引用仅标记 slot 与可选内容摘要，运行时持有 File 或 ImageBitmap 和来源版本。保存 Recipe 时提示需要重新关联本地图。缺失素材或摘要不符时显式报错或等待重选。
- 复用共享 CreativeAssetPicker 的缩略图和 `creativeImageUrl()`。目录以稳定 ID 加 Asset Revision 解析，未记录字节版本前不得声称可复现。只请求当前确认的高清图。内置共用 Code Image Generator 已交付素材，保持现有许可证记录。上传沿用同源加载状态、文件签名、尺寸、方向和 EXIF 处理，外部 URL 不进入 Recipe。
- 资源层解码后持有当前位图，替换、取消及卸载关闭旧资源和 URL。构图按 fit、焦点和缩放转到规范裁切及背景合成，透明像素铺在确定的浅底上，再以加权 sRGB 得到 `3n × 3n` 灰度场。参考原型的亮度/对比度与 1.25 指数、salt 17 周围点及保留中心。缓存键为来源版本、构图和矩阵边长。Seed、颜色、亮度和对比度只影响后续计算。
- 分离 `SourcePending`、`SourceMissing`、`DecodeFailed`、`Capacity`、`Density`、`Complexity`、`UnsafeCoverage`、`Stale`、`ScanFailed` 与 `DeliveryFailed`。资源与渲染任务绑定 revision 和 AbortSignal。Worker 有实际取消能力时终止当前任务，否则忽略迟到结果并释放临时对象。离开当前版本即停止开放旧文件。
- R2-B 沿用现有工具 2,000 UTF-16 单元、输出 128–2048 px 的已知边界，标准密度至少 2 px/模块，仍须通过实际软件扫码。几何算法按矩阵/子格面积给出硬上界（v40 为 31,329 格、281,961 子格），并量测 SVG 路径字节、图元计数、采样和测试延迟。R2-C/E 以压测冻结创意几何、最低有效密度和最大作品尺寸。不得让多分辨率 Canvas、RGBA、位图、SVG 及文件 Blob 无限制并存。
