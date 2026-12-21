# Image processing contract

Browser-local tools process and preview user files without uploading or persisting them. Site codec assets are downloaded independently. Use [the core limits](../src/tools/image/limits.ts), active adapters and tool-specific settings for exact budgets and format support.

## Input and output integrity

Treat extension and MIME as hints. Apply bounded container, dimension, frame, orientation and budget checks and genuine decode. Reject malformed structures and unsupported variants. For a supported animation in a static editor, identify the first complete frame explicitly and use it consistently for preview and delivery. Keep original-byte archives, lossless metadata and animation-aware workflows distinct. Apply orientation once. Preview, decoded dimensions and delivered orientation must agree. Passthrough can retain a valid orientation tag. Honor alpha and JPEG matte settings. Output must match its selected format, dimensions, byte/container checks and actual decodability. Surface failure instead of silently changing format, reducing dimensions to bypass a limit, or returning an incomplete image. A valid result can be larger than its source.

## Metadata and privacy

- Default `privacy-v1` removes recognized common source metadata such as EXIF/GPS, XMP, IPTC and text comments. Necessary supported orientation/color descriptors can survive. The policy cannot remove pixel watermarks, steganography or unknown private data.
- Quick same-format PNG/JPEG/WebP can reuse verified original bytes when safe or use verified lossless cleanup. When cleanup cannot be verified, report failure and leave an explicit Advanced choice. AVIF Quick uses re-encoding with safe metadata rules.
- Advanced `author-rights-v1` optionally retains only verified JPEG Artist/Copyright for supported JPEG/PNG/WebP outputs. Bound and validate reads and write a minimal structure. Apply base cleaning, allowlisted writeback and final verification in that order. Unsupported combinations fail or remain unavailable. Preserving metadata does not establish C2PA signature validity. The source file stays unchanged, and policy changes affect result validity.
- Comic ZIP/CBZ defaults to original page bytes, which can contain source metadata. Explicit conversion validates output page by page. Comic PDF has separate bounds and supported embedding rules. Large archive streaming keeps ZIP32, real-byte budgets and backpressure, handles cancellation/failure, and validates the snapshot before commit. EXIF Metadata uses an explicit, lossless cleanup step with its supported orientation and structure rules.

## Tasks, delivery and resources

Each tool owns files, settings, source/request versions and resources. Only ready, verified results linked to the current state can be delivered. Retries preserve explicit format choices. Name-only changes do not encode again, and batch ZIP snapshots recheck current result versions, names and order before download. On a shared serial lane, native work that cannot stop still owns it until it completes. Cancel or retire async work as supported, discard stale responses and release assets. AVIF output loads the bounded single-thread worker on demand, resets on cancellation/timeout and can recreate it.

[Resize & Crop geometry](../src/tools/image-resize-crop/geometry.ts) keeps committed integer coordinates in oriented Source pixels and [renders](../src/tools/image-resize-crop/render.ts) from that source directly to the output. Projection and draft input do not change the source. Tool URL owners release Bitmap, Canvas, object URL and Worker resources on replacement or retirement. A dialog closes without invalidating a URL still used by another view. Shared file primitives present caller-owned state. See [Image processing guide](../docs/image-processing.md) and [ADR-0002](../docs/decisions/0002-browser-local-image-processing.md).
