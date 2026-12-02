# Creative QR scan compatibility

## Default preset measurements

On 2026-11-30, at baseline `8cb82b42f1b2`, the local Chromium static candidate downloaded presets carrying `https://example.com`. The sample used a sand background (`#F2E6D6`) with Twilight Bokeh at 50% opacity and each preset's own encoding and Finder defaults. The readback checked text and full UTF-8 bytes with jsQR 1.4.0 and ZXing-C++ 3.1.1. SVG was rasterized to its declared size. Transparent output was checked on white.

In the [default 512 px readback set](default-readback.json), Standard, A1 and C1 passed both readers. Seven presets were recovered by ZXing-C++ only. Neither reader recovered the [SP1 PNG](sp1-default-512.png) in that test. SP1 used DSJ, ECC M, version 2, mask 2 and 45% widths for the color blocks and X strokes. Its 512 px SVG/JPEG and 1024/2400 px PNG also lacked complete readback with both readers. ZXing-C++ reported checksum failures for the SVG/JPEG and 2400 px PNG. Standard passed both readers for each 512 px format.

A2 Cross at 512 px failed both readers. A1 with DSJ Soft or Bracket passed ZXing-C++ only. A1C and C2 at 1024 px failed both readers. Their 512 px PNGs passed ZXing-C++ only. Geometry, settings, background and size affect each result. The maintainer separately reported successful SP1 readback on a physical phone and approved publishing the full tool. The original [candidate measurement](https://github.com/librecosta/tool4furry/blob/47bc92b55c58876da6a2f54e3d75c83102467c8f/docs/evidence/b13-d2-publication/README.md) and [product decision](https://github.com/librecosta/tool4furry/blob/47bc92b55c58876da6a2f54e3d75c83102467c8f/docs/evidence/rc-a/README.md) capture the separate observations.

## Earlier geometry comparisons

[Engine results](engine-results.json) record Chromium 156.0.8078.4, concrete recipes and file/readback results for earlier examples. They used `https://example.com`, normally 513 px for PNG/SVG and 257 px for JPEG. The [recorded conditions and harness](https://github.com/librecosta/tool4furry/tree/47bc92b55c58876da6a2f54e3d75c83102467c8f/docs/evidence/b13-creative-r2-c3-d) preserve exact historical context. These artifacts compare specific geometric patterns, matrix protection and decoding. They do not assert identical output on the current renderer. The earlier [Finder study](https://github.com/librecosta/tool4furry/blob/47bc92b55c58876da6a2f54e3d75c83102467c8f/docs/research/qr-creative-r2/style-finder-inventory.md) records the prototype's reference and geometry tradeoffs. The live catalogs own availability. The protected quiet zone, separation and supported controls are documented in [Creative QR](../../creative-qr.md).

Broader camera, print, perspective and lighting coverage was outside these experiments. Preview scan feedback remains advisory and delivery validates actual file generation separately.
