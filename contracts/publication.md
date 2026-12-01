# 发布与地区契约

## 源码资格与正式产物

| 概念 | 含义 |
| --- | --- |
| Draft | 本地区在 DEV 中可访问的开发工具，与正式路由和私有资源隔离 |
| Published | 参与登记地区正式构建的源码资格 |
| 正式构建 | 为指定地区生成可独立托管的静态产物 |
| 实际部署 | 将产物发布到托管环境的独立操作，需要明确授权 |

RC-A 起，29 款工具均取得 CN / Global Published 源码资格，Draft 为零。CN 提供简体中文和英文。I18N-F 起，Global 提供十五种语言，完整清单见 [地区与语言契约](../docs/research/i18n/locale-region-contract.md#注册信息)。两地区尚未生产部署。

| 正式产物 | CN | Global |
| --- | ---: | ---: |
| 语言 | 2 | 15 |
| 工具 | 29 | 29 |
| 静态工具详情页 | 58 | 435 |
| 正式发现 URL | 68 | 510 |

发现 URL 包含首页、目录、关于、隐私及条款，排除 404。实际产物数量由 Registry 和地区语言资格计算。

[L1 / L2 / L3](../AGENTS.md#mvp-beta-release-policy) 规定按变更范围执行验证并据实记录。Beta 以核心流程、真实输出、必要工程检查及维护者的产品决定为基础。核心流程失效、数据损坏、安全和隐私问题优先解决。验证证据保留实际结果，普通 UI、艺术风格及兼容性限制可进入持续改进。各工具的既有证据见 [文档索引](../docs/README.md) 和 [V0.8 通用工具记录](../docs/general-toolbox-v0.8.md)。

## 工具及语言资格来源

- [工具 Registry](../src/tools/registry.ts) 的 `status + regions` 决定工具资格。开发可见本地区 Draft 和 Published，生产仅可见本地区 Published。[Registry 校验](../src/tools/validate-registry.ts) 核对 ID、Slug、分类、地区、内容及可用 Loader。
- [Astro/Vite 配置](../astro.config.mjs) 从 Registry [投影](../src/tools/build-availability.ts) 每个工具的 `import.meta.env.T4F_TOOL_<ID 大写、连字符转下划线>_AVAILABLE`。对应 [Loader](../src/tools/loaders.ts) 使用静态常量保护字面量动态导入。AST 校验将显式分支绑定到同一 ID，并检查缺失内容、缺 Loader 和未登记 Loader。工具无需额外发布开关。
- [Region Registry](../src/config/region.ts) 的 `publishedLocales` 决定正式语言，`targetLocales` 表达支持范围。默认语言属于正式语言，正式语言属于目标范围，ID、前缀及路径须有效且唯一。DEV 候选从目标范围扣除已正式语言得到，供真实开发预览。地区可以用 `SITE_LOCALE_PREVIEW` 做隔离候选构建，候选页面为 `noindex, nofollow` 并排除于正式资源与发现文件。
- 主要静态 SEO、目录及页面内容应有实质本地化。允许自然的英文技术术语和可追踪的 UI 回退，保留隐私、条款及实际功能的原有语义。日常译文更新沿用正常工程检查。语言资格与工具资格独立。[消息与回退契约](../docs/research/i18n/architecture-contract.md)
- 正式工具进入本地区路由、完整目录、可用的手工推荐及发现文件。显式精选从符合资格的工具中投影，数量随手工名单和可用性变化。
- QR 在 RC-A 按维护者决定发布，保留 SP1 与其他创意风格。维护者反馈实体手机可识读 SP1，B13-D2 的软件解码失败记录保留。预览验码是参考提示，下载继续校验实际交付文件及当前作品归属。[当前能力与历史证据](../docs/research/qr-creative-r2/README.md)

## 构建与部署隔离

- CN/Global 使用独立域名、缓存及 `dist/cn` / `dist/global`。同地区语言链接保留当前逻辑页面。工具路径使用稳定英文 slug，默认语言路径省略前缀。
- [PageKey/PageVariant 图](../src/site/page-variants.ts) 计算自指 canonical，并为 HTML 和 Sitemap 提供同一组 hreflang。Global 英文对应页承担 `x-default`。跨域替代只依据 [activeSnapshot](../src/config/alternate-publication.ts) 中已核验的可访问页面，目前保持未激活。构建使用固定快照。导航可回退至目录，搜索替代关系始终使用真实对应页。
- Draft、Lab、目录 Fixture、研究样品和私有 Worker/WASM 通过静态路由及实际依赖图隔离。专属资源经可分析的私有入口加载，共享资源随真实消费者交付。正式可索引页面驱动 Sitemap 与 llms.txt，robots 作为发现指引。
- `pnpm i18n:check` 检查语言配置、英文基准、译文参数和复数、有效静态内容、回退统计及生产投影。两区构建核对实际 HTML、发现文件、脚本策略、工具资源和共享模块归属。当前语言所需工具消息由 Astro 岛属性提供。完整字典与长篇 SEO 保留在构建侧。
- 托管启用 CSP 时，文档及媒体 Worker 需要 `worker-src 'self'`。媒体 Worker 与两个编码 Worker 的响应适用 `script-src 'self' 'wasm-unsafe-eval'`，以支持 WASM SIMD 能力探测。页面可使用行内脚本哈希。已有本地正式产物验证，托管实际响应头在部署时复核。
- 正式构建验证本地静态产物。部署、备案、DNS、CDN、搜索平台操作及生产分支合并需要相应明确授权。

验证入口见 [playbook](../.agents/playbook.md)、[正式产物守卫](../scripts/verify-build.mjs) 和 [ADR-0001](../docs/decisions/0001-static-regions-publication.md)。修改共用 Loader 或资格投影时，可按范围使用 `node scripts/verify-tool-fixture.mjs cn` / `global` 验证地区组合、Draft/Published 转换、缺失实现及 JS/CSS/Worker/WASM 的实际归属。夹具独立生成至仓库外的 `../.validation/multi-tool-*`。

## 构建图归属

- 固定 ToolRuntime 通过显式动态 Loader 到达工具入口，其静态依赖闭包不得包含工具实现。普通静态页面的增强脚本（含动态依赖）不得到达工具 Runtime 或实现；工具页仍只有一个 `client:load` 根。
- [专项夹具](../scripts/verify-tool-fixture.mjs) 使用 [测试专用探针](../tests/fixtures/build-graph.mjs) 记录 Vite 的输出模块、Chunk 导入及 CSS/资源信息；逐项核对工具 ID → 实际 Loader → 动态入口，不能仅靠资源总数判断 Loader 是否正确绑定。合法共享模块可以复用。
- Client 与 Worker 分别采集输出图；Worker URL 和 Worker 内的 WASM 引用必须与实际发出的文件对应。图与归属证据仅写在隔离验证目录，不进入真实配置或生产产物。它不替代浏览器执行、任意运行时拼接 URL 的追踪或移动端兼容验证。
- 专项反例先确认构建及原有静态守卫成功，再明确验证目标归属失败：提前静态引入 Published 实现、共享入口引入 Draft 依赖、互换两个 Published Loader（两套资源仍齐全）。保留升降级与地区私有资源排除检查，不关闭既有约束。
