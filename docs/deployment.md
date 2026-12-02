# Deployment

CN and Global are independent static builds from the `librecosta/tool4furry` repository root. Integrate through `develop` → `pre-master` → `master`. This page describes host setup and verification. Build success confirms the local artifacts.

| Setting | Global · Cloudflare Pages | CN · EdgeOne Makers |
| --- | --- | --- |
| Production branch / integration preview | `master` / `pre-master` | `master` / `pre-master` |
| Project root | Repository root, blank or `.` | Repository root `.` |
| Node | Build image V3, `NODE_VERSION=22.23.5` | [`.nvmrc`](../.nvmrc) |
| pnpm | `PNPM_VERSION=12.8.1` | `npx --yes pnpm@12.8.1` |
| Install | `pnpm install --frozen-lockfile` | `npx --yes pnpm@12.8.1 install --frozen-lockfile` |
| Build | `pnpm build:global` | `npx --yes pnpm@12.8.1 build:cn` |
| Output / custom domain | `dist/global` / `tool4furry.com` | `dist/cn` / `tool4furry.cn` |

Keep build-time dependencies installed and `SITE_LOCALE_PREVIEW` unset. Cloudflare uses `SKIP_DEPENDENCY_INSTALL=1` with `pnpm install --frozen-lockfile && pnpm build:global` in the build field, including previews. EdgeOne uses the commands and output directory in [edgeone.json](../edgeone.json). Check version and quota changes against the provider documentation. [Pages build image](https://developers.cloudflare.com/pages/configuration/build-image/), [Pages platform limits](https://developers.cloudflare.com/pages/platform/limits/), [EdgeOne build guide](https://pages.edgeone.ai/zh/document/build-guide), [EdgeOne build limits](https://pages.edgeone.ai/zh/document/troubleshooting).

## Cloudflare Pages

Connect the repository to Pages, configure the production and preview branches, and check `index.html`, `404.html` and `_headers` in the build. Attach the custom domain to its Cloudflare zone and verify authoritative DNS and HTTPS. [Branch controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/), [custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).

[Global headers](../deploy/cloudflare/_headers) are copied into the Global artifact. The default `pages.dev` host uses `X-Robots-Tag: noindex`, with the provider's preview indexing behavior for previews. Keep the custom domain indexable. A redirect from the default host should match that host, preserve path and leave previews usable. Use immutable one-year browser caching for fingerprinted `/_astro/` resources and default revalidation for stable HTML, font and asset paths. For rollback, select a known good production deployment and verify the restored custom domain. [Headers](https://developers.cloudflare.com/pages/configuration/headers/), [preview indexing](https://developers.cloudflare.com/pages/configuration/preview-deployments/#preview-indexing-by-search-engines), [default-host redirect](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/), [static serving](https://developers.cloudflare.com/pages/configuration/serving-pages/), [rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/).

## EdgeOne Makers

Import as a static site and select the appropriate China service area. Serve built paths directly, with the region's `404.html` and no SPA rewrite. Bind the production domain with the console's verification and DNS records, including root-domain support from the DNS provider, then verify the certificate. The CN footer uses [compliance configuration](../src/config/compliance.ts), with the existing ICP record and public security registration only when its actual data is provided. [Static 404](https://pages.edgeone.ai/zh/document/custom-404-page), [custom domains](https://pages.edgeone.ai/zh/document/custom-domain), [project configuration](https://pages.edgeone.ai/zh/document/edgeone-json).

Use platform defaults for fingerprinted and stable cache paths. Check actual response headers for the deployed Vite output and unversioned fonts. Avoid conflicting rules. Restore a verified production build through deployment records and confirm the commit and target environment. [Cache configuration](https://pages.edgeone.ai/zh/document/configuring-cache), [deployment records](https://pages.edgeone.ai/zh/document/manage-deploys).

## Response headers

Both configs use `nosniff`, `strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and a Permissions-Policy limited to unused camera, microphone and geolocation features. Preserve supported Clipboard, fullscreen and downloads. Verify actual host MIME and cache policies for HTML, scripts, Worker, WASM, WOFF2, and image resources.

If adding CSP, test Report-Only first against real output. Astro inline scripts can use calculated hashes. Account for layout positioning, Blob/Data URLs, Canvas, fonts, PDF and optional remote Markdown images. The document needs `worker-src 'self'`. Audio media/encoding worker responses need `script-src 'self' 'wasm-unsafe-eval'` for actual WASM/SIMD initialization. Preserve the existing cross-origin isolation policy. See [Audio rebuild](../src/tools/audio-trimmer/licenses/README.md), [Cloudflare headers](https://developers.cloudflare.com/pages/configuration/headers/) and [EdgeOne headers](https://pages.edgeone.ai/zh/document/edgeone-json#headers).

## Host verification and alternates

1. Verify DNS, HTTPS, regional home, language variants and direct tool routes, including trailing-slash resolution and missing route, locale and file 404s. Check MIME, caching and preview/production indexing. Open the tool directory and language menu, and check a real QR, image and audio export.
2. Inspect robots, Sitemap index and files, llms, security.txt, styled and social metadata, canonical and same-region hreflang. The [static performance baseline](research/static-performance-baseline.md) is a historical reference for local output and test conditions.
3. When both domains are reachable, verify HTTPS `200`, self-canonical and matching content for each proposed cross-domain URL. Record eligible URLs in [the deployment snapshot](../src/config/alternate-publication.ts). Add legal-page equivalence only where the pages match semantically. Build both regions and check reciprocal alternates before rolling out both sets. To roll back cross-domain links, restore the previous verified snapshot or disable it, rebuild and recheck the two outputs.
