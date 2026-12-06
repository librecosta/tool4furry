# Engineering Playbook

## Development

Use Node.js 24 for local development or another version supported by `package.json`. Use the pnpm version pinned in `package.json` and install with `pnpm install --frozen-lockfile`. Read repository guidance and the relevant task context. Work from the current implementation and tests. Keep changes proportional to the requested outcome. Review the final diff and preserve unrelated user work.

## Local services

`pnpm dev` starts CN at `127.0.0.1:4321` and Global at `127.0.0.1:4322`. Port definitions live in `src/config/dev-origins.mjs`. Keep the existing `strictPort` behavior. When a port is occupied, identify its owner rather than changing the port or using a fallback. If the current repository's launcher owns it, use `pnpm dev stop` and restart with `pnpm dev`. For an independently started instance, confirm the exact listener PID, command line and repository path before stopping it. Leave unidentified processes untouched and report the conflict.

The DEV watcher skips generated output under `dist/` and local artifacts under `.local/`. The optimizer continues to discover dependencies from application sources.

Stop both confirmed DEV services before check/build to avoid shared generated-cache conflicts. Do not run DEV and check/build concurrently for the same region. `pnpm preview` and `pnpm preview:global` serve the existing static outputs. A normal static HTTP server rooted in `dist/cn` or `dist/global` is also suitable. Do not mask nonexistent routes with an SPA fallback.

## Verification

Use lightweight, targeted verification for routine development. Existing tests and guards may be simplified, updated, or removed when they no longer provide meaningful assurance. Reserve comprehensive verification for integration, release preparation, and changes with substantial impact. Judge verification by the product behavior it establishes. Test counts, coverage, and gate counts are secondary.

Keep engineering limits permissive and proportional to real technical, security, and correctness needs. Support valid inputs and real user workflows, and keep internal engineering complexity out of the user experience.

The repository provides these verification commands.

- `pnpm check` — Astro and TypeScript.
- `pnpm i18n:check` — locale resources, message contracts and production projection.
- `pnpm exec vitest run tests/<relevant-file>` — focused tests; `pnpm test` — full suite.
- `pnpm build:cn` and `pnpm build:global` — regional static outputs and the built-in `scripts/verify-build.mjs` guards. `pnpm build` is the CN alias.

For a full pass, run check, i18n check, tests and the two builds after stopping DEV. Existing GitHub Actions use the repository commands with a frozen install.

For UI changes, inspect the actual affected browser behavior and visual state, including relevant viewport, keyboard, motion and theme conditions. For file/algorithm changes, verify actual output bytes, correctness, task ownership and failure/cancellation behavior where applicable. A build is not proof of visual or runtime quality. Measure before/after under comparable conditions for performance work. Report what was actually checked. Simulated mobile viewports are not physical device tests.

For changes to registry projection, loader binding or build-graph ownership, use `node scripts/verify-tool-fixture.mjs cn` / `global` as applicable. This is the existing isolated multi-tool fixture, including regional combinations, qualification transitions, missing loader/content, client and worker graphs, private assets and ownership counterexamples. Counterexamples must reach the intended graph check rather than fail unrelated compilation. Its current sibling `../.validation/multi-tool-*` output contains copied sources, staged builds, logs and graph evidence. It is not part of the production application. Use the actual script and existing build guards, not duplicate checks. The normal catalog fixture remains DEV-only. See [Site and discovery](../docs/site-and-discovery.md). For hosting and response headers, see [Deployment](../docs/deployment.md).

For style ownership checks, `node scripts/audit-frontend-styles.mjs . .local/frontend-governance/style-scan.json` can identify candidates in Git-tracked styles. Check the actual component, dynamic selectors, cascade and browser-computed styles before acting on its output.

## Workspace and documentation

Use ignored `.local/` for temporary reports, screenshots, plans and raw experimental outputs. Keep durable knowledge in its relevant guide, contract or source. Do not maintain permanent phase reports or duplicate facts already owned by configuration, source or the Gallery. Update current documentation when affected behavior or engineering knowledge changes. Record significant architectural decisions when their rationale has lasting value.

## Delivery and releases

The integration flow is `develop` → PR → `pre-master` → PR → `master`. Normally complete changed tasks with a local commit unless the maintainer requests a working-tree review. Push only when requested. Local work or integration does not by itself authorize a tag, release or production deployment. Report checks performed and any consequential unresolved issues. Use verification proportional to the change.

Keep a concise English `CHANGELOG.md`. Routine development does not require entries. At release preparation, review Git history since the last real release (or the current published scope for the first release) and relevant diffs, summarize the meaningful changes, and retain real release history. Set version, tag and deployment details during release preparation.
