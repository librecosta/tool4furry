# 二维生成架构契约

当前工作区使用下述矩阵与版本化作品契约。编辑时的预览验码供参考。实际文件完整性由交付实现校验，独立解码器结果用于记录风格识读表现。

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
  quietZone: number;  // 4–16 modules outside the encoded matrix
}>;
```

- `qrcode@1.5.4` 提供唯一编码实现，按 L/M/Q/H 纠错等级编码。Version 1–40 和 Mask 0–7 均可自动或指定。矩阵边长 `n = 17 + 4 × version`。坐标为 `(row, col)`，右下边界采用半开区间。存储归编码适配器所有，使用侧禁止改写。Data 包含数据流区域内的余数位。Finder 中心和 Alignment 中心由独立坐标表提供。
- Finder 原点为 `(0,0)`、`(0,n-7)`、`(n-7,0)`，各 7×7。每个内侧 L 形 Separator 含 15 个浅格。矩阵外的静区至少 4 格，始终留白给背景层，前景图形不会覆盖这一区域。
- Timing 位于 r6 或 c6，两端扣去 Finder 和 Separator。Alignment 从 v2 起，以标准中心坐标表布置 5×5，跳过三处 Finder 角。Alignment 覆盖相交的 Timing 格。位置生成或表必须核对 40 版，包括 v7 与 v32 特例。
- 第一份 Format 有 r0–5/c8、r7/c8、r8/c8、r8/c7 和 r8/c0–5。第二份为 r8/c(n−8)–(n−1) 和 c8/r(n−7)–(n−1)。两份共 30 格。固定暗格为 `(n−8,8)`。v7–40 的 Version 两份区域各 18 格，r0–5 × c(n−11)–(n−9) 及转置。
- 分类顺序先 Timing 后 Alignment。Finder、分隔带、Format、Version、固定暗格各有明确位置，意外交叠视为实现错误。全 40 版核对功能/数据并集与编码器保留位，另对覆盖关系、坐标边界、浅格及暗格逐类断言。分类错误停止生成。
- Standard 对所有功能模块按整格绘制。创意预设按原型的 Body 规则处理 Format、Version 和固定暗格。Timing 与 Alignment 独立选择艺术化或标准整格，两项在创意预设默认艺术化。自定义 Finder 只能替换自己的 7×7 区域，Separator 和静区受保护。C2 在可艺术化格的外围子格放置图像点，保留中心位明暗。

共享 `moduleWindow` 提供坐标有效性、可绘制暗格邻域、连续段的起止和长度、方形密块枚举及可选占用表。A2 与 SP1 可共享遍历工具，各自规定方向、顺序、最大段长和消耗策略。实现维护有界的图元生成及验证，覆盖数据中心是验收约束，不能仅用 `used` 代替像素覆盖检测。

## 当前 Recipe 与目录

```ts
type CreativeQrRecipe = Readonly<{
  schemaVersion: 4;
  content: { kind: 'text'; value: string };
  encoding: EncodingOptions & { revision: 1 };
  style: StyleRef;
  body: ModuleBody | LineBody | CompositionBody | HalftoneBody;
  finder: FinderRef;
  protection: { policy: 'strict-v1'; quietZone: number; timing: FunctionalPattern; alignment: FunctionalPattern };
  appearance: { body: Paint; finder: Paint; syncFinder: boolean; light: HexColor; opacity: number };
  background: QrBackground;
  seed: number;
}>;
```

仓库只接受当前 Schema 与各模块的当前 revision。校验拒绝未知字段、未知 revision、非数据属性、非有限数值和旧格式。Recipe 持有作品数据，输出尺寸、格式、仅图形选项和 JPEG 质量及底色由独立的 ExportSpec 管理。文本保留原始内容与 UTF-8 字节。Seed 是 uint32，按坐标和用途 salt 派生几何尺寸。

R2-F 的 `QrContent` 保存九种内容类型的编辑字段。`serializeContent` 校验并生成最终文本，确认或行内防抖提交后写入现有 `content.value`。各类型可以在页面内保留表单草稿，作品、预览验码与文件导出共用同一份 Recipe 文本和矩阵层 UTF-8 字节。载荷变化会使对应旧任务失效，并沿用自动或显式 Seed 规则。序列化后的 2,000 UTF-16 单元限制和矩阵编码容量分别校验。[各类型格式与验收](../../evidence/b13-creative-r2-f/README.md)

| Registry | 当前契约 |
| --- | --- |
| Engine | `module` rev 3 包含整数行段 `grid` 及 5 种 `shape`，支持 Fixed 和 Seeded。 `line` rev 1 使用线型和线宽。 `composition` rev 1 使用色块和 X 笔画宽度。 `halftone` rev 1 使用源引用、构图及色调。 |
| Style | Standard 和十款候选保存独立默认值、推荐 ECC、真实样例和样式资格。应用 Style 时写入 Finder 默认值，保留原文、背景和 Seed。界面保留已显式选择的 ECC 和 Version，其余采用预设，Mask 不受影响。 |
| Finder | 严格基线及十款候选采用分 ID 的参数联合。每款注册当前 revision、双语名称、参数范围、默认值、受限几何及缩略图。所有参数在 Recipe 边界严格验证，几何生成应用必要的组合上限。 |

Paint 支持纯色、线性渐变和径向渐变。内容逐图元使用各自包围盒，整个内容区使用编码矩阵区域，整张二维码使用同一矩阵坐标着色内容及三个定位图案。单独设置或同步材料时，各 Finder 使用独立的 7×7 局部坐标重复渐变。标准绘制的时序、校正等功能模块仍按整格绘制。Body 不透明度应用于各图元。连通几何使用正交可绘制暗格邻居，C1、H1 和 A2/SP1 的越界部分裁剪在可艺术化模块的联合区域内。A2/SP1 的跨格笔画与色块保留连续图形。C2 使用两份紧凑子格数组，使用共同序列化器输出路径。

## Finder 局部几何

- Finder Registry 唯一的几何来源以 7×7 模块为坐标。在三个标准原点放置同一几何，预览、缩略图和文件共用图元序列化。Standard Finder 使用同一标准行段规则生成，并逐格核对到矩阵。
- 创意 Finder 包含 Square、Soft、Cut、Ring、DSJ、Pixel、Planet、DSJ Soft、Bracket 和 Stamp。几何检查覆盖描边外缘、虚线和卫星。序列化使用对齐到整数像素的 7×7 SVG 子视区及 `overflow="hidden"`，将 Chromium 在精确边缘产生的抗锯齿限制在自身区域。
- 矩阵独立绘制 Separator 和选择标准模式的功能区。Finder 结构、颜色及参数变化会使旧的导出任务失效。预览验码失败时保留当前作品，用户仍可下载成功生成的文件。
- 普通图元最多 31,329 个，SVG 根据引擎及图片层使用有界预算。C2 的子格网格最多 531 × 531。输出为 128–2400 px。Finder 每个原点最多 25 图元。独立 Worker 每次验码最多 6 秒。参见 [R2-C2 样本与扫验结果](../../evidence/b13-creative-r2-c2/README.md)。

## 图形、异步边界与资源

```ts
type ImageField = { size: number; darkness: Float32Array }; // size === matrix.size * 3
type ExportSpec = { size: number; onlyQr?: boolean } & (
  | { format: 'svg' | 'png' }
  | { format: 'jpeg'; quality: number; matte?: HexColor }
);

type Artwork = Readonly<{
  viewBox: readonly [number, number, number, number];
  layers: readonly ArtworkLayer[];
}>;
// encodeText -> classify -> buildArtwork -> serialize or rasterize -> check file -> deliver
// buildArtwork -> render preview -> advisory scan
```

`encodeText` 只依赖载荷和编码参数，输出预期 UTF-8 字节与实际符号信息。矩阵分类、邻域、几何、定位和材料均为纯计算。Artwork 的层使用受限 rect/run、circle、line、polygon、结构化 path 和 group，坐标有限，受控颜色、渐变及裁剪，不接收任意 XML 和用户 CSS。绘制顺序为纯色或透明底、可选图片背景、内容与标准功能格、Finder。镂空处露出底层，透明预览的网格仅用于编辑界面。渲染使用同一场景和输出几何规则，普通预览可以用较低分辨率。风格缩略图使用固定样例 Recipe 并走同一渲染。标准路径整格正交、在目标像素对齐。SVG 保持自包含，PNG/JPEG 从同一图形在目标尺寸重新生成。

- 背景照片与 C2 灰度采样独立。默认背景使用浅沙 `#F2E6D6` 和暮色光斑（`twilight-bokeh` revision 1），图片居中铺满，不透明度 50%。背景图片复用共享选择器，也可导入本地图片。SVG 将背景图片重新编码为最长边 1280 px、最多 7 MiB 的内嵌 PNG。仅导出二维码图形时，两层背景同时省略。PNG 和 SVG 保留透明，JPEG 以用户选定的底色合成。
- 本地 File、目录 Asset、程序图像是三种 C2 源。Recipe 只记录本地来源类型，运行时持有 File 或 ImageBitmap。缺失本地图像或目录版本不匹配时提示重新选择。
- 复用共享 CreativeAssetPicker 的缩略图和 `creativeImageUrl()`。目录以稳定 ID 加 Asset Revision 解析。高清图仅随当前选中素材（含默认背景）加载，素材许可证由共享目录维护。本地导入支持静态 PNG、JPEG、WebP 或 AVIF，单张限 20 MiB、1,600 万像素、最长边 8192 px。上传沿用文件签名、尺寸、方向和 EXIF 检查。
- 资源层解码后持有当前位图，替换、取消及卸载关闭旧资源和 URL。构图按 fit、焦点和缩放转到规范裁切及背景合成，透明像素铺在确定的浅底上，再以加权 sRGB 得到 `3n × 3n` 灰度场。参考原型的亮度/对比度与 1.25 指数、salt 17 周围点及保留中心。缓存键为来源版本、构图和矩阵边长。Seed、颜色、亮度和对比度只影响后续计算。
- 分离 `SourcePending`、`SourceMissing`、`DecodeFailed`、`Capacity`、`Density`、`Complexity`、`UnsafeCoverage`、`Stale`、`ScanFailed` 与 `DeliveryFailed`。资源与渲染任务绑定 revision 和 AbortSignal。Worker 有实际取消能力时终止当前任务，否则忽略迟到结果并释放临时对象。离开当前版本即停止开放旧文件。
- 最终载荷上限 2,000 UTF-16 单元，输出边长为 128–2400 px 的整数。内部绘图空间以至少 2 px/模块保持像素对齐，可再缩放到指定文件尺寸。v40 几何上界为 31,329 格、281,961 子格。SVG 几何字节预算为普通样式 2 MiB、C2 8 MiB。带图背景另计内嵌 PNG 的 Base64 开销。最小可辨识尺寸受内容、样式、扫描设备及环境影响。
