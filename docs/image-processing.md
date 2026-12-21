# Image processing

[Image Core](../src/tools/image/) provides bounded container inspection, actual decode, orientation, metadata decisions, encoding and output checks. Inspect before decoding, apply orientation once, and verify format, dimensions, alpha policy and decodability before marking a result ready. [Image processing contract](../contracts/image-processing.md) covers resource and privacy commitments. [Codec research](research/browser-image-codecs.md) describes the distinction between browser claims and verified encode capability.

## Raster intake

Use [picker hints](../src/tools/image/formats.ts) for discovery and [inspection](../src/tools/image/inspect-image.ts) for actual file content. Ordinary stills include PNG, JPEG/JFIF, WebP, common BMP, GIF and supported 8-bit SDR AVIF. HEIC/HEIF requires a readable primary image and native decoding. SVG stays in its dedicated pipeline. Only Image Converter opens ICO directories. Its [bounded reader](../src/tools/image/ico-reader.ts) verifies each PNG or uncompressed Windows DIB separately, normalizes valid entries to clean PNGs and defaults to the largest valid entry.

Use `readImageSource` followed by `decodeChecked` when building a preview immediately. Close that bitmap after drawing bounded previews. Use `acceptImage` for a verified source when no immediate pixel work follows. Input AVIF inspection allows variable item offsets and unspecified SDR color fields. Only output validation checks the pinned encoder layout and AV1 sequence.

Static editors freeze supported animated GIF, WebP and APNG inputs once, then label that choice. APNG requires an actual animation track to avoid exporting a poster. Sticker animation, original-byte archives and lossless metadata operations have their own policies. Keep paste scoped to the active image target and preserve text editing.

Desktop intake allows long edges up to 16,383 pixels under the same 40 MP ceiling. Mobile and tool-specific budgets still apply. Never use the AVIF encoder budget to decide whether a source can be decoded.

## Conversion and geometry

[Placement](../src/tools/image/placement.ts) takes oriented source pixels and a target canvas. Fit positions the entire image in the free space, rounding the image size once and leaving an odd extra pixel on the right or bottom. Fill constrains the sampled region around a normalized point in the current crop. Stitcher keeps its original fraction of hidden overflow. These coordinates have different meanings. Raster icons render each size from the original, while SVG icons use the same contained rectangle for their viewport.

Resize applies a square or fixed canvas to the single selection or each batch original. Natural padding adds the margin outside the longest edge. Fixed margins consume space inside the target. Check the final canvas against the device and encoder budgets before allocation. A per-file batch frame overrides the default until reset. Bounded thumbnails, the active preview and export share [one drawing operation](../src/tools/image-resize-crop/drawing.ts).

[Output choices](../src/tools/image/output.ts) are independent of intake. Image Converter and SVG share a [PNG-in-ICO writer](../src/tools/image/ico.ts). Each size is rendered from the original. BMP defaults to opaque BGR24 with a matte. Transparent BMP uses explicit V5 BGRA masks. Both BMP modes are re-encoded even when the source is BMP.

AVIF requires both the single-thread Worker and successful native readback. [Encoding limits](../src/tools/image/limits.ts) apply to the rendered size. Mobile and ambiguous devices keep the conservative limit. Desktop supports 4K including transparency, with extra headroom for opaque 4:2:0 photos. The worker checks actual alpha before initializing the encoder. PNG cleanup checks chunk CRCs before removing the recognized trailing Firefox marker and validates the remaining stream.

- [Telegram Sticker Maker](telegram-sticker-maker.md) defines browser-local static sticker composition, encoding and validation, with optional segmentation from Background Remover.

- [Image Converter](../src/tools/image-converter/) uses a single effective parameter model for Quick/Advanced. Its [session](../src/tools/image-converter/session.ts) owns batch/source/settings/request identity, original and output previews, retries and valid output snapshots. Browser-native formats follow genuine capability checks. Same-format Quick picks passthrough only when the privacy policy allows it. Supported safe metadata cleanup can avoid re-encoding. AVIF output requires browser Worker and WebAssembly support and loads the bounded [AVIF encoder](../src/tools/image/avif-encoder.ts) on demand. Surface errors rather than silently changing the target. Download individual verified results or an eligible ZIP. [Converter tests](../tests/converter-session.test.ts) cover state and delivery.
- [Resize & Crop](../src/tools/image-resize-crop/) separates oriented Source pixels, a committed integer Crop rectangle and Output dimensions and encoding. [Geometry](../src/tools/image-resize-crop/geometry.ts) owns bounds, ratio and canvas projection rules. [Render](../src/tools/image-resize-crop/render.ts) draws from Source directly, then encodes and validates. Responsive preview and unfinished input are separate from output. Preview and export retain task identity across source/settings changes.
- [Image Compressor](../src/tools/image-compressor/) compares the actual encoded output against source and requested target. A target size is a bounded attempt. Expose misses or larger results honestly. [Image Watermark](../src/tools/image-watermark/) keeps watermark geometry and opacity consistent across preview/output and applies its output privacy rules to newly encoded images. Source inputs remain untouched.

- [Avatar Cropper](../src/tools/avatar-cropper/) frames a single oriented image against a fixed square. Cover keeps the square inside the transformed source rectangle, including when the source is rotated. Padding uses the rotated bounds for its 100% fit and allows movement in the remaining space. Each mode remembers its own position and zoom. The main canvas, seven pixel-size previews, individual file and avatar pack use the same normalized transform and shape renderer. Each size is rendered from the retained bitmap. Platform size presets are conveniences for choosing the output size.

## Image Object Remover

[Image Object Remover](../src/tools/image-object-remover/) changes only selected pixels with nonzero alpha. Both methods preserve decoded alpha and hidden RGB. Drag with the right button to erase a selection, use brackets to resize the brush and hold X to see the original. Local Repair needs no model. AI Erase loads the [fixed MI-GAN core](../src/tools/image-object-remover/licenses/migan-NOTICE.txt) and the shared ONNX Runtime on first use. Run `node scripts/prepare-background-remover.mjs` before [local testing](background-remover.md). Regional builds include the core in the shared model manifest when Image Object Remover is published. The bundled core can be reproduced with `python scripts/extract-migan.py migan_pipeline_v2.onnx migan-v2-core512.onnx` using the versions in the script.

## Metadata and image collections

[Image Stitcher](../src/tools/image-stitcher/) reads images locally. Preview and export share a browser-computed layout, including manual seam trims and per-image framing. The browser generates the download on the device. PNG can stream in strips where compression streams are available. Browser codecs, pixel budgets and device memory limit output dimensions.

[EXIF Metadata](../src/tools/exif-metadata/) supports read-only inspection and an explicit cleaning action. The verified cleaner preserves necessary orientation and supported color descriptors while removing recognized metadata. It reports unsupported/unsafe structures. The Converter's opt-in author/copyright path is explicitly narrower than general metadata preservation. [Metadata delivery tests](../tests/converter-metadata-delivery.test.ts) exercise the relevant encoding and roundtrip cases.

[Comic Page Organizer](../src/tools/comic-page-organizer/) owns stable page order, selection, naming, thumbnail tasks and export snapshots. ZIP/CBZ preserves original bytes by default, which can preserve source metadata. An explicit format choice re-encodes and verifies each page. PDF follows its own embedding/rendering rules. Large archive output can stream with bounded memory, user-selected destination, cancellation and commit checks. Consult its definition and tests for actual limits and formats.

## Color tools

[Palette Extractor](../src/tools/palette-extractor/) samples locally, manages editable palette entries and uses a separate share composition for image export. Preview/sampling state and current output ownership belong to the tool. See its [Color Thief notice](../src/tools/palette-extractor/colorthief.NOTICE.txt). [Color Contrast](../src/tools/color-contrast/) computes contrast for the displayed colors and reports WCAG checks according to text size and use. Application theme colors and editing controls do not change the user's chosen values or creative output.
