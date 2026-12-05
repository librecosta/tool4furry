# Deployment

CN and Global are independent Astro static builds from the `librecosta/tool4furry` repository root. Integrate through `develop` → `pre-master` → `master`. GitHub Actions verifies both builds on Node.js 24. The canonical origins are [tool4furry.cn](https://tool4furry.cn/) on EdgeOne Makers and [tool4furry.com](https://tool4furry.com/) on Cloudflare Workers Static Assets.

| Setting | Global · Cloudflare Workers Builds | CN · EdgeOne Makers |
| --- | --- | --- |
| Production branch | `master` | `master` |
| Project root | Repository root `.` | Repository root `.` |
| Node | `NODE_VERSION=24` in Workers Builds | Compatible preinstalled LTS version in Makers project settings |
| pnpm | [`packageManager`](../package.json) | `npx --yes pnpm@12.8.1` |
| Install | Included in the build command | `npx --yes pnpm@12.8.1 install --frozen-lockfile` |
| Build | `pnpm install --frozen-lockfile && pnpm build:global` | `npx --yes pnpm@12.8.1 build:cn` |
| Deploy | `pnpm exec wrangler deploy` | Publish the static build through EdgeOne |
| Output / custom domain | `dist/global` / `tool4furry.com` | `dist/cn` / `tool4furry.cn` |

Keep build-time dependencies installed and `SITE_LOCALE_PREVIEW` unset. Set `SKIP_DEPENDENCY_INSTALL=1` in Workers Builds so the build command owns the frozen install. EdgeOne uses [edgeone.json](../edgeone.json) and `pre-master` as its integration preview branch. [Workers build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/), [EdgeOne build guide](https://pages.edgeone.ai/zh/document/build-guide), [EdgeOne build limits](https://pages.edgeone.ai/zh/document/troubleshooting).

## Cloudflare Workers Static Assets

Point Workers Builds at the repository and production branch for the existing `tool4furry` Worker. [Wrangler configuration](../wrangler.jsonc) defines the custom domain, disables `workers.dev` and preview URLs, and serves `dist/global` as static assets. GitHub Actions handles integration checks. Keep production deployment tied to `master`. [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

Check `index.html`, `404.html` and `_headers` in the Global artifact. Wrangler enforces trailing slashes on known HTML routes and serves the English `404.html` with HTTP 404 at the original missing URL. For a local check, stop the repository's DEV services as described in the [Playbook](../.agents/playbook.md#local-services), then run `pnpm exec wrangler dev --local --ip 127.0.0.1 --port 4322` against the built artifact. [Custom 404 routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).

Astro copies [Global headers](../deploy/cloudflare/_headers) into the Global artifact. The one-year immutable policy applies to fingerprinted `/_astro/` output. The rule matches by path, so a missing URL under `/_astro/` also carried the header in local Wrangler testing. Stable HTML, font, asset and discovery URLs use Static Assets' default cache and revalidation. The zone's Browser Cache TTL respects existing headers. Always Use HTTPS, minimum TLS 1.2, HTTP/3 and Brotli are enabled, and Rocket Loader is disabled. Cloudflare Web Analytics is injected by Cloudflare on the international site. Keep that setting in Cloudflare and check the live response after deployment. For rollback, select a known good Workers deployment and confirm the custom domain serves it. [Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/), [Web Analytics](https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/), [Workers rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).

## EdgeOne Makers

Select a preinstalled Node.js LTS version in Makers project settings that satisfies the project's `engines.node` range. [Project engines](../package.json), [Makers build environment](https://pages.edgeone.ai/document/build-guide).

Import as a static site and select the appropriate China service area. Serve built paths directly, with the region's `404.html` and no SPA rewrite. Bind the production domain with the console's verification and DNS records, including root-domain support from the DNS provider, then verify the certificate. The CN footer uses [compliance configuration](../src/config/compliance.ts), with the existing ICP record and public security registration only when its actual data is provided. [Static 404](https://pages.edgeone.ai/zh/document/custom-404-page), [custom domains](https://pages.edgeone.ai/zh/document/custom-domain), [project configuration](https://pages.edgeone.ai/zh/document/edgeone-json).

Use platform defaults for fingerprinted and stable cache paths. Check actual response headers for the deployed Vite output and unversioned fonts. Avoid conflicting rules. Restore a verified production build through deployment records and confirm the commit and target environment. [Cache configuration](https://pages.edgeone.ai/zh/document/configuring-cache), [deployment records](https://pages.edgeone.ai/zh/document/manage-deploys).

## Response headers

Both configs use `nosniff`, `strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and a Permissions-Policy limited to unused camera, microphone and geolocation features. Preserve supported Clipboard, fullscreen and downloads. Verify actual host MIME and cache policies for HTML, scripts, Worker, WASM, WOFF2, and image resources.

If adding CSP, test Report-Only first against real output. Astro inline scripts can use calculated hashes. Account for layout positioning, Blob/Data URLs, Canvas, fonts, PDF, optional remote Markdown images and the Global analytics beacon. The document needs `worker-src 'self'`. Audio media/encoding worker responses need `script-src 'self' 'wasm-unsafe-eval'` for actual WASM/SIMD initialization. Preserve the existing cross-origin isolation policy. See [Audio rebuild](../src/tools/audio-trimmer/licenses/README.md), [Cloudflare headers](https://developers.cloudflare.com/workers/static-assets/headers/) and [EdgeOne headers](https://pages.edgeone.ai/zh/document/edgeone-json#headers).

## Host verification and alternates

EdgeOne uses the native `$wwwhost` → `$host` redirect in [edgeone.json](../edgeone.json). The maintainer manages the Global WWW redirect through Cloudflare Redirect Rules. Verify that each HTTPS WWW alias returns HTTP 301 to its regional apex and preserves the original path and query string, including on a localized tool URL. [EdgeOne redirects](https://pages.edgeone.ai/document/edgeone-json#redirects), [Cloudflare redirects](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/).

1. Verify DNS, HTTPS, regional home, language variants and direct tool routes, including trailing-slash resolution and missing route, locale and file 404s. Check MIME, caching and preview/production indexing. Open the tool directory and language menu, and check a real QR, image and audio export.
2. Verify HTTPS `200`, a self-canonical, the expected HTML language and page identity for each URL from the two live Sitemaps. Record verified URLs in [the deployment snapshot](../src/config/alternate-publication.ts). Include Privacy or Terms in cross-region clusters only when their documents are substantively equivalent.
3. After both production builds are live, verify that each participating HTML page and its Sitemap entry list the same reciprocal alternates, with `zh-CN` and `en-CN` for CN and `x-default` on the matching Global English URL. Check robots, llms.txt, security.txt and social metadata. To roll back cross-region alternates, restore the preceding snapshot or set its deployment to `null` and rebuild both sites.

## Background Remover assets

The normal regional builds prepare the [pinned assets](background-remover.md#production-packaging) only where the tool is published. Verify that both build services can reach the exact approved upstream URLs over HTTPS without credentials or local files. Verify the served manifest on each host uses `no-store`, and that `/__background-remover/immutable/` uses a one-year immutable policy. Check actual JavaScript MIME for the module and factory, `application/wasm` for standalone WASM, and `application/octet-stream` for ONNX and `.bin` parts. A missing resource URL must return 404. Check Worker initialization with `nosniff` and compare both manifests and their referenced bytes.

Use normal Chrome with and without WebGPU to verify that inference requests stay on the current regional origin and start only after the user runs removal. Verify Quick Removal on a physical phone before release. A local candidate or local Wrangler run verifies the artifact and local hosting behavior. Confirm actual platform fetches and delivery in each approved private preview before enabling publication.
