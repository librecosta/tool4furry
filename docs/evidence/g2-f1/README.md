# V0.8-G2-F1 Borderless Controls & Canvas Refinement

对照 `0f0e750be3c1` 与真实 Gallery、Canvas Demo 和正式工具。现有品牌主题、控件尺寸、布局、操作及文件交付继续沿用。

## 公共样式

- [公共控件](../../../src/ui/controls.module.scss)给 Secondary 使用中性填充，Primary 和 Danger 保留既有主操作色，Ghost 保持轻量反馈，Field 与当前输入表面一致。Selected 使用 Lavender 填充和强调前景。普通边框只以透明占位保留盒模型，按下位移、禁用与 Loading 继续使用 Button 的现有实现。
- [字段表面配方](../../../src/styles/_field-surface.scss)服务 TextField、TextAreaField、NumberStepper、日期时间、目录搜索及跳页输入等真实消费者。编辑使用底色反馈，错误使用危险色淡底并保留关联提示。浅色浮层使用中性底色，深色浮层沿用较深输入底。精确时间的秒级分段保留 420 ms 背景动效和 Reduced Motion。
- Button 与图标动作保留键盘焦点。可编辑字段用填充反馈呈现标准主题焦点，在 Chromium 的 `forced-colors` 特殊模式仍通过系统颜色提供边界与焦点指示。Checkbox、Radio、Slider Thumb、拖放边界和功能分隔线仍保留。
- 清理图片转换格式卡、导入操作、图片裁切颜色输入、取色与 Color Contrast 的额外描边，并将水印色盘接入共享浮层表面。代码分享图预设使用填充选中，Regex 普通文本框使用共享焦点。UUID 专业 Tabs、二维码样式、裁切选区、Canvas 实际对象选框与站点链接动效继续由各自所有者维护。

## Canvas Demo

Select、Mark 和 Reset 复用 Ghost 的轻量表面。参数入口、工具栏和底栏透过层次区分，卡片选中由 Lavender 底色、文字和状态呈现。点阵、画布尺寸、桌面面板、窄屏 Sheet、焦点恢复及面板内部分隔线均保留。WorkbenchShell 的浮动 Canvas 分支当前服务 DEV Canvas Demo，正式创意工具的工作区由各工具维护。

## Gallery 与 Canvas 浏览器验收

重启固定端口的 DEV 服务后，用 Chromium 158 验证 1280 px 和 390 px 的浅色、深色四组场景。Gallery 的 Motion、Buttons、Inputs、Color、Overlays、Files、Feedback 均实际操作。检查包括 Secondary 悬停和按下、按钮 Loading、无效与禁用输入、年份跳转、时间分段提交、嵌套浮层两级 Escape、文件任务重试、TXT 实际下载与 Toast。强制色彩模式下的输入边界、虚线错误和键盘焦点均可见。

Canvas 用鼠标选择时卡片和画布均无轮廓，卡片尺寸保持。键盘导航时只在画布上显示焦点。标记计数、桌面参数面板、手机视口模态 Sheet、值更新、Escape 焦点恢复及 Reset 均通过。前后截图和实测记录保存在 `.local/frontend-governance/g2-f1/`。代表截图包括 `after/gallery-inputs-1280-light.png`、`after/canvas-selected-pointer-1280-light.png`、`after/canvas-parameters-390-dark.png` 与 `after/gallery-forced-colors.png`。浏览器范围为 Chromium 桌面与手机模拟视口。

## 正式工具浏览器回归

使用 Chromium 158 的 1280 px 浅色及 390 px 深色视口，在 CN 和 Global 的正式静态产物中打开图片转换、ZIP 管理、时间戳、色彩对比、二维码、代码分享图和 UUID，完成 28 组页面检查和四组目录搜索与清除。Global 与基线对照的 402 个可见控件宽高一致。

六项实际操作在 Global 的 1280 px 深色与 390 px 浅色各回归一次，包括图片转换 PNG、ZIP 创建与提取并核对源字节、时间戳 ISO 文本复制、二维码网址及 Wi-Fi PNG 解码与 UTF-8 字节核对、代码分享图 PNG、UUID TXT。时间戳组件另验证无效日期和年份、月日键盘选择、分段校验及毫秒提交。每区另做十组样式及操作检查，涵盖选中格式、颜色校验、取色 HEX、图片水印色盘、键盘调色、Escape 返回焦点，以及代码分享图预设。对照图和原始数据位于 `.local/frontend-governance/g2-f1/` 的 `before/`、`after/` 和 `after-cn/`。

## 浅色按钮复核

Chromium 遍历 29 款工具的初始工作区，并加载样本文件复查 ZIP、批量重命名及文件哈希。问题中的浅灰面板为 `#edeff2`，按钮原填充 `#e9ecef` 与它过于接近。共享卡片和设置面板为次要按钮提供纯白填充，悬停和按下使用很浅的 Lavender 过渡。页面底色上的按钮及白底浮层使用柔和中性色。ZIP、文件哈希、批量重命名和 PDF 家族的常规次要动作统一走公共状态样式。

共享文件预览的 Zoom 选择器使用浮层内的字段表面。SVG 转换及代码分享图的选中项沿用 Lavender，并同步前景颜色以保持文字对比。截图和量测保存在 `.local/frontend-governance/g2-f1/secondary-contrast/`。

## 工程检查

- `pnpm check` 通过，738 个文件，0 错误、0 警告、0 提示。
- `pnpm i18n:check` 通过，17 个地区语言投影各 2,807 条消息，零英文回退。
- 15 组定向测试共 182 项通过，覆盖公共控件、日期及时间、工作区、对比度、目录与代表工具。生产样式专项 10 份测试共 127 项通过，与前一批部分重叠。
- `pnpm build:cn` 与 `pnpm build:global` 通过，CN 为 68 条正式发现 URL，Global 为 510 条。两区 493 个工具详情页的样式归属无差异，正式产物的 Lab 与 Gallery 隔离检查通过。
- 首轮 CI 的样式契约检测到新增主题变量未列入断言、字段表面上下文变量误用主题前缀。修正后保留原有 67 个主题值的哈希断言，并分别校验新增值及局部变量。三份样式、主题和对比度定向测试共 30 项通过。[首轮 CI](https://github.com/librecosta/tool4furry/actions/runs/46673941777)
- 浅色复核后的样式与对比度定向测试 30 项通过，ZIP、批量重命名、文件哈希、PDF 及表单布局定向测试另外 48 项通过。

提交通过 `git log -1 --format=%H -- docs/evidence/g2-f1/README.md` 定位。实际运行结论见对应提交的 [GitHub Actions CI](https://github.com/librecosta/tool4furry/actions/workflows/ci.yml?query=branch%3Adevelop)。
