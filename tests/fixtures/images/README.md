# Synthetic image fixtures

Generated for this repository by `scripts/generate-image-fixtures.py` with Pillow 12.3.0, not copied from private projects. Covered by the repository's BSD-3-Clause license. Regeneration is optional and is never run by install/build/CI.

- `transparent.png`: 80×48 RGBA quadrants, including alpha 128 and 0.
- `static.jpg`, `progressive.jpg`, `static.webp`: real encoded variants.
- `orientation-1..8.jpg`: TIFF EXIF orientation values, including mirrors.
- `animated.png` / `animated.webp`: two real frames; must be rejected.
- `wrong-extension.jpg`: PNG bytes under a JPEG filename.
- `text-marker.png`: animation-looking text inside a normal tEXt chunk.
- `truncated.png`, `empty.png`, `unsupported.gif`, `over-*.png`: rejection cases. The GIF stub and oversized headers are not decode-success samples.

Run `python scripts/generate-image-fixtures.py --large` in a Python environment with Pillow to also create deterministic 16MP noise JPEG and solid/long-edge images outside the repository under `../.validation/converter-v04b/samples`. Do not copy those large files into production or git.

The optional photographic browser sample is separately attributed in the [browser codec probes](../../../docs/research/browser-image-codecs.md#converter-core-probe); it is not stored here.

The two small synthetic Q2 intake samples in `avif/` exercise Sharp's alpha and nonzero base field width (`sharp-alpha.avif`) and FFmpeg's unspecified primaries and transfer (`ff8.avif`). Neither is output from the site's encoder.
