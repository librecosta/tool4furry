# Documentation

Start with [README](../README.md) to run Tool4Furry or [Engineering Playbook](../.agents/playbook.md) to develop and verify changes. [AGENTS.md](../AGENTS.md) routes repository work to the relevant engineering context.

## Guides

- [Site and discovery](site-and-discovery.md) and [Localization](localization.md) cover navigation, routing, content, languages and SEO.
- [UI primitives](ui-primitives.md), [Workbenches](workbenches.md) and [Tool icon prompts](visual/tool-icon-prompts.md) cover shared and specialized interfaces. The live DEV UI Gallery is at `/lab/ui/`.
- [Image processing](image-processing.md), [Browser processing](browser-processing.md) and [Creative QR](creative-qr.md) explain computation, privacy and export boundaries.
- [Background Remover](background-remover.md) covers the DEV inference interface and local asset preparation.
- [Deployment](deployment.md) covers regional hosting and verification.

## Contracts and decisions

Read [Compatibility](../contracts/compatibility.md), [Publication](../contracts/publication.md), [Image processing](../contracts/image-processing.md) and [Upstream dependencies](../contracts/upstream.md) for stable commitments. [Architecture decision records](decisions/README.md) preserve the reasoning behind significant choices.

## Research

- Images: [Browser codec probes](research/browser-image-codecs.md), [codec evaluation](research/image-codec-evaluation.md) and [AVIF quality and metadata](research/image-codec-c2a.md).
- QR: [Encoder evaluation](research/qr-rendering/encoder-evaluation.md), [scan compatibility](research/qr-rendering/scan-compatibility.md) and [image fusion](research/qr-rendering/image-fusion/README.md).
- Graphics and delivery: [WebGPU and 3D Gaussian splatting](research/webgpu-3dgs-browser-graphics-2026-10.md) and [static performance baseline](research/static-performance-baseline.md).
