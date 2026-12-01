# Tool4Furry V0.8-G0 设计资产与一致性审计

本次审计针对 `develop@806d646c0eff` 的 29 款正式工具、站点界面和隔离的 DEV Lab。记录依据包括组件及调用点、109 个跟踪样式文件、当前两区产物的首屏 CSS 链接，以及本轮实际 Chromium 截图。生产 UI、业务源码和发布配置沿用基线。

- [组件清单](component-inventory.md)覆盖 17 个组件族，记录 Props、变体、参考实现、真实消费者和 29 款工具的调用索引。
- [样式审计](style-audit.md)记录 Token、状态、响应式与跨工具依赖。逐文件扫描、首屏链接核对和截图归档位于 `.local/frontend-governance/`。
- [收敛计划](convergence-plan.md)记录各层所有权、基于真实组件的 DEV Gallery、当前规范问题及 G1–G4 实施顺序。

## 先统一哪些部分

1. **先复用已成熟的控件。** 以 Image Converter 的普通表单、TextWorkbench 的编辑器布局、DatePickerField / TimePickerField 和 FileTaskList 为参考。工具自有业务和文件状态继续由工具维护。Button 已在全部 29 个工具目录被直接消费，优先补足它的合理外观变体。
2. **分段控件需要密度和语义两条线。** Chromium 实测 Image Converter 的 Quick 是 44 px／8 px／280 ms，UUID 的模式 Tab 是 36 px／6 px／140 ms，Regex 的 Match Tab 是 39 px／6 px／160 ms。SVG 的顶栏 Rasterize 计算高度为 39.5 px，样式的最小高度声明为 36 px。可共享表面、选中反馈与焦点配方。界面导航继续使用 Tabs，参数选择继续采用按压或单选语义。[组件清单](component-inventory.md#2-tabs--segmented--choice)
3. **把跨工具使用的配方交还真实所有者。** SVG Converter 与 Code Image 的低对比字段按钮已有共同表面和悬停语义。React Colorful 样式现由 Palette Extractor 文件提供给四个工具，整理所有权时仍需维持各工具的颜色提交与素材交互。现有两区 493 个正式工具页的首屏 CSS 所有权对照通过。[样式审计](style-audit.md)
4. **保留创作和媒体的工作方式。** 二维码的定位图案、预设轮播、容错竖条，代码分享图的画布工具栏，Regex 的结果导航以及音视频的波形和时间轴，都有独立语义。共享工作台可以提供浮层、焦点及布局配方，这些专业操作由工具负责。[收敛计划](convergence-plan.md)

视觉基础继续沿用中性表面、留白、排版层级和克制的 Lavender 反馈。轻量无边框作为常规偏好，键盘焦点、错误、Checkbox、文件投放区、分隔线和专业辅助线都有实际用途。候选 Token 要有可验证的共同语义。现有主题色值、画布尺寸和例外由现行产品决定。

## 差异分类

| 类别 | 用来作出的决定 | 本轮实例 |
| --- | --- | --- |
| A 直接复用 | 已有组件覆盖同类需求 | 文件投放基础和通用字段反馈 |
| B 扩展共享基础 | 真实消费者需要额外规格或状态 | 字段动作的轻量表面、分段控件的紧凑密度 |
| C 抽取视觉配方 | 表面或布局一致，交互和业务归现有调用方 | 分段选中态、首页与信息页的链接反馈 |
| D 保留工具专属 | 专业工作流需要自己的构图、输入或状态 | QR 容错竖条、音频波形、SVG 缩放窗口 |
| E 遗留候选 | 明确没有活动引用后方可清理 | 局部旧类及无工具调用的包装，逐个核对测试与动态引用 |

## Chromium 视觉联系表

从本仓库 Global DEV 的 `http://127.0.0.1:4322/tools/` 进入。29 个页面的 DOM 确认英文、Light、1280 × 900 CSS 视口，文档宽度为 1280。截图接口输出的桌面 JPEG 是 1248 × 900，最外侧边缘以 DOM 数据为准。补拍窄屏的 DOM 与 JPEG 均为 390 × 844。文件型工具的基础图按默认入口拍摄，其他工具采用内置例子或当前默认值。归档保留原始 JPEG，联系表仅等比缩放并附名称。

| 联系表 | 范围 |
| --- | --- |
| `.local/frontend-governance/desktop-01-10.jpg` | 图片转换、裁切、取色、压缩、漫画、水印、EXIF、PDF 三工具 |
| `.local/frontend-governance/desktop-11-20.jpg` | ZIP、重命名、哈希、文本系列、JSON、URL、时间戳和二维码 |
| `.local/frontend-governance/desktop-21-29.jpg` | 配色对比、音频、Markdown、视频、CSV、代码分享图、SVG、Regex 和 UUID |

`desktop.json` 将所有原图、页面标题及视口关联起来。二维码、代码分享图及 SVG 使用同一轮的已生成预览替换早期加载帧。JSON、Markdown、CSV 和 Regex 的基础图可见早期计算或编辑器初始化，Regex 的内置示例另在浮层图中可见。Audio 和 Video 的基础图为等待文件导入状态。

### 交互补拍

| 证据 | 所见与可复现动作 |
| --- | --- |
| `interactions-1.jpg` | 图片转换点 Advanced 后可见 Slider 和字段，导入 `tests/fixtures/images/static.jpg` 显示排队文件。点 Convert all 后，390px 图可见 Ready 文件行、原图与输出及下载入口。SVG 打开 Rasterize 内置样本对照浅色与深色棋盘格。UUID 从 Quick 切至 Advanced 抓到真实懒加载，占位图用于说明过渡。 |
| `interactions-2.jpg` | 二维码打开 Content type，再选择 Event。桌面及 390px 显示同一真实编辑器。窄屏点开始时间的 Choose time，可见精确时间的背景焦点与边界禁用态。时间戳工具切到 Date to Timestamp 打开 Choose date，可见共享日历、选中日与键盘活动项。 |
| `interactions-3.jpg` | Regex 默认示例打开 Match options，显示 Checkbox、选中态和焦点。在 390px 将表达式改为 `(`，输入区出现错误标记。代码分享图显示已生成画布、Language Combobox、Export Popover，并补拍桌面与深色 390px。 |

本轮归档包含 29 张基础截图和 19 张已检查的补拍图。`details.json` 记录原图及状态，`controls.json` 保存实际计算尺寸。Converter 的桌面完成图和 QR 导出图未显示目标控件，未列入联系表。浏览器随后未获准继续访问 `127.0.0.1:4322`。音频导入合成 WAV 后 DOM 显示 `Reading audio`，未取得波形截图。视频导入与 UUID Advanced 加载完成态未补拍。上述证据可复现控件位置和状态，键盘全流程、屏幕阅读器行为、真机和所有主题语言组合待对应迁移时定向复核。

## 复现与验证

1. 在基线或待比较提交运行 `pnpm dev`。从 Global 根站进入工具目录，设定 Light、英文及 1280 × 900 CSS 视口。等待工作区可交互并完成各工具默认预览，再保存页面截图。按交互表补拍，切换深色后确认实际外观，移动对照使用 390 × 844。
2. 从仓库根运行 `node scripts/audit-frontend-styles.mjs . .local/frontend-governance/style-scan.json`。报告覆盖跟踪样式的所有权候选、引文和计数。动态类、样式组合和运行态须读取调用点并在 Chromium 复核。
3. `.local/frontend-governance/style-dist-check.mjs` 读取现有双区正式产物，逐路由与 RC-B 样式映射对照。核对结果为 CN 58、Global 435 个工具页均匹配。`contact-sheets.py` 使用本机已安装的 Pillow 处理现有截图，工具应用不依赖它。

G1 建议先对照分段选中和字段动作这两条配方，再扩充现有 `/lab/ui/`。G2 按真实消费者迁移，G3 收敛当前规范入口并保留历史验收，G4 从迁移覆盖面验证实际外观及资源交付。G0 的源码结论和截图用于维护者确定具体抽取范围。[完整实施路线](convergence-plan.md)
