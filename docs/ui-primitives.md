# V0.2-A — UI Primitives Foundation

> **当前接口 + 历史验收**：本页保留已补充的公共组件接口和 V0.2 起的原始记录；具体 Props/行为以 `src/ui/` 与组件测试为准。旧零脚本、零工具或版本/颜色描述仅属于当时阶段。当前布局/Provider 见 [工作区说明](workbench-appearance.md)，主题/脚本见 [站点说明](site-homepage.md)，验证采用 [L1/L2/L3](../AGENTS.md#mvp-beta-release-policy)，不将早期真机待办写成已通过。

`src/ui/` 提供 Tool4Furry 的公共视觉和交互原语，不持有工具参数、结果或算法。`UiProvider` 只在 `LabRuntime` / `ToolRuntime` 内挂载，Toast 队列属于该 React 树。首页仍是纯 Astro；多个 Island 不共享 Context。

## API

按文件直接导入所需组件，不需要全局组件注册。字段的 `hint`、`error` 是可选字符串，组件生成稳定 ID 并关联标签与反馈。错误留在字段旁，不用 Toast 代替。

| 文件 / 导出 | 契约 |
| --- | --- |
| `Button.tsx` / `Button` | 原生 button 属性和 ref；`variant`: primary/secondary/ghost/danger/field，`size`: sm/md；默认 type=button；disabled/loading 禁止操作，loading 保留文字占位与宽度 |
| `Button.tsx` / `IconButton` | 同上，必须提供 `label` 作为 aria-label，children 放图标 |
| `SegmentedControl.tsx` / `SegmentedControl` | 受控 value、items 与 onValueChange，使用可访问名称、aria-pressed 和原生按钮。支持 regular / compact、禁用整组或单项，以及文字或 ReactNode 选项。重复激活交给调用方决定，例如 QR 参数行忽略重复选中。 |
| `TextField.tsx` / `TextField`, `TextAreaField` | `value: string`、`onChange(value: string)`、label/hint/error/disabled/required；保留适用的原生输入属性 |
| `NumberStepper.tsx` / `NumberStepper` | 下划线数字输入及左右步进图标。受控 `value` / `onValueChange`，提供标签和加减按钮的可访问名称，可设置 min/max、步长、小数位和 locale。支持直接输入、方向键调整及 Enter 确认 |
| `SelectField.tsx` / `SelectField` | `value: string`、`onValueChange(string)`、`options: {value,label,disabled?}[]`、placeholder；空字符串表示未选；选项应使用非空唯一 value。触发器、菜单和选项统一无边框，悬停、键盘焦点及选中态由底色与选中勾区分。触发器和选项使用快速过渡，菜单使用短暂淡入淡出，遵循减少动态效果偏好。`appearance="quiet"` 使用面板底色 |
| `CheckboxField.tsx` / `CheckboxField` | `checked: boolean`、`onCheckedChange(boolean)`、label/hint/error/disabled/required |
| `SwitchField.tsx` / `SwitchField` | 用于立即生效的受控设置，提供开关语义、字段标签、说明、错误及禁用反馈 |
| `RadioGroupField.tsx` / `RadioGroupField` | 受控单选值、选项说明、单项与整组禁用，支持横向及纵向排列 |
| `ComboboxField.tsx` / `ComboboxField` | 静态选项的可搜索单选。查询独立于已选值，清空只删除查询，选值由真实选项确认。搜索框采用浮层中性填充 |
| `SliderField.tsx` / `SliderField` | 单值 `value: number`、`onValueChange(number)`、min/max/step、label/hint/error/disabled、可选 unit/name；默认 0–100、步长 1 |
| `Tooltip.tsx` / `Tooltip` | children 为可接收 props/ref 的按钮，content 为辅助提示；可选 open/onOpenChange；按钮仍需独立可访问名称 |
| `Disclosure.tsx` / `Accordion`、`Collapsible` | 受控展开。折叠保留内容实例及草稿，Accordion 支持单项或多项展开 |
| `ActionMenu.tsx` / `DropdownMenu`、`ContextMenu`、`MenuItem`、`MenuSeparator` | 可组合的动作菜单。Context Menu 限定区域，重要操作应另有可见入口 |
| `Progress.tsx`、`Meter.tsx` | `Progress` 表示任务，可省略未知进度。`Meter` 表示已知范围的度量，可按状态着色。文件任务使用 80 × 3 px 紧凑进度 |
| `Skeleton.tsx`、`Spinner.tsx` | 占位尺寸跟随布局，Spinner 可单独使用或由 Button 管理。减少动态效果下显示静态状态 |
| `EmptyState.tsx`、`InlineAlert.tsx` | 空态按场景组合标题、说明、图标和动作。Alert 使用独立状态色，可按需启用公告 |
| `ConfirmDialog.tsx` / `ConfirmDialog` | 必须提供受控 open/onOpenChange、trigger、title/description、confirmLabel/cancelLabel、onConfirm；可选 onCancel/danger/popupClassName。初始聚焦取消，只有确认按钮触发 onConfirm |
| `Toast.tsx` / `useToast` | `notify({type?,title,description?,id?,timeout?})` 返回 id；`close(id?)`；同 id 更新并刷新计时；type 为 info/success/warning/error |
| `UiProvider.tsx` / `UiProvider` | children + `labels`（通知区域、关闭与四类状态文案）；包裹 Base UI Tooltip/Toast Provider 与 ToastViewport |
| `FileTaskList.tsx` / `FileTaskList` | `label` + 受控 `items`：稳定 id、name、可选 media 槽位（44px，缺省回退 icon）、metadata/output、status/statusLabel、error 和 actions；状态为 validating/queued/processing/ready/stale/error，操作提供 label、回调或下载链接及禁用原因。两行紧凑布局、44px 操作区；不持有 File/Blob、Object URL 或媒体任务。 |
| `FilePreviewDialog.tsx` / `FilePreviewDialog` | 受控 open/onOpenChange、title、可选 description/toolbar、媒体 children、关闭/全屏/还原 labels 与可选 finalFocus 回调。负责模态、焦点、滚动锁定、Fullscreen API（不可用时最大化）及清理；仅打开时挂载 children，不持有文件、URL 或媒体变换。 |

B3-B1：`FileTaskList` 的 processing 行在第二行右侧显示 80px 不确定进度；可选 `progress` 为工具实际测得的 0–1 数值，未提供时不宣称百分比。queued/ready/error 不显示进度，错误替代元信息以保持行高；减少动态效果时使用静止条。`FilePreviewDialog.toolbar` 位于桌面顶部中间，左侧身份、右侧关闭/全屏；窄屏工具栏换行，关闭入口始终保留在首行。

B3-B2：列表也可接受 `children`，配合导出的纯展示 `FileTaskRow item={...}` 使用，让工具按稳定任务 ID 挂载自己的资源所有者。原有 `items` API 不变；列表和行仍不持有 File/Blob、URL 或业务状态。

例如工具内部直接使用 `TextField value={name} onChange={setName} label={t.name}`。工具已位于 ToolRuntime 的 Provider 内，通过 `useToast().notify({type:'success', title:t.saved})` 反馈；不要再在 SiteLayout 或 WorkbenchShell 添加 Provider。

Converter 导入区使用 `FileDropzone` 默认中性色，不启用可选的 `accent="slate"`；`SliderField accent="lavender"` 只强调已选进度与 Thumb 边界。默认调用、禁用灰阶及错误语义不变，不添加拖放监听或业务状态。

`Button` 使用 variant / size / className 和原生属性。工具局部类位于 t4f-tools 层，公共控件与组件分别位于 t4f-controls / t4f-ui。普通控件以填充区分状态，浅灰面板的 Secondary 使用近白表面，白底浮层中的字段使用柔和中性色。键盘焦点与禁用状态保留各自反馈。

## 颜色、功能边界与滚动

[主题 Token](../src/styles/tokens.scss)统一映射 Soft Slate 表面、文字和默认 Lavender。共享组件消费 `--t4f-action`、`--t4f-accent`、`--t4f-control-selected` 等语义变量。成功、提示、警告和危险各有前景及淡色表面，危险按钮另有独立操作色。品牌橙及工具作品、代码高亮与专业数据颜色由实际所有者维护。

`FileDropzone` 拥有自身的 2px 功能性虚线，拖入时使用当前 Accent，键盘焦点及强制色彩使用相应的可访问反馈。Checkbox、Slider、专业裁切线和画布选区也保留各自的功能边界。

[共享滚动条](../src/styles/_scrollbars.scss)为内部滚动区提供原生圆润滑块、透明轨道和中性色反馈，兼容标准属性及 Chromium 的细轨道。根文档滚动仍由现有 DocumentScrollDock 呈现。画廊 `/lab/ui/#tokens` 可读取实际色值并临时切换五种强调色，`/lab/ui/#inputs` 可操作实际纵横滚动示例。实现和验收见 [G2-F2](evidence/g2-f2/README.md)。

[原生元素配方](../src/styles/_native-elements.scss)管理文本选中、插入光标、占位文字、自动填充和多行字段调整手柄。工具目录的搜索框使用自己的可访问清除按钮，其他输入保留原生辅助功能。CodeMirror 沿用自身的选区和代码高亮，Markdown 文件导出使用原样式表。

## DEV UI Gallery

运行 `pnpm dev`，从 CN 或 Global 的 `/lab/ui/` 访问。Gallery 通过站点主题开关切换外观，左侧分类定位到实际示例，可用 `/lab/ui/#selection`、`/lab/ui/#overlays` 等地址分享当前展示区。示例包含真实交互、源码入口、最小用法及生产消费者。文件示例使用本地合成文件，也可进入 `/lab/files/`，工作区示例沿用 Form、Batch 和 Canvas Lab。

- 切换编辑模式或参数档位时使用 `SegmentedControl`。ZIP 管理使用默认规格，CSV / JSON 转换使用紧凑规格与 `buttonFeedback`，后者保留公共 Button 的按下反馈。需要专业排布及选中视觉时，可以使用 `unstyled` 和局部类，例如 UUID 的紧凑参数组选项。
- 独立内容面板使用 Base UI Tabs，表单互斥值使用 RadioGroup。二维码工作台和漫画归档格式分别复用 `selection.module.scss` 的基础视觉，并沿用各自的面板或单选键盘交互。
- SVG Converter 和 Code Image Generator 的输入旁动作使用 `variant="field"`。它提供轻量字段表面、Lavender 选中反馈与原有 Button 状态。
- 面板、区标题、字段间距和换行操作区可使用 [Workbench Sass 配方](../src/styles/_workbench-recipes.scss)。浮层的表面配方由 [overlay-surface](../src/styles/_overlay-surface.scss) 提供，定位、尺寸、边框及焦点留在各组件。
- 四款工具复用 [共享色盘](../src/ui/color-picker/HexColorPicker.tsx)。工具负责色块入口、HEX 编辑及颜色提交。完整 [react-colorful MIT 通知](../src/ui/color-picker/react-colorful.NOTICE.txt) 随实际消费者交付。
- 图像工具通用的导出说明、行状态及设置排布由 [图像工作区样式](../src/tools/image/image-workbench.module.scss) 提供，图片转换的质量控件及具体工具的构图保留局部规则。

Gallery 使用现有 DEV Lab 路由与资源隔离。键盘、主题及资源验证见 [G1 验收](evidence/g1/README.md)及 [G2 验收](evidence/g2/README.md)。

`#native`、`#combobox`、`#menus`、`#disclosure` 与 `#catalog` 补充原生反馈、搜索选择、菜单、折叠和组件发现。实验 Accent 可在同一次 Gallery 浏览中跨分类预览，离开 Gallery 恢复 Lavender。组件目录的 Planned 以正文记录场景和可复用基础。详见 [G2-F3 验收](evidence/g2-f3/README.md)。

## 实现边界与版本差异

沿用已锁定的 Base UI 1.8.0、React 19.3.0 和 Astro 7.3.8，无运行依赖升级。Button/Input 使用原生语义；Select、Checkbox、Slider、Tooltip、AlertDialog、Toast 使用 Base UI，键盘导航、焦点约束、返回焦点和通知计时均由库管理。

Base UI 1.8 的禁用 Select 项可被方向键聚焦以供发现，但不能确认选中；测试验证这一实际行为。其 Tooltip 是视觉辅助标签，不自动赋予 ARIA tooltip 角色；测试用焦点触发后可见内容验证，触发按钮另有名字，必要信息放正文或可点击反馈。参见 [Select](https://base-ui.com/react/components/select)、[Tooltip 使用规则](https://base-ui.com/react/components/tooltip)、[Toast](https://base-ui.com/react/components/toast)、[AlertDialog](https://base-ui.com/react/components/alert-dialog)。

ConfirmDialog 的 Backdrop 使用 `forceRender`，保证位于 Workbench 的 Dialog 上下文中仍有独立模态遮罩。WorkbenchShell 只把原有遮罩颜色和层级改为语义 Token，没有改变参数 Portal 宿主、keepMounted 或面板状态结构。

样式复用 `controls.module.scss` 的按钮/输入视觉，组件局部 SCSS Module 管理状态和布局；主题来自 tokens.scss。按钮保持至少 44px 触达高度，Slider 的轨道交互区为 44px。loading 图标在 reduced-motion 下停止旋转；沿用 Canvas 原有 Motion/useReducedMotion，其余弹层不增加动画。

## 弹层与通知

层级 Token：Toast 15 → Bottom Sheet 遮罩 20 / 面板 30 → ConfirmDialog 50 → Select 60 → Tooltip 70。Select 使用 body Portal，避开面板 overflow，宽度跟随 trigger，留碰撞边距。ConfirmDialog 限制视口高度并允许内部滚动。

Toast 位于视口上方中央（16px + safe-area），四种通知使用独立的状态底色和图标前景，标题与说明仍使用常规文字层次。按内容收缩，最大宽度 440px，窄屏两边留 16px；区域高度限制为 36dvh / 320px 并可滚动，层级仍低于模态面板。Base UI `limit=3`；超限项隐藏，库继续管理生命周期。success 默认 2.4 秒、无显式 id 时复用成功提示槽以避免连续复制堆叠；info/warning 默认 5 秒，error 8 秒且保持高优先级，允许逐条覆盖（0 表示不自动关闭）。200ms 透明度/轻位移进入退出，Reduced Motion 为 0ms。悬停、键盘阅读和窗口失焦的暂停/恢复由 Base UI 管理，提供手动关闭，不加绕过暂停的计时器或另建 live region；需要用户处理的错误继续留在对应控件附近。

复合单选组将隐藏输入的 `:focus-visible` 投影到可见标签（`:has(input:focus-visible)`），不能用 `:focus-within` 轮廓表示 Selected。主动聚焦的画布显式复用 `controls.workspaceFocus` 与 `data-pointer-focus`，指针交互不绘制外框，键盘进入/操作恢复一层轮廓。同一属性的默认态和伪类使用一致的 outline longhand，避免 shorthand/longhand 分层让键盘样式失效；全局 `:focus-visible` 仍是其他控件的基础回退。详见 [兼容性契约](../contracts/compatibility.md)。

## 验收

开发访问 `/lab/ui`：按钮点击反馈与 loading、名称清空校验、多行备注、三种可选配色及禁用项、布尔值和数值展示、Tooltip、取消/确认计数、四类通知。画廊只由已有 `[mode].astro` 开发路径加载，生产不生成独立 UI Lab 页面。

2026-10-09 在 Windows / 内置 Chromium 做了视口模拟：

- 1440×900 与 768×1024：UI 布局正常，无横向溢出；Tooltip 键盘聚焦显示。
- 375×812：Select 键盘选择、Checkbox 空格、Slider 方向键改变受控值；确认框初始聚焦取消，Shift+Tab 留在弹窗，Escape 返回触发按钮。通知至多三条，位于顶部。
- 812×375：确认框操作可达；Canvas 参数可内部滚动，Select 弹层不被裁剪。
- Canvas 的 375→768→1440 切换保留名称、颜色和大小；第一次 Escape 关 Select，第二次关闭参数，焦点依次返回。
- Form 得到 `✦ FURRY`；Batch 新增 WEBP、两次推进显示 `2 / 2`，均无手机横向溢出。

StyleX Gate：临时 React 页面中按钮 padding 从 14px 热改为 15px，浏览器直接更新且输入保持 `HMR-kept`；静态 HTML 有控件及编译类名，独立 CSS 中有对应规则。验证后移除临时页；Astro 配置未修改。

Vitest 保留旧 Demo 断言，新增受控值/ARIA、键盘、disabled/loading、确认取消、Tooltip、Toast 限制/去重/手动关闭/焦点与悬停计时测试。每次 `build:cn/global` 都自动检查零 Lab/Demo、首页零 script/astro-island、语言和提取 CSS。

本轮实际执行：`pnpm install --frozen-lockfile` 成功；`pnpm check` 为 0 errors / 0 warnings / 0 hints；`pnpm test` 为 3 文件、23 项通过；`pnpm build:cn` 和 `pnpm build:global` 均通过，每地区各输出首页与 404 两页，隔离及 CSS 验收通过。完成构建后冷启动 `/lab/ui`，文字、三选一与按钮 Toast 正常，控制台无错误或警告。

仍需真机人工复核 iOS Safari / Android Chrome 的软键盘、动态地址栏、安全区、触摸拖动和屏幕阅读器读序；浏览器视口模拟不代表这些已通过。系统 reduced-motion 真机体验也需复核。

没有实现 V0.2-B 的 ScrollDock、FileDropzone、TimePicker，未做真实工具、后端、品牌改版或部署。
