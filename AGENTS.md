# Tool4Furry — Agent Entry

## Repository Overview

Tool4Furry is an open-source, browser-first creative toolbox. Astro generates independent CN and Global static sites; React, TypeScript and browser computation provide tool interactions. SCSS Modules and CSS variables provide the design system. The current frontend has no backend, database or account runtime.

## Repository Map

- `src/pages/`, `src/layouts/`, `src/components/`, `src/site/` — static pages, site UI, content, navigation and discovery.
- `src/config/`, `src/i18n/` — regions, locales and localized resources.
- `src/tools/` — tool registry, lazy loading, implementations and shared computation.
- `src/ui/`, `src/workbench/`, `src/styles/` — shared UI, workbench composition and styling.
- `src/assets/`, `src/visuals/`, `public/` — project assets, visual systems and stable public resources.
- `src/lab/` — development-only examples and experiments, including the UI Gallery.
- `scripts/`, `tests/`, `.github/` — engineering commands, verification and CI.
- `contracts/`, `docs/` — stable commitments and current engineering knowledge.

## Repository Guidance

Read [Forbidden](.agents/forbidden.md) and [Recommended](.agents/recommended.md) before making changes. These are maintainer-owned prohibitions and preferences. Read additional context according to the task.

## Context Routing

| Task | Context |
| --- | --- |
| System architecture, runtime or ownership | [Architecture](.agents/architecture.md) |
| UI, workbench, visual or interaction work | [Design](.agents/design.md), [UI primitives](docs/ui-primitives.md), [Workbenches](docs/workbenches.md), live DEV Gallery at `/lab/ui/` |
| New tool | [Add Tool skill](.agents/skills/add-tool/SKILL.md), relevant existing tool and tests |
| Localization or visible text | [Localization](docs/localization.md) |
| Site navigation, routes, SEO or discovery | [Site and discovery](docs/site-and-discovery.md), [Publication](contracts/publication.md) |
| File, media or computational behavior | [Image processing](docs/image-processing.md), [Browser processing](docs/browser-processing.md), relevant contracts |
| QR rendering or delivery | [Creative QR](docs/creative-qr.md) |
| Development, verification and delivery | [Playbook](.agents/playbook.md) |
| Hosting and deployment | [Deployment](docs/deployment.md) |
| Other contracts, decisions and research | [Documentation](docs/README.md) |

Inspect the relevant source, configuration, tests and real behavior. Implementation describes what exists. Design and contracts describe intent and commitments. Resolve discrepancies in the context of the task. Tool and locale registries determine source publication eligibility, which is distinct from an actual deployment.

## Verification

Use the project's pnpm scripts and choose verification appropriate to the change. [Playbook](.agents/playbook.md) describes local services, checks, builds and delivery. `pnpm check`, `pnpm i18n:check`, `pnpm test`, `pnpm build:cn` and `pnpm build:global` are the full engineering verification commands.
