# Engineering Playbook

## Development

Use Node.js 24 for local development or another version supported by `package.json`. Use the pnpm version pinned in `package.json` and install with `pnpm install --frozen-lockfile`. Read repository guidance and the relevant task context. Work from the current implementation and tests. Keep changes proportional to the requested outcome. Review the final diff and preserve unrelated user work.

## Local services

`pnpm dev` starts CN at `127.0.0.1:4321` and Global at `127.0.0.1:4322`. Port definitions live in `src/config/dev-origins.mjs`. Keep the existing `strictPort` behavior. When a port is occupied, identify its owner rather than changing the port or using a fallback. If the current repository's launcher owns it, use `pnpm dev stop` and restart with `pnpm dev`. For an independently started instance, confirm the exact listener PID, command line and repository path before stopping it. Leave unidentified processes untouched and report the conflict.

The DEV watcher skips generated output under `dist/` and local artifacts under `.local/`. The optimizer continues to discover dependencies from application sources.

Stop both confirmed DEV services before check/build to avoid shared generated-cache conflicts. Do not run DEV and check/build concurrently for the same region. `pnpm preview` and `pnpm preview:global` serve the existing static outputs. A normal static HTTP server rooted in `dist/cn` or `dist/global` is also suitable. Do not mask nonexistent routes with an SPA fallback.

## Verification

Choose verification based on the change. For a routine change, run the checks that can detect its regressions. Use `pnpm exec vitest run tests/<relevant-file>` for focused suites.

| Owner | What to verify |
| --- | --- |
| Core | Algorithms, supported input boundaries, format and actual output bytes. Start with Core tests for changes to pure computation. |
| Session / Worker | Task ownership, races, cancellation and resource lifecycle. Start here for state or asynchronous changes. |
| Shared UI | Shared input and interaction semantics, including keyboard activation and focus restoration. |
| Tool UI | Representative user workflows and their connection to the tool's behavior. |
| Build checks | Actual regional routes, localization, resource delivery and publication boundaries. Use `pnpm build:cn` or `pnpm build:global` for affected regions. Each command includes its artifact guard. `pnpm build` is the CN alias. |
| Browser | Visual, responsive and device behavior, including keyboard, motion, theme and real browser APIs where relevant. Check affected UI in the browser. Identify simulated viewports and actual devices separately. |

Use `pnpm check` for type, template or interface changes and `pnpm i18n:check` for message or locale changes. Run both commands, the complete `pnpm test` suite, and both regional builds for integration, release preparation or changes with broad impact. Stop confirmed DEV services first and run the local builds sequentially to keep generated state separate. CI runs Source & Tests alongside the two independent regional matrix builds with frozen installs.

Add a test only when current checks would miss a meaningful failure. Retire duplicate or obsolete assertions directly. Verify observable behavior and real outputs. Leave styling values and decorative DOM to design review, editorial copy to its content source, regional publication and language matrices to their existing checks, and library behavior to its upstream tests. Retire permanent migration checks and source-string scans that only pin implementation details. Use mocks where the assertions still observe a meaningful product outcome.

Vitest defaults to Node and isolates test files. Use `@vitest-environment jsdom` when actual DOM or browser APIs are required. Import React cleanup only for tests that mount React and install only the message resources and locales they use. Keep initialization local to its consumers.

Measure performance under comparable conditions and report which checks actually ran.

For changes to registry projection, loader binding or build-graph ownership, use `node scripts/verify-tool-fixture.mjs cn` / `global` as applicable. This is the existing isolated multi-tool fixture, including regional combinations, qualification transitions, missing loader/content, client and worker graphs, private assets and ownership counterexamples. Counterexamples must reach the intended graph check rather than fail unrelated compilation. Its current sibling `../.validation/multi-tool-*` output contains copied sources, staged builds, logs and graph evidence. It is not part of the production application. Use the actual script and existing build guards, not duplicate checks. The normal catalog fixture remains DEV-only. See [Site and discovery](../docs/site-and-discovery.md). For hosting and response headers, see [Deployment](../docs/deployment.md).

For style ownership checks, `node scripts/audit-frontend-styles.mjs . .local/frontend-governance/style-scan.json` can identify candidates in Git-tracked styles. Check the actual component, dynamic selectors, cascade and browser-computed styles before acting on its output.

## Workspace and documentation

Use ignored `.local/` for temporary reports, screenshots, plans and raw experimental outputs. Keep durable knowledge in its relevant guide, contract or source. Do not maintain permanent phase reports or duplicate facts already owned by configuration, source or the Gallery. Update current documentation when affected behavior or engineering knowledge changes. Record significant architectural decisions when their rationale has lasting value.

## Delivery and releases

The integration flow is `develop` → PR → `pre-master` → PR → `master`. CI runs on pushes to these branches, pull requests targeting them, and manual dispatch. Normally complete changed tasks with a local commit unless the maintainer requests a working-tree review. Push only when requested. Local work or integration does not by itself authorize a tag, release or production deployment. Report checks performed and any consequential unresolved issues.

Keep a concise English `CHANGELOG.md`. Routine development does not require entries. At release preparation, review Git history since the last real release (or the current published scope for the first release) and relevant diffs, summarize the meaningful changes, and retain real release history. Set version, tag and deployment details during release preparation.
