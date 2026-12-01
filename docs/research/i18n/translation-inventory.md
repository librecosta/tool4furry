# 翻译存量与迁移量级

本页记录 I18N-A 的迁移估算。现行源码资格与后续语言范围见 [国际化契约索引](README.md)。

本清单统计基线 `c56fca786af7`，包含全部 29 个工具的源码和静态内容，包含 QR Draft 的翻译范围。将已发布工具、已验收语言及实际发布页面分开计数。

## 统计口径

扫描 Git 跟踪的 `src/{config,i18n,site,layouts,pages,components,ui,tools,workbench}/` 下 519 个 `.ts / .tsx / .mjs / .js / .astro / .scss / .css` 文件。排除依赖、构建产物、临时脚本、SVG 文件、测试夹具及 `src/lab` DEV 实验。共享素材的 `src/assets/creative/catalog.json` 单列。纯业务算法或样式文件仍计入扫描总量。命中候选按文件去重。

- **双语调用**使用原始文本查找直接 `tr(...)`，排除 `tr(locale, zh, en)` 转发，再统计声明本地 `t` 或使用 `t: Translate` 的文件中的 `t(...)`。实际工具常在函数、模板表达式和状态处理里使用同一个翻译。该值为调用位置近似量。
- **双语对象**借助仓库 TypeScript AST 统计同一对象直接含 `zh` 和 `en` 属性的位置。Astro 文档仅解析 frontmatter。词条对、基础对象、嵌套容器与字段本地化来源可同时计数。
- **候选文件**是上述命中与其他信号的并集，包括 `locale ===/!== 'zh'/'en'` 及等价条件、`Record<Locale`、`Locale`、`messages[locale]`、二语 `defaultLocale`、`LocalError` 或 `errorText`、Intl 方法与显式 `aria-label`、`aria-description`、`aria-valuetext`、`alt`、`placeholder`。Intl 标记含类型引用和算法格式化，ARIA 标记包含由上游传入的通用控件属性。
- **静态内容与字典**对实际对象的字符串叶子计数。分别计语言和字段路径，每条步骤、限制、问题与答案单独计。数组、对象和插值样例按字段计，文本相同但用途不同的字段分别保留。法务只计标题、描述、H1、章节、段落和链接显示标签，排除链接 URL。Registry 和 SEO 分别统计，避免把两种来源当成同一个字段。

调用信号可能包含未上屏分支、转发以外的辅助代码和重复文案，也会漏掉没有 locale 标记的纯英文、动态生成内容、库默认可访问标签、Astro 模板中直接内联的对象和字符串二元组。这里只给迁移规模和审查入口。可靠覆盖统计必须在建立基准 Key 后运行，并按进入该语言实际产物的可见功能核实。

## 源码分布

| 范围 | 扫描文件 | 候选文件 | 双语调用 | 双语对象 | 显式属性标记 | Intl 标记 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| config | 5 | 1 | 0 | 0 | 0 | 0 |
| i18n | 2 | 2 | 0 | 2 | 0 | 0 |
| site | 20 | 19 | 0 | 88 | 0 | 1 |
| layouts | 2 | 1 | 0 | 0 | 1 | 0 |
| pages | 15 | 4 | 0 | 0 | 0 | 0 |
| components | 45 | 22 | 0 | 0 | 45 | 0 |
| ui | 46 | 16 | 14 | 4 | 25 | 3 |
| tools | 380 | 163 | 1,560 | 86 | 285 | 27 |
| workbench | 4 | 1 | 0 | 0 | 6 | 0 |
| **合计** | **519** | **229** | **1,574** | **180** | **362** | **31** |

334 处直接 `tr`，1,240 处通过 `t` 调用。另有 49 处直接语言比较、11 处固定 `Record<Locale` 类型写法、119 个 `LocalError/errorText` 文本命中和 12 个工具 Worker 入口。部分直接 `fail(zh,en)` 没有出现 `LocalError` 名字，不能把 119 当成错误总数。图像、编辑器、日期时间等共享能力的出现列在原所有权目录，工具使用处不重复进入共享字典总量。

## 各工具来源

「文件」按工具目录命中候选。「调用」为直接及本地双语调用位置。「专属字典」列出可独立计数的工具资源，每语言计量，未独立计数的内联对象和专属协议错误仍须迁移。每工具还有 3 个 Registry 短字段，包含 Title、Description、Summary，未并入下表 SEO。

| 工具 ID | 文件（候选/扫描） | 调用 | 专属字典 | SEO 字段（中/英） |
| --- | ---: | ---: | ---: | ---: |
| `audio-trimmer` | 3/11 | 49 | — | 22/22 |
| `batch-file-renamer` | 3/4 | 29 | — | 22/22 |
| `code-image-generator` | 7/18 | 124 | — | 22/22 |
| `color-contrast` | 4/6 | 38 | — | 22/25 |
| `comic-page-organizer` | 6/14 | 0 | 83 | 18/21 |
| `csv-json-converter` | 6/14 | 84 | — | 22/22 |
| `exif-metadata` | 5/8 | 0 | 64 | 18/21 |
| `file-hash` | 2/8 | 40 | — | 22/22 |
| `image-compressor` | 4/7 | 0 | 88 | 18/21 |
| `image-converter` | 3/14 | 0 | 110 | 24/24 |
| `image-resize-crop` | 9/18 | 0 | 129 | 24/27 |
| `image-watermark` | 5/10 | 0 | 82 | 18/21 |
| `images-to-pdf` | 4/7 | 33 | — | 22/22 |
| `json-formatter` | 4/12 | 50 | — | 22/22 |
| `markdown-editor` | 6/12 | 70 | — | 22/22 |
| `palette-extractor` | 6/13 | 0 | 69 | 22/25 |
| `pdf-merge` | 3/4 | 13 | — | 20/20 |
| `pdf-split` | 4/10 | 51 | — | 22/22 |
| `qr-code-generator` | 21/54 | 182 | — | 22/25 |
| `regex-tester` | 10/20 | 212 | — | 22/22 |
| `subtitle-tools` | 4/7 | 59 | — | 22/22 |
| `svg-converter` | 5/13 | 131 | — | 22/22 |
| `text-cleaner` | 2/4 | 22 | — | 22/22 |
| `text-diff` | 6/8 | 39 | — | 22/22 |
| `timestamp-converter` | 3/4 | 37 | — | 22/22 |
| `url-base64` | 3/8 | 35 | — | 22/22 |
| `uuid-generator` | 5/11 | 120 | — | 22/23 |
| `video-frame-extractor` | 6/13 | 87 | — | 22/22 |
| `zip-manager` | 3/7 | 35 | — | 22/22 |
| 工具共享及装载壳 | 11/41 | 20 | 18（图片预览） | — |

## 结构化内容和共享数据

| 来源 | 实际单位 | 审阅重点 |
| --- | --- | --- |
| [站点 messages](../../../src/i18n/messages.ts) | 62 字段/语言 | 包含首页、导航、页脚、通知、加载和错误。源码键存在不代表一定有消费者。 |
| [目录 copy](../../../src/site/catalog-copy.ts)、[分类](../../../src/site/taxonomy.ts)、[创作身份](../../../src/site/roles.ts) | 39 目录字段/语言。7 个分类、8 个分组、3 个 audience、2 个 context、6 个角色。Audience 与 context 另带说明。 | 名称、摘要、搜索占位、过滤结果与空态帮助分开。推荐身份及创作场景在首页有附加编辑内容。 |
| [工具 Registry](../../../src/tools/types.ts) | 29 × 3，87 字段/语言 | 工具名与摘要用于导航和目录，Description 也可能进入搜索数据。 |
| [工具 SEO](../../../src/site/tool-content.ts) | 29 × 4 固定字段（116）；112 使用步骤；156 限制；120 组 FAQ（240 问答叶子）；额外显式英文段标题 25 处。合计 **624 中文 / 649 英文**。 | 英文覆盖的标题在实际页面与共享标题合并。数组顺序和加粗标题也要审阅，FAQ 文案不能扩展真实能力。 |
| [信息页](../../../src/site/information-content.ts) | 关于 12、隐私 13、条款 14，共 39 字段/语言 | 内容对象由两地区共用，以事实及权利义务一致性审阅。CN 备案标识按地区保留。 |
| [图片预览](../../../src/tools/image/preview-messages.ts)、[素材目录](../../../src/assets/creative/catalog.json) | 共用图片预览 18 字段/语言；23 项素材名称，素材另有 [类别名](../../../src/assets/creative/index.ts)。 | 图像 ID、作者、路径、版权源信息和素材选择器数据保持各自语义；只翻译消费者展示的名称或描述。 |
| [共享日期与时间控件](../../../src/ui/date-time/) | 5 个交互 TSX 文件，包括日历、时段标签、周显示和焦点说明 | 既有国际格式化和直接二语分支并存。文本长度与输入实际值、历法、时区和键盘交互分别验证。 |

专属字典计入动态输出对象的一个实际配置。Image Converter 对 `mobileImageLimits` 实际计算一次字段数，desktop 仍使用同一字段集合；它与 Resize/Crop 的 `preview` 复用项从专属数字扣除。Image Compressor 的 88 为 70 个工作区字段及其 18 个专用比较字段。图片工具的函数内部提示、Regex 等的词条二元组、QR 的 9 类内容/样式/Finder、SVG 的参数组合和 CSV/JSON 预览状态须另逐场景审阅。正文工作量以 649 个现有英语 SEO 字段作为基础，另有工具短文案、字典及直接调用迁移。按七个新增语种看，当前 28 项 Published 工具最多产生 196 个新增可资格化的详情页组合，29 项文案均要规划，Draft 文案进度不决定工具发布。

## 抽样复核

| 检查项 | 实际切入点 |
| --- | --- |
| 占位、插值与复数 | 漫画页整理使用 `{count}`、`{number}`、`{blob}` 及 `imageCountOne`；UUID、字幕及文本清理渲染数字和单位。核对参数名、类型、复数、页码、非法值、进度和零值。 |
| 图标无可见字、键盘状态 | 按钮的 `aria-label`、Tooltip、焦点恢复和 Toast 要实际触发。比对文件入口、展开与收起、筛选、错误边界、成功反馈及取消消息。 |
| 分域的英文原样内容 | UUID、SVG、PNG、Wi-Fi、格式标记、代码关键字、标准数据样例、时间戳、用户文件名和图像等各自保存。中文或目标语言中有意继续使用的技术词在字典治理记录，用户数据与标准字面量不属于翻译 Key。 |
| 第三方或视图外文字 | CodeMirror 的现有可见字、SVG 图解标签、Canvas 生成图内容、菜单空状态、预览失败提示、备案与法律链接。只翻译产品提供的语句。 |

## 复算方式

在仓库根目录用基线检出与锁定的 TypeScript 运行。以下命令可复算范围和原始候选表达式；`rg --count-matches` 列出每文件命中，可按工具目录汇总。完整数字还要按前述 AST/并集规则去重。

```powershell
$roots = @('config','i18n','site','layouts','pages','components','ui','tools','workbench') | ForEach-Object {"src/$_"}
$files = @(git ls-files -- $roots | Where-Object { $_ -match '\.(ts|tsx|mjs|js|astro|scss|css)$' })
$files.Count
$files | Group-Object { ($_ -split '/')[1] } | Select-Object Name,Count
rg --count-matches '\btr\s*\(|\bt\s*:\s*Translate\b|\bLocalError\b|\berrorText\b' $roots
rg --count-matches '\b(aria-(label|description|valuetext)|alt|placeholder)\s*=' $roots
rg --files src/tools | rg '\.worker\.ts$'
```

复算双语调用时，用 `/\btr\s*\(/g` 的命中减去 `/\btr\s*\(\s*locale\s*,\s*zh\s*,\s*en\s*\)/g`。在 `/\bconst\s+t\s*=\s*(?:useCallback\(\s*)?\(\s*zh\s*:\s*string\s*,\s*en\s*:\s*string\s*\)\s*=>/` 或 `/\bt\s*:\s*Translate\b/` 命中的文件内再加 `/\bt\s*\(/g`。双语对象以 TypeScript `createSourceFile`、`forEachChild` 遍历 `ObjectLiteralExpression`，只数直接属性名同时包括 `zh` 和 `en` 的对象。TSX 用 TSX 模式，Astro 仅提取首个 frontmatter 块，样式跳过 AST。合并每文件信号后按根目录和 `src/tools/{id}/` 分组。

复算结构化字段时，使用 TypeScript 载入 `toolPageContents`、`messages`、`catalogCopy` 等已解析对象，保持工具及语言的映射。源对象是静态分离的保真数据，可运行 TS 测试式盘点，或转译 `src/site/*-content.ts` 的纯内容模块后按照 `toolPageContents` 汇总。对象或数组叶子用以下函数计数。对信息页先投影可见字段，对 Registry 只作 `copy[locale]` 投影。

```js
function stringLeaves(value) {
  if (typeof value === 'string') return 1;
  if (!value || typeof value !== 'object') return 0;
  return Object.values(value).reduce((sum, entry) => sum + stringLeaves(entry), 0);
}
const sizes = Object.entries(toolPageContents)
  .map(([id, locales]) => [id, stringLeaves(locales.zh), stringLeaves(locales.en)]);
```
