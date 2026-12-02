---
name: add-tool
description: Add a new Tool4Furry browser tool or integrate a new tool into the existing registry, lazy runtime, localized content and shared workbench. Use when adding a tool.
---

# Add a Tool

Use the repository guidance and [Architecture](../../architecture.md), [Design](../../design.md) and [Playbook](../../playbook.md). Start with an existing tool of a comparable shape and the actual registry, loader, content and verification code. Decide the intended user workflow, inputs, outputs, relevant constraints and supported regions with the task. Do not invent product modes, paid gates or publication eligibility.

## Define and connect

1. Create the tool implementation and its definition under `src/tools/` following the existing structure. Choose a stable slug, meaningful metadata, taxonomy, mode, status and regions from the existing types. Keep implementation out of the metadata import graph.
2. Register it in `src/tools/registry.ts` and add its literal lazy loader in `src/tools/loaders.ts` using the matching build-availability flag and existing pattern. Check `src/tools/build-availability.ts`, `validate-registry.ts` and the actual registry projection. Do not add a second availability switch. Confirm the intended DEV and formal route visibility; Published determines source eligibility. Hosting is a separate step.
3. Implement the tool's own data, settings, computation, task state, result validity and resource lifecycle. Reuse `src/ui/`, `src/workbench/` and the live `/lab/ui/` Gallery for shared capabilities. Choose the appropriate file, text, Canvas or specialist layout. Keep Worker/WASM, codecs, fonts, styles and creative resources with their actual consumers. For file processing, verify the real encoded output, its format and privacy semantics.
4. Add typed English source messages and required locale resources using the established `src/i18n/resources/` ownership. Provide actual static tool content and SEO through the existing `src/site/` content structure. Inspect current tools for exact entry points. Keep UI messages separate from user data and machine output. Provide truthful limitations, consistent default English demo content and translated UI. Use the shared locale and region configuration. See [Localization](../../../docs/localization.md).
5. Keep third-party attribution, source/rebuild material and private resource delivery with their owners when introducing a dependency or asset. Add relevant behavior and integration tests using existing test patterns.

## Worked wiring

Image Converter provides a compact reference. The [definition](../../../src/tools/image-converter/definition.ts) feeds the [Registry](../../../src/tools/registry.ts). Its [loader](../../../src/tools/loaders.ts) uses `import.meta.env.DEV || import.meta.env.T4F_TOOL_IMAGE_CONVERTER_AVAILABLE` and the literal `import('./image-converter/ImageConverter')`. The [tool content map](../../../src/site/tool-content.ts) keys `imageConverterContent` by `image-converter`. The [message resources map](../../../src/i18n/resources.ts) uses the same tool ID. Follow the tool and the current validation paths for the exact metadata and resource types.

## Verify and deliver

Run the relevant registry/content, localization, type and behavior checks, and the affected regional builds with their existing artifact guards. Exercise the new tool's actual core workflow in a browser, including real export/readback when the tool produces files. Check keyboard and responsive behavior where affected. If the loading/qualification mechanism itself changes, follow the graph-fixture procedure in Playbook. Inspect the resulting diff, report actual checks and gaps, and follow the requested delivery scope. Update current engineering knowledge only when the change actually alters it; Keep edits focused on the new tool.
