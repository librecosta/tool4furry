# V0.8-G2-F3 Native Elements & Essential Components

以 `ca4d213ada018` 为基线。原生反馈沿用 Soft Slate 和当前 Accent，新增组件按使用点导入。正式工具的 Registry、文件输出及工作区业务继续由原有模块管理。

## 原生视觉

[原生元素样式](../../../src/styles/_native-elements.scss)覆盖文本选择、光标、可读的占位文字、标准与 Chromium 自动填充、原生文件按钮、移动点击反馈、进度与用量颜色和 textarea 调整手柄。样式通过着色保留浏览器原生操作。目录隐藏重复的 WebKit 搜索清除装饰，并使用自己的可访问清除按钮。数字、日期、密码、文件选择和浏览器辅助工具保留原生能力。

CodeMirror 保留内部选区、专业前景色及编辑行为，Markdown 原样导出样式表沿用原文件。标准色彩下可见填充与键盘焦点分别表示不同状态。强制色彩下保留系统焦点、必要边界与原生滚动回退。FileDropzone 的 2px 功能性虚线及 F2 共用滚动条继续生效。

## 八个组件族

| 组件族 | 源码与真实示例 | 正式消费 |
| --- | --- | --- |
| Switch | [SwitchField](../../../src/ui/SwitchField.tsx) 用于即时设置，`#selection` | Gallery 示例 |
| Radio Group | [RadioGroupField](../../../src/ui/RadioGroupField.tsx) 区分纵向、横向和禁用选项，`#selection` | Gallery 示例，专业单选保留现有实现 |
| Combobox | [ComboboxField](../../../src/ui/ComboboxField.tsx) 查询独立于已选值，`#combobox` | Gallery 示例 |
| Accordion / Collapsible | [Disclosure](../../../src/ui/Disclosure.tsx) 受控展开并保留草稿，`#disclosure` | Gallery 示例，站点 FAQ 仍用原生披露 |
| Dropdown / Context Menu | [ActionMenu](../../../src/ui/ActionMenu.tsx) 与 [菜单样式](../../../src/styles/menu.module.scss)，`#menus` | Markdown 使用共享菜单项、分隔线与视觉配方 |
| Progress / Meter | [Progress](../../../src/ui/Progress.tsx) 用于任务，[Meter](../../../src/ui/Meter.tsx) 用于已知度量，`#feedback` | FileTaskList、File Hash 使用共享紧凑进度，Meter 由 Gallery 展示 |
| Skeleton / Spinner | [Skeleton](../../../src/ui/Skeleton.tsx) 支持文字、矩形与圆形，[Spinner](../../../src/ui/Spinner.tsx) 支持两种规格，`#feedback` | Button 加载使用 Spinner，Skeleton 由 Gallery 展示 |
| Empty State / Inline Alert | [EmptyState](../../../src/ui/EmptyState.tsx) 可组合实际动作，[InlineAlert](../../../src/ui/InlineAlert.tsx) 使用独立状态色及可选公告，`#feedback` | Gallery 示例 |

Combobox 的原型以用户修订说明为准。搜索输入复用字段配方，亮色浮层中使用中性填充，只有强制色彩下保留可辨识焦点。菜单通用样式使用填充区分普通悬停与高亮，键盘仍有独立指示，强制色彩使用系统边界。Context Menu 只绑定演示区域并有可见按钮入口。工具文件队列沿用 80 × 3 px 进度布局，未知进度保持不确定语义。

## Gallery 与组件目录

`/lab/ui/` 保留双栏布局及既有 Hash，新增 `#iconography`、`#native`、`#menus`、`#combobox`、`#disclosure` 和 `#catalog`。在 Tokens 选择的实验强调色可跨 Gallery 分类预览，离开 Gallery 时恢复 Lavender，原有网站外观偏好继续由站点管理。

[组件目录](../../../src/lab/GalleryCatalog.tsx)的 Available 条目链接真实组件示例。Planned 有 26 项，按 Inputs、Actions、Data Display、Navigation、Overlays 和 Patterns 记录用途及实际参考。已有 ZIP / JSON 树、工具目录分页与 Canvas Sheet 的项目明确写出参考来源。规划内容以静态说明呈现。

## 工程检查

- `pnpm check` 通过，759 个文件无错误、警告或提示。
- `pnpm i18n:check` 通过。17 个地区语言投影各 2,807 条消息，零英文回退。新增 Gallery 内容采用中英文。
- 18 个定向测试文件共 141 项通过，覆盖共享选择、披露、菜单、进度、文件、主题与工作台。
- `pnpm build:cn` 与 `pnpm build:global` 通过，构建守卫分别核对 68 与 510 个正式 URL。
- 构建守卫检查 Lab 路径、客户端模块、实验 Accent 和生产工具样式。`FileTaskList` 与 Progress 共用样式块，首屏样式只投影到 EXIF、文件哈希、图片压缩、图片转换、图片裁剪与缩放五个实际消费者。

## Chromium 验收

- Gallery 17 个 Hash 区域均通过 1280px 浅色、390px 深色减少动效、1280px 深色强制色彩验收。验证 Ocean 跨分类继承及离开后恢复 Lavender，控制台与资源请求无应用错误。
- 用实际浏览器自动填充、中文输入法组合及提交、键盘单选与开关、菜单与嵌套 Select 的焦点恢复，以及折叠草稿验证真实交互。Combobox 搜索框 0px 装饰边框，列表使用 6px 共享滚动条。反馈示例验证实测与不确定进度、暂停动效和状态公告。FileDropzone 保留 2px 功能性虚线，26 个 Planned 条目以文本呈现。
- 双区正式目录完成搜索与清除操作。首页无 Gallery 水合入口，`/lab/ui/` 返回 404，正常浏览不请求 Gallery 资源。
- 双区正式 Markdown 菜单验证键盘焦点、Escape、无装饰外框，以及实测生成的 524 字节 Markdown 文件。双区文件哈希用 8 MiB 本地样例验证实测任务进度、80 × 3 px 轨道、独立 MD5 比对及 51 字节校验文本下载。
- 国内正式产物完成图片转换下载并校验 80 × 48 PNG，标准二维码与 Wi-Fi 二维码完成下载与解码。文件及内容均为合成测试数据。
- 截图、步骤及样例位于 `.local/frontend-governance/g2-f3/`，代表截图包括 `combobox-1280-regular-light.png`、`feedback-390-dark.png` 和 `catalog-1280-regular-light.png`。移动端与强制色彩使用 Chromium 模拟；其他浏览器继续采用 CSS 与原生视觉回退。

## 提交与 CI

- 提交由 `git log -1 --format=%H -- docs/evidence/g2-f3/README.md` 定位。实际 CI 结论见该提交对应的 [develop CI](https://github.com/librecosta/tool4furry/actions/workflows/ci.yml?query=branch%3Adevelop)。
