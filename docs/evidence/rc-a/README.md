# V0.8-RC-A · 发布资格简化与精选调整

## 产品决定

| 正式产物 | CN | Global |
| --- | ---: | ---: |
| 语言 | 2 | 9 |
| 工具 | 29 | 29 |
| 工具详情页 | 58 | 261 |
| 发现 URL | 68 | 306 |

总计 29 Published、0 Draft。二维码在两区使用现有标准及创意工作区，保留 SP1 和全部现有预设。维护者提供了 SP1 构成派实体手机扫码成功的结果。B13-D2 中 jsQR 与 ZXing-C++ 未读回部分艺术样本的结果仍有效。本轮复测范围为正式构建、标准二维码和直接文件交付。艺术样式的实际识读仍受设备、对比和使用环境影响，预览验码继续提供参考。 [B13-D2 历史验收](../b13-d2-publication/README.md)

首页依顺序展示格式转换、尺寸调整与裁剪、二维码、图片压缩。导航精选只有二维码和代码分享图，底部链接完整工具箱。角色展示、分类、搜索、筛选、分页和工具相关推荐继续由原有消费者使用。

## 政策与工程保障

- L1 按变更范围验证。L2 关注核心流程、实际输出、必要工程检查和维护者的发布决定。L3 持续改进兼容性、翻译、性能及局部产品限制。旧七项清单及母语、法务、逐语人工签核和文案版本审批退出发布契约。现有翻译与法务稿沿用原基准和历史验收记录。
- 正式语言由 `publishedLocales` 决定。移除 `reviewedLocales` 和重复候选白名单，开发候选由目标语言与正式语言的差集推导。保留英文基准、插值、复数、译文有效性、实质静态 SEO 和英文回退统计。
- 工具资格仍由 Registry 的 `status + regions` 决定。保留类型检查、核心行为、隐私和文件验证、许可证、Worker 取消及过期保护、资源预算、Draft / Lab / Fixture 隔离及独立地区构建。更新目录、路由、导航与构建测试以验证实际 Registry 投影。 [发布契约](../../../contracts/publication.md)

## 工程验收

- `pnpm check` 和 `pnpm i18n:check` 通过。每个正式语言投影 2,814 个消息键，均为零英文 fallback。构建侧保留有效的标题、摘要和本地化正文检查。
- 本地 Vitest 通过 171 个文件、2,042 项测试。 `pnpm build:cn` 与 `pnpm build:global` 均完成构建及正式产物守卫，分别生成 69 和 307 个 HTML 文件。表中发现统计排除 404。
- 正式产物从同一页面身份计算本区 HTML 和 Sitemap 的互惠 hreflang。验证 Canonical、llms.txt 与字体、二维码、许可证及 DEV 资源交付范围。公网跨域替代快照仍未激活。
- 两区隔离构建夹具通过。反例覆盖缺少 Loader 与静态文案、提前导入、渗入共享模块的 Draft 私有资源和互换 Loader。Global 也验证了资格提升及移除全部正式工具后的旧产物清理。
- Chromium 实测 CN 英文 390px 和 Global 英文深色 1280px 标准二维码。默认暮色光斑正常加载，预览显示可识读并提示手机复核。更新 URL 后，实际下载的 PNG、SVG、JPEG 均为 512 × 512，检查格式、MIME、自包含 SVG、毫秒文件名以及 jsQR 原文与 UTF-8 字节。二维码编码器 MIT 和验码器 Apache-2.0 许可随工具可访问。
- Chromium 正式产物导航和目录抽查共 18 项，覆盖全部 11 个地区语言版本的首页、320/390/1280px、浅色与深色、静态和 React 导航、Global 九语切换、完整工具箱及无 JavaScript 链接。目录抽查实际搜索、分类、角色和分页。键盘检查覆盖 Escape 与焦点恢复。
- Canvas 在 Global DEV 的 1280px 和 390px 两项通过。验证精选链接顺序、九语链接、嵌套浮层关闭和两级焦点恢复。

## 提交与 CI

发布实施提交 `fc40d599eb6cd4555f5b01349fe2b4bdf17939fe` 已推送至 `origin/develop`。GitHub Actions 的 frozen-lockfile 安装、类型检查、国际化检查、全量测试及 CN / Global 正式构建全部通过。 [实施提交](https://github.com/librecosta/tool4furry/commit/fc40d599eb6cd4555f5b01349fe2b4bdf17939fe) · [CI 记录](https://github.com/librecosta/tool4furry/actions/runs/46599955291)

## 后续范围

源码资格已在两区启用。生产部署、实体设备覆盖和公网跨域关系留待对应阶段。下一阶段 I18N-F 一次完成俄语、意大利语、荷兰语、波兰语、土耳其语、印度尼西亚语，Global 达到十五语后进入首次生产上线准备。 [国际化实施路线](../../research/i18n/implementation-plan.md)
