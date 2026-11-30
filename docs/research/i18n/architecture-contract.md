# 翻译架构与英文回退契约

本文件冻结 I18N-B 的实现边界。当前代码仍使用 `Locale = 'zh' | 'en'`，`messages` 的 Key 来自中文对象形状，工具实例通过 `ToolProps` 获取地区和语言。现有现场记录见[源码审计](source-audit.md)。路线、发布与资源见[实施计划](implementation-plan.md)、[地区语言契约](locale-region-contract.md)和[字体与资源](typography-resources.md)。

## 选型

| 方案 | 可借用能力 | 对本仓库的影响 |
| --- | --- | --- |
| 小型 TypeScript 消息解析器 + 原生 Intl | 编译期 Key 和参数、受限插值、基于 `Intl.PluralRules` 的复数、精确 fallback 来源 | 可在 Astro 构建和 React 共用同一语义。资源投影和校验由自己的构建流程控制，成本是维护小型格式、诊断和测试。 |
| i18next | 命名空间、资源拆分、类型化 API、缺失 Key 处理、语言与方言回退 | 成熟可用。需要限定其默认回退规则，再加本仓库的正式资格、SEO、意图保留及诊断统计，React Provider 也只能在既有工具根。 |
| FormatJS / ICU | 丰富的复数、ordinal、select、日期数字和富消息语义 | 在需要嵌套语法、成熟翻译平台交换格式或复杂富文本时有优势。应用仍需单独设计发布投影和受限渲染，导入体积和编译开销要以真实包构建测量。 |
| Astro i18n 路由 | 默认语言前缀、路径助手及框架 i18n 配置 | 是路由选项。当前 Astro 的 `getStaticPaths` 已支持两域不同默认语言。采用框架配置仍需 Tool4Furry 的可见性和跨域对应图，且要验证避免默认语言重定向或重复产物。 |

**I18N-B 采用第一项，保留当前 Astro 静态路径生成。** 使用已有 TypeScript 和可单测的共享解析器，加原生 Intl。先覆盖当前简单消息、命名参数和基数复数。出现经自然语言审阅确认的嵌套或语言功能需求时，再用同一组中英文工具样本比较成熟库的压缩后客户端字节、构建代价、类型和翻译工作流，然后决定是否替换解析器。已有依赖和 Route/Loader 入口足以启动 I18N-B。 [i18next 命名空间](https://www.i18next.com/principles/namespaces) · [i18next 回退](https://www.i18next.com/principles/fallback) · [FormatJS ICU](https://formatjs.github.io/docs/core-concepts/icu-syntax/) · [Astro 国际化路由](https://docs.astro.build/en/guides/internationalization/) · [ECMA‑402 Intl](https://tc39.es/ecma402/)

## 消息定义及消费

- 英文基准描述符声明稳定 Key、参数类型、源默认文本和可选编辑注释。参数为受支持的原子类型和受控格式选项，同一 Key 不能在不同调用点要求不同参数。
- 字典按所有权组织。建议初始领域为 `site.shell`、`site.home`、`site.catalog`、`ui`、`ui.dateTime`、`creativeAssets`、各工具 ID 对应的工作区消息和各工具公开短文案。共享错误放在已实际复用的模块，同义词只有语境一致时合并。站点法务和 SEO 为结构化静态内容，沿用稳定字段和段落标识。
- 运行时消息支持普通字符串和声明选择字段的 cardinal plural，伴随命名占位符 `{name}`。语法只识别已声明参数。普通花括号采用编译器指定的字面写法，由测试锁定。复数至少有 `other`，目标语言可提交其所需类别，`Intl.PluralRules(messageLocale).select(count)` 决定分支并回退该条的 `other`。各类别中重复显示数值允许，选择用的 `count` 仍是原始数值。空文案、无效语法及不合法分支拒绝。依 Intl 的语言规则测试 0、1、2 和小数，例如日语走 other、英语使用 one 与 other。
- 字典只产出安全文本或有界结构。例如带链接的句子用显式组件插槽，受支持的富文案能力由调用者定义。Astro 和 React 各自转义插值，业务值通过参数传入，别把 HTML、URL、CSS 或 SVG 片段当作可翻译且可执行的消息。SEO 指南中的强调延续现有受控解析。
- 由英文描述符推导 `Key` 及 `ParamsByKey`。先在同一模块看见 Key 的消费者，可重命名和编辑。运行时动态 Key 用有限映射，例如 `workerErrorToKey[code]`，其全体可能 Key 必须可被审计。

```ts
// 契约示例。当前仓库尚未实现这些入口。
type ParamsByKey = {
  'export.download': undefined;
  'error.fileTooLarge': { maxSize: number };
  'qr.content.wifi.ssid': undefined;
  'ui.selection.count': { count: number };
};
type Key = keyof ParamsByKey;
type Translator = <K extends Key>(
  key: K, ...args: ParamsByKey[K] extends undefined ? [] : [ParamsByKey[K]]
) => string;

t('export.download');
t('error.fileTooLarge', { maxSize });
t('qr.content.wifi.ssid');
```

## 四种解析状态

| 构建归类 | 目标语言数据 | 页面使用的文本 |
| --- | --- | --- |
| Translated | 明确提交并通过校验的文本或变体 | 该译文。恰好与英文一样也可为审阅后的目标文本，不用字符串等式推断。 |
| Intentional English | 稳定 Key 标记 `intentionalEnglish`，附可审阅理由；可在术语表引用 | 英文基准及它的当前参数契约。英文变更触发复核。 |
| Fallback | 目标语言缺少该 Key | 英文基准。使用同一命名参数及英语复数规则。 |
| Missing Source | 英文描述符缺失、无效或引用不存在的源 Key | 构建或 CI 错误；修正后才生成可验收产物。 |

已提交但空白、插值名或类型错误、重复定义、无效复数属于错误，分别计数。正式构建不可用静默回退覆盖这些错误。DEV 对缺译、失配按 Locale/Key 每次会话去重诊断，一个可控的开发结果可用有效英文兜底。生产常规路径只渲染文本，未知外部错误或意外资源失败由当前工具错误边界用有效的本地化通用消息反馈。缺失清单作为构建审计结果留在 CI/本地，禁止写进公开页面、浏览器日志或遥测。标记及计数包含来源 ID，避免含用户值。

按 `region × locale × domain × toolId` 统计唯一基准 Key 的四类数量。英文基准单列总量与源错误，避免把英文完成率列为目标语言译文。统计插值错误、空文案、额外 Key、未登记消费者的 Key 和需法务审阅的字段单独列，不与四类成功结果相加。共享 Key 的站点总量只算一次，工具报告可列其共享依赖，不在站点总量重复计数。SEO 和 Registry 的结构化字段使用相同来源分类原则，各有独立必需字段规则。没有按百分比自动提升语言的规则。

## 发布投影与客户端加载

```text
Region + Locale + 工具 Registry → 构建时生产清单
    ├─ Astro 当前语种的短文案 / SEO / 法务 → 静态 HTML / 发现文件
    ├─ 导航与目录 → 当前语种的必要短文案、候选项 URL 与筛选索引
    └─ ToolRuntime 实例 → 当前语种公共控件投影
          → 已合资格当前工具的懒加载入口 + 当前语种解析后的工作区消息
```

I18N-B 在构建期解析单页所需消息。Astro 直接使用站点文案、SEO 和法务。目录把搜索、筛选和分页的交互消息写入对应 HTML 的数据属性。工具岛的属性传递精简后的外壳标签和当前语言、当前工具及必要共享领域的消息，工具代码沿用现有 `ToolRuntime` 与懒加载入口。已解析的英文回退与当前消息一同交付，无额外字典请求。Vite/Rollup 在浏览器和 Worker 模块图中禁止引用完整源字典，`verify-build.mjs` 比较实际 HTML 中的投影与构建期计算结果。

每个 `src/i18n/resources/` 模块的 `en` 提供类型化英文基准，`translations` 以 Locale ID 对应译文。新语种追加同一映射中的条目。`pnpm i18n:check .local/i18n-b/coverage.json` 可按地区、正式语言和消息归属输出四类计数，并为 Draft/DEV 资源单列报告。检查器以 TypeScript AST 跟踪常量 Key，Creative Asset Library 由真实素材 ID 补充动态消费者检查。统计口径为来源 Key，与前期双语调用点或完整编辑性文字条目数量不同。

套用到首页、正文、404、法务和目录时，静态 UI 保持 Astro，目录控制器只接收本语种短文案、稳定 ID/别名和必要筛选数据。客户端资源绑定 `region + locale + toolId`，存在版本不一致时由正常静态导航取得一致版本。语言选择通过完整导航，保留现有工具状态边界，无跨页用户文件/密码或作品数据。主题和响应式不重建编辑器或工具。

## 业务错误、Intl 与视觉输出

- 将 `LocalError(zh, en)` 和 Worker 内人类字符串逐步迁成稳定 error code 加已验证参数以及现有 job/request ID。在 UI 按类型映射消息，取消/过期/能力缺失的语义保留。第三方具体错误仅在开发诊断用有界技术细节，面向用户使用可操作的本地化错误。协议代码、文件格式和错误分类独立于译文。
- 日期、普通数字、单位展示、基数复数和本地化排序使用 `Intl.DateTimeFormat`、`NumberFormat`、`PluralRules`、`Collator` 等原生接口。Locale 与 `timeZone` 是独立输入。统一格式化缓存限当前资源和选项，不随着用户输入无限增长。
- QR 日历 UTC、时间戳工具输入、JSON 数字、CSV 序列化、文件名等机器值继续遵守既有编码契约。可读展示格式不得回写底层数据或改变日期解析。需要浏览器时区的展示留在客户端，构建期/浏览器均确定的文本显式传入同一个时区以避免水合不一致。
- a11y 名称、状态通知、Toast、Tooltip 和用户可见 Canvas/SVG 标签同样走有所有者的消息。用户生成内容、文件名、原样第三方许可、英文示例和技术标识作为原值展示。已知英文回退整段可为相应 DOM 元素标 `lang="en"`，页面根语言和 SEO 由该页面保持。
- 布局问题优先通过文本换行、合理的最小内联尺寸和既有组件插槽解决。目录查询的 Locale 归一化与 CJK 搜索质量须独立验证，别改变英文工具 slug、分页、工具筛选 ID 或用户输入。

## 实现验收线

在类型检查中验证每个 Key 的参数和来源。加编译测试覆盖插值重排、多次占位、特殊字符、错误分支及回退的数字和复数。验证 Astro 静态 HTML 与 React UI 由一致投影读取，资源失败和多工具切换可恢复。双地区产物断言未发布语言、Draft 专属资源、全语言字典及长 SEO 文案不会出现在公共客户端入口。现有工具回归须覆盖各主要工作区类别、Worker 状态、实际文件和移动端文本边界。详细阶段见[实施计划](implementation-plan.md)。
