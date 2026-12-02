# Creative QR

[QR Code Generator](../src/tools/qr-code-generator/) is published in both regions. Standard QR encodes and draws the baseline symbol. Creative presets use the same payload and 2D matrix, with separate style, finder, paint and geometry. The current renderer uses validated artwork primitives, with one scene shared by preview and export. Earlier 3D approaches are historical. See the live [definition](../src/tools/qr-code-generator/definition.ts) for supported formats, controls and limits.

## Payload and recipe

[Content definitions](../src/tools/qr-code-generator/content/registry.ts) handle text, URLs and structured forms. Each form validates and serializes its own protocol, including field escaping for Wi-Fi and vCard, URL encoding for fields that require it and reproducible date/time rules for events. Keep raw text, Unicode and whitespace where the protocol permits it. Preview and delivery use the same committed content and expected UTF-8 bytes. Length restrictions and encoder capacity are separate checks. Work stays local. Sensitive Wi-Fi fields remain in the current workbench state and are not uploaded or saved in persistent settings.

The [current recipe validator](../src/tools/qr-code-generator/recipe/creative.ts) owns field types, schema and module revisions, seed, protection and accepted source references. Unknown or invalid structures are rejected. Export settings such as format, dimensions and background inclusion are independent of recipe data. Engine, style and finder catalogs are live implementation, with preset defaults separate from explicitly pinned settings.

## Matrix and rendering

The [matrix adapter](../src/tools/qr-code-generator/matrix/creative-matrix.ts) encodes the payload using qrcode. [Classification](../src/tools/qr-code-generator/matrix/classification.ts) independently identifies data, finders and separators, timing, alignment, format/version and the fixed dark module. [Topology tests](../tests/qr-matrix.test.ts) compare function locations against the pinned encoder's `reservedBit`. Quiet zone and separators stay clear. Finder geometry stays within its own region. Timing and alignment support their existing standard/artistic choices, and halftone artwork preserves protected centers. Paint, gradients and opacity operate on explicit artwork geometry. The renderer builds bounded primitives rather than accepting raw SVG or CSS.

The [halftone image field](../src/tools/qr-code-generator/engines/halftone/image-field.ts) is separate from the artwork background. Programmatic, catalog and local sources follow their own loading, revision and disposal paths. Catalog thumbnails and high-resolution selections load separately. Local files are inspected and decoded locally. [Background state](../src/tools/qr-code-generator/background.ts) and current resource owners protect against late loads, and the tool retires stale file exports.

## Readback and delivery

Preview readback checks scanning as a guide. A failed preview does not block a successfully generated file. Delivery validates the real format and current recipe/request. SVG is self-contained, PNG supports transparency, and JPEG applies its selected matte. A graphics-only export omits the background layer. See [delivery tests](../tests/qr-export.test.ts), [encoder notice](../src/tools/qr-code-generator/qrcode.NOTICE.txt) and [decoder notice](../src/tools/qr-code-generator/verification/jsqr.NOTICE.txt).

The SP1 Composition preset remains available. Historical software readback failed for particular default outputs. The maintainer separately reported successful physical-phone readback. [Scan compatibility](research/qr-rendering/scan-compatibility.md) documents those conditions. [Encoder evaluation](research/qr-rendering/encoder-evaluation.md) and the separate [DEV image-fusion experiment](research/qr-rendering/image-fusion/README.md) describe research outside the production workbench.
