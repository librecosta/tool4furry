# Tool4Furry 双区静态部署

本页记录首次部署的配置与验证步骤。两区连接同一仓库，各自构建并只发布自己的输出目录。分支沿用 `develop → pre-master → master`，GitHub Actions 继续负责工程验收。

## 项目参数

| 设置 | Global · Cloudflare Pages | CN · EdgeOne Makers |
| --- | --- | --- |
| Git 仓库 | `librecosta/tool4furry` | `librecosta/tool4furry` |
| 生产分支 | `master` | `master` |
| 预览验证 | `pre-master` | `pre-master`，平台预览环境也接收其他非生产分支 |
| 根目录 | 仓库根目录，控制台留空或使用 `.` | 仓库根目录 `.` |
| Node.js | 构建系统 V3，`NODE_VERSION=22.23.5` | 仓库根目录 `.nvmrc` 指定 `22.23.5` |
| pnpm | `PNPM_VERSION=12.8.1` | 使用 `npx --yes pnpm@12.8.1`，已写入 `edgeone.json` |
| 安装命令 | `pnpm install --frozen-lockfile` | `npx --yes pnpm@12.8.1 install --frozen-lockfile` |
| 构建命令 | `pnpm build:global` | `npx --yes pnpm@12.8.1 build:cn` |
| 输出目录 | `dist/global` | `dist/cn` |
| 生产域名 | `tool4furry.com` | `tool4furry.cn` |

Cloudflare Pages 控制台添加 `SKIP_DEPENDENCY_INSTALL=1`，在 Build command 字段填入 `pnpm install --frozen-lockfile && pnpm build:global`。预览环境使用相同变量和命令。EdgeOne Makers 导入时选静态站点，由 [edgeone.json](../edgeone.json) 给出安装、构建及输出目录。EdgeOne 按仓库根目录的 [`.nvmrc`](../.nvmrc) 下载指定的 Node 22 安全补丁版本。下载版本的 Node 自带 npm 和 npx，安装命令用 npx 调用锁定的 pnpm 版本。两区构建命令已设置 `SITE_REGION`。托管环境中让 `SITE_LOCALE_PREVIEW` 保持未设置，并安装构建所需的开发依赖。[Node.js 22.23.5](https://nodejs.org/en/blog/release/v22.23.5) · [Cloudflare 构建环境](https://developers.cloudflare.com/pages/configuration/build-image/) · [Cloudflare 分支控制](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) · [EdgeOne 构建指南](https://pages.edgeone.ai/zh/document/build-guide) · [EdgeOne 项目配置](https://pages.edgeone.ai/zh/document/edgeone-json)

## Cloudflare Pages · Global

1. 在 Workers & Pages 中通过 GitHub 导入并设置生产、预览分支。确认输出根目录中的 `index.html`、`404.html` 和 `_headers`。Pages 免费档单次构建上限 20 分钟，站点最多 20,000 个文件，单文件 25 MiB。当前产物实测见 [RC-B 验收](evidence/rc-b/README.md)。[构建设置](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [平台限制](https://developers.cloudflare.com/pages/platform/limits/)
2. 把 `tool4furry.com` 加入同账号的 Cloudflare Zone，按平台要求完成权威 DNS 和 Pages Custom domains 的根域绑定。由平台管理验证记录及证书，证书就绪后检查 HTTPS 和 HTTP 转 HTTPS。[Pages 自定义域名](https://developers.cloudflare.com/pages/configuration/custom-domains/)
3. [Global 响应头源文件](../deploy/cloudflare/_headers) 随构建进入 `dist/global/_headers`。`<project>.pages.dev` 静态响应有 `X-Robots-Tag: noindex`，预览域名使用 Pages 内置 noindex。自定义域名启用时检查其页面仍可索引。若把项目默认域转到正式域，使用仅匹配该默认主机名的 Bulk Redirect，保留路径并维持预览可用。[响应头与主机名匹配](https://developers.cloudflare.com/pages/configuration/headers/#prevent-your-pagesdev-urls-showing-in-search-results) · [预览索引策略](https://developers.cloudflare.com/pages/configuration/preview-deployments/#preview-indexing-by-search-engines) · [默认域转向](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/)
4. 浏览器长缓存限定在 `/_astro/*` 指纹资源，`Cache-Control: public, max-age=31536000, immutable`。构建检查 `_astro` 内的文件名。HTML、`/_fonts/` 和其他固定路径使用 Pages 默认重验证，控制台保持默认缓存。生产回滚在 Deployments 选择最近一次可用的生产部署并执行 Rollback，随后复验正式域。[路由、404 与缓存](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Pages Rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/)

## EdgeOne Makers · CN

1. 从 GitHub 导入仓库，选中国大陆可用区或包含中国大陆的加速范围，以 `master` 为生产分支，选择仓库根目录。平台从 `dist/cn` 识别 `404.html`，路径按静态文件服务。保持重写配置为空。EdgeOne 文档列出产物上限 20,000 个文件、单文件 25 MB。[静态站点 404](https://pages.edgeone.ai/zh/document/custom-404-page) · [构建异常与限制](https://pages.edgeone.ai/zh/document/troubleshooting)
2. 在域名管理中将 `tool4furry.cn` 绑定到 Production，按控制台分配的值完成域名归属验证和 CNAME 或 DNS 厂商支持的根域等效记录。若根域目前由 Cloudflare DNS 托管，先核对 Makers 文档列出的根域接入限制，再使用平台支持的接入方式。证书生效后检查 HTTPS。CN 页脚显示现有备案 `蜀ICP备2025158691号-4`，公安备案通过 [地区备案配置](../src/config/compliance.ts) 在取得真实信息后补充。[自定义域名](https://pages.edgeone.ai/zh/document/custom-domain) · [CNAME 设置](https://pages.edgeone.ai/zh/document/how-to-configure-a-dns-cname-record)
3. 沿用 EdgeOne 默认缓存。平台文档描述带哈希文件的浏览器缓存为一年，未哈希文件为 `max-age=0`，部署触发边缘缓存刷新。验收实际 Vite 资源和未版本化字体的响应，避免叠加浏览器缓存规则。需要恢复时，在部署记录中选择稳定的生产版本并使用「重新部署」，核对目标环境及提交。平台会清理较早的构建物，历史提交保留在 Git。[EdgeOne 缓存](https://pages.edgeone.ai/zh/document/configuring-cache) · [EdgeOne 部署记录](https://pages.edgeone.ai/zh/document/manage-deploys)

## 响应头

两区配置同一组基础响应头。`nosniff` 使用实际 MIME 类型，`strict-origin-when-cross-origin` 减少跨站 Referer 详情，`X-Frame-Options: DENY` 防止页面被嵌入，`Permissions-Policy` 关闭当前没有消费者的摄像头、麦克风与地理定位。剪贴板、全屏和下载不受此权限声明限制。Global 平台配置只进入 Global 产物，EdgeOne 配置由控制台构建系统从仓库根目录读取。

首次部署使用基础响应头。若后续验证 CSP，可在本地或预览部署用 `Content-Security-Policy-Report-Only` 对照当前 HTML 与真实操作。Astro 行内脚本按产物计算哈希，样式评估 Astro 岛、工作台和 Base UI 的行内定位及 CSS 变量。Worker 保留 `worker-src 'self'`，音频 Worker 与编码 Worker 需要在各自响应允许 WASM 编译。分别覆盖 Blob 下载与预览、Data URL、Canvas、Markdown 允许的远程图片、PDF、字体和素材，再按功能收窄策略。预设保留浏览器跨源隔离默认状态。[Worker 的本地 CSP 验证](evidence/b15-audio/README.md#worker-csp-and-publication) · [Cloudflare 静态响应头](https://developers.cloudflare.com/pages/configuration/headers/) · [EdgeOne 响应头](https://pages.edgeone.ai/zh/document/edgeone-json#headers)

## 首次部署验收

- 用浏览器直接访问和刷新 `/`、`/tools/qr-code-generator/`、`/en/tools/image-converter/`（CN）和 `/ru/tools/code-image-generator/`（Global）。带尾斜杠的 URL 返回 `200`，省略尾斜杠时检查响应和归一化地址。未知工具、未知语言及缺失静态资源返回 `404`。站点缺失页面使用各自默认语言的 `404.html`。
- 检查 HTML、CSS、JavaScript、Worker、WASM、WOFF2 与图片的 `Content-Type`，以实际 `Cache-Control` 核对固定路径重验证和哈希资源长缓存。验证默认 Pages 域、预览域与正式域的索引策略。
- 核对首页、目录、语言菜单、标准二维码下载、图片转换及音频导出，抽查文件格式和预览。检查 `robots.txt`、Sitemap index 及文件、`llms.txt`、`/.well-known/security.txt`、favicon、HTML lang、Canonical、站内 hreflang 与社交图像。确认正式域源码和响应头允许索引。
- 两域真实可访问后，从各自 Sitemap 的 `<loc>` 取得 URL，确认 HTTPS `200`、同 URL Canonical 和实际内容。在 [跨域快照](../src/config/alternate-publication.ts) 记录对应版本、时间和通过核验的 URL。法务页仅在内容等效时纳入 `equivalentLegalPages`。通过现有 PageVariant 图与两区构建验证互惠，再发布到两端。当前快照 `deployment: null`。

上述托管项为上线操作步骤。RC-B 验证的是本地正式产物，公网证书、响应头、CDN 缓存和平台回滚需在实际托管环境核对。
