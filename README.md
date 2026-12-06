# Tool4Furry

An open-source, browser-first toolbox for furry creators. Its tools cover image editing and conversion, documents, archives, media, text and developer workflows, and standard and creative QR codes.

![Tool4Furry mark and wordmark](public/brand/tool4furry-og.png)

The CN build offers Simplified Chinese and English. The Global build offers 15 languages. All 29 current tools are eligible for both builds. [Publication](contracts/publication.md) explains how the two sites are built and how tools and languages become available.

Tools process user files locally. The site downloads its own code and assets as needed, and Markdown can request remote images when enabled in preview. [Browser processing](docs/browser-processing.md) explains these boundaries.

## Quick start

Use Node.js 24 for local development or another version supported by [`package.json`](package.json). Use the pnpm version pinned in the same file.

```sh
git clone --branch develop https://github.com/librecosta/tool4furry.git
cd tool4furry
pnpm install --frozen-lockfile
pnpm dev
```

The dev command starts CN at `http://127.0.0.1:4321` and Global at `http://127.0.0.1:4322`. Stop both with Ctrl+C or `pnpm dev stop`. Open `/tools/` for the directory or `/lab/ui/` in development for the UI Gallery.

## Contributing

Astro renders static pages and metadata. React and TypeScript power tool interactions, with SCSS Modules and CSS variables for styling. The sites use independent static build projections.

Start with [the documentation](docs/README.md), [the engineering playbook](.agents/playbook.md), and [the Agent entry](AGENTS.md). The [deployment guide](docs/deployment.md) covers hosting and the [changelog](CHANGELOG.md) summarizes changes for release preparation.

## Technical Articles

- [把 AI 抠图搬进浏览器：WebGPU 与 WASM 的工程实践](https://gopheratlas.com/notes/engineering-practice/browser-ai-background-removal/) (简体中文)
- [Bringing AI Background Removal to the Browser: WebGPU and WASM in Practice](https://gopheratlas.com/notes/engineering-practice/browser-ai-background-removal-en/) (English)

## License

Project code uses the [BSD 3-Clause License](LICENSE). Third-party packages, fonts and materials retain their own terms. See [Upstream dependencies](contracts/upstream.md), [public license files](public/licenses/), and the notices shipped with the corresponding tools.
