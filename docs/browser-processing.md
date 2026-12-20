# Browser processing

User files and ordinary tool content are processed in the browser. The application can fetch its own code, fonts, codecs, workers and shared assets. Markdown remote-image preview makes separate requests when the user enables it.

Tool implementations own file/source identity, settings, cancellation, validity and export. Scope heavy dependencies and workers to their users. Validate inputs, bound work, check actual output bytes, and reject late or stale results. Release temporary URLs, decoders, canvas/bitmap data and workers according to their real lifetimes. Reuse shared [UI](ui-primitives.md) and [workbenches](workbenches.md) for presentation.

## Files and documents

- [ZIP Manager](../src/tools/zip-manager/core.ts) checks archive paths, state and expansion budgets, including what was actually decompressed. [Batch File Renamer](../src/tools/batch-file-renamer/) resolves names and collisions in the delivery plan while preserving original file payloads. [File Hash](../src/tools/file-hash/) hashes real input bytes, reports progress for the active task and treats exported checksum text as its own format.
- [PDF Merge](../src/tools/pdf-merge/), [PDF Split](../src/tools/pdf-split/) and [Images to PDF](../src/tools/images-to-pdf/) own file/page validation, order and selection, and generated PDF output. Preview and export carry the same logical input and settings. Verify actual page count and valid bytes.
- PDF Split and [PDF to Images](../src/tools/pdf-to-images/) share [PDF.js loading, rendering and selection](../src/tools/pdf/). Render thumbnails on demand. Raster exports use the requested page viewport and the device image limits, then validate each encoded image before retaining it. Raster conversion uses the same PDF.js document for previews and export.

## Media

[Shared media code](../src/tools/media/) reads track timing, decodes bounded PCM blocks and schedules original audio through [Audition](../src/tools/media/audition.ts). Each tool owns its playback clock, selection and cancellation. Audio Trimmer and Video to Audio share peak analysis, on-demand encoders and positional writes to bounded Blobs or user-selected files.

[Video to Audio](../src/tools/video-to-audio/) processes files serially and selects one audio track per file by ID without decoding video frames. Original copies compatible packets for the full track. Conversion maps track-local clip boundaries to media timestamps and encodes the chosen settings. [Verify the output](../src/tools/video-to-audio/media.ts) after finalization or file close. Only current in-memory results are eligible for ZIP download.

[Audio Trimmer](../src/tools/audio-trimmer/) owns waveform editing, cut plans, fades and preview. Its [encoder adapter](../src/tools/audio-trimmer/encoding.ts) selects the available output settings. The [audio notice](../src/tools/audio-trimmer/audio-trimmer.NOTICE.txt) and [MP3 rebuild guide](../src/tools/audio-trimmer/licenses/README.md) accompany the replaceable worker distribution. The documented historical parity test relinked the supplied native LAME archive to reproduce the deployed WASM bytes. Building LAME from the provided source can yield different bytes.

[Video Frame Extractor](../src/tools/video-frame-extractor/) selects and decodes frames based on the media timeline, tracks real time/frame results and owns image/batch export. Preserve frame ordering and resource/cancellation behavior, validate real output, and consult the tool and tests for codec/format constraints. [Deployment](deployment.md#response-headers) covers worker/WASM delivery.

[Audio & Video to Text](../src/tools/audio-video-to-text/) reads the selected audio track with the shared PCM decoder. Preserve the offset from media playback zero, carry filter state across packets and map each 16 kHz window back to the media using integer sample offsets. Whisper confirms whole segments. Optional quiet-speech gain runs on the continuous recognition stream. Audition always decodes the selected original track at its native rate. Keep the raw text and timestamps separate from the editable transcript shared by Quick and Advanced. A canceled job retains only confirmed segments. A split requires both a cursor position and a media timestamp. Use the [Subtitle Tools serializer](../src/tools/subtitle-tools/core.ts) for validated SRT and WebVTT drafts. See [model delivery and isolation](deployment.md#audio--video-to-text).

## Text and developer tools

[Markdown Editor](../src/tools/markdown-editor/core.ts) sanitizes rendered Markdown. Remote HTTP(S) preview images require the user setting and are requested with no referrer. Export has distinct image and sanitization rules and keeps the [article stylesheet](../src/tools/markdown-editor/article.css). Keep source editing independent of preview output and preserve exact source for the Markdown download.

[Text Cleaner](../src/tools/text-cleaner/) applies the chosen transformations to user text. [Text Diff](../src/tools/text-diff/) compares input in tool-owned state and carries the correct snapshot into the report. [JSON](../src/tools/json-formatter/), [CSV/JSON](../src/tools/csv-json-converter/), [Subtitles](../src/tools/subtitle-tools/), [URL/Base64](../src/tools/url-base64/) and [UUID](../src/tools/uuid-generator/) keep syntax, identifiers, encodings and serialized output independent from interface translation. Preserve structured values and whitespace where the selected operation requires it. [Timestamp Converter](../src/tools/timestamp-converter/) distinguishes epochs, units, timezone/DST interpretation and localized presentation. [Regex Tester](../src/tools/regex-tester/regex.worker.ts) runs bounded work in a cancellable worker with a timeout, keeps results bound to the active request, and preserves literal regex and match details.

## Creative output

[Code Image](../src/tools/code-image-generator/) keeps editor state separate from the export composition. Background sources and syntax/theme assets are scoped to their consumers. An export uses the current artwork layers, resolved images and requested dimensions/format, independent of editor chrome. [SVG Converter](../src/tools/svg-converter/core.ts) limits untrusted SVG to supported safe content and excludes active/external resources. Validate output dimensions and format. Keep the tool's preview, editing and file export paths distinct. [Creative QR](creative-qr.md) covers its own payload and render contracts.
