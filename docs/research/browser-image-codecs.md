# Browser image codec probes

These local probes distinguish real decode and encode capability. The first measurement used desktop Windows Chromium 155 on 2026-10-09. Current formats and validation live in [Image processing](../image-processing.md) and its [contract](../../contracts/image-processing.md).

## Native capability probe

From the repository root, run `python -m http.server 4387 --bind 127.0.0.1 --directory scripts/spikes` and open `http://127.0.0.1:4387/image-capabilities.html`. Select **Run local probe**. The [page](../../scripts/spikes/image-capabilities.html) tests browser-generated patterns and fixed [32×32 inputs](../../scripts/spikes/fixtures/). It has no dependency on the production UI or routes. The [encoding verdict](../../scripts/spikes/encoding-verdict.js) is also covered by [unit tests](../../tests/encoding-verdict.test.ts).

| Requested format | Fixed sample decoded | Observed output |
| --- | --- | --- |
| PNG | 32×32 | PNG, 158 B, alpha preserved |
| JPEG | 32×32 | JPEG, 780 B, white matte |
| WebP | 32×32 | WebP, 634 B, alpha preserved with small color changes |
| Unsupported test type | N/A | PNG fallback, rejected as the requested format |

A reference WebP served as `application/octet-stream` still decoded. The transfer type and actual file type are separate. A malformed PNG failed decode, a zero-sized canvas returned no Blob, and one bounded 2048×2048 PNG roundtripped. The checks do not establish device limits, browser-wide compatibility or a complete resource-lifetime test. See the [original measurement](image-capabilities-chromium.json).

## Converter core probe

With DEV stopped, run `node scripts/serve-converter-probe.mjs` and open `http://127.0.0.1:4388/scripts/spikes/converter-core.html`. The [server](../../scripts/serve-converter-probe.mjs) and [test-only core entry](../../scripts/spikes/converter-core.ts) exercise actual codec and output checks. [Synthetic fixtures](../../tests/fixtures/images/README.md) describe how to generate optional larger samples outside the tracked tree. The historical photo was Benjamin Gimmel's *A Wild Cherry (Prunus avium) in flower*, [Google WebP Gallery](https://developers.google.com/speed/webp/gallery1) sample 4, attributed as CC BY-SA 3.0. The photo is supplied separately for optional local use.

[Codec evaluation](image-codec-evaluation.md) and [AVIF quality and metadata](image-codec-c2a.md) give comparative measurements and their own reproduction limits.
