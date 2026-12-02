# Architecture

## Static sites and runtime

CN and Global are independently generated Astro static sites, sharing source while maintaining distinct region, locale, route and delivery configuration. There is no frontend application server or database. Astro owns page content, SEO, site shell and discovery. The home renders without a React island. Scoped scripts enhance appearance, navigation, scrolling, reveal and Wavefield.

Tool pages hydrate a fixed `ToolRuntime` island. The runtime provides the UI context and `ToolPageFrame`, then loads the selected implementation through the literal dynamic loader. `LabRuntime` and Lab routes are development-only. Do not move tool-specific code, complete dictionaries or long SEO content into a global client bundle.

## Availability and module boundaries

`src/tools/registry.ts` and tool definitions supply metadata, identity, status and regions. `src/tools/build-availability.ts`, `src/tools/loaders.ts` and `astro.config.mjs` bind the real registry projection to per-tool static build flags and lazy imports. A tool's definition does not statically import its implementation. The registry and loader validation and build guards cover binding and artifact ownership, including private CSS, Worker and WASM resources. See [Publication](../contracts/publication.md).

`src/config/region.ts` defines regional language eligibility; `src/i18n/locale-registry.ts` owns locale identity, path prefixes and language metadata. Candidate languages and unavailable tools are isolated from production discovery and resources. `src/site/` projects actual availability into routing, directories, recommendations and curated surfaces. Canonical and hreflang share the page-variant model. Cross-domain alternates depend on a real deployment snapshot. See [Site and discovery](../docs/site-and-discovery.md) and [Localization](../docs/localization.md).

## UI, state and computation

`src/ui/` owns controlled shared components and their internal interaction lifecycles. `src/workbench/` owns layout, slots, panels, presentation and focus. Tool implementations own files, settings, domain data, task scheduling, cancellation, result validity, export and resource release. Responsive composition and panel changes retain the same business state. Shared file lists and preview shells do not own decoding or file-processing queues.

Shared image computation lives under `src/tools/image/`. Tool-specific algorithms and media/QR processing remain with their implementations. Worker and WASM entry points are scoped to actual consumers. Keep the distinction between downloading site assets and disclosing user input. Markdown can load remote preview images under its own sanitization and export rules. See [Image processing](../docs/image-processing.md), [Browser processing](../docs/browser-processing.md) and [Creative QR](../docs/creative-qr.md).

## Styles and resource ownership

SCSS Modules live with the owning component or feature. The existing cascade layers are defined in `src/styles/_layer-order.scss`. Reset/base precede shared control and UI layers, then tool overrides. `src/styles/tokens.scss` owns semantic theme variables. The synchronous site appearance mechanism sets root attributes. Portals inherit the same variables. CodeMirror retains its scoped editor-only runtime styles. No site-wide React theme provider or general runtime CSS injection is needed.

Keep first-party imported assets under `src/assets/` and stable independently distributed public URLs under `public/`. Preserve exact original bytes where required by actual assets or licensing. The existing static import and `?url&no-inline` paths are the authority. Tool-private styles and worker/codec/font resources follow real consumers and existing build guards. Shared creative assets use the existing catalog and picker, while each consuming tool owns image loading, cancellation and disposal. See [Design](design.md) and [Upstream](../contracts/upstream.md).

## Verification and delivery

Source and artifact checks are implemented in `scripts/`, `tests/` and the existing CI workflow. `dist/cn` and `dist/global` are local static outputs. Verify deployed reachability on the actual host. Hosting, response headers and cross-origin publication are documented in [Deployment](../docs/deployment.md). Use the real [Playbook](playbook.md) commands. Historical architectural rationale remains in [ADRs](../docs/decisions/README.md).
