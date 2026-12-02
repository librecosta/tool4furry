# Static delivery performance baseline

This historical comparison used two local formal static builds, starting from `3f42abe1812e`. The [full measurement record](https://github.com/librecosta/tool4furry/blob/47bc92b55c58876da6a2f54e3d75c83102467c8f/docs/evidence/rc-b/README.md) is fixed to the recorded revision. These are Windows loopback measurements and do not describe production CDN latency or current user performance.

## Method

The build used Node 24.22.1 and pnpm 12.8.1. Chromium 158.0.8127.37 used a 1280×900 dark viewport, 2× CPU slowdown, 30 ms RTT, 20 Mbps down and 10 Mbps up. Each page used a clean BrowserContext, then a second navigation to the same URL for warm cache. The initial window ended 3.2 seconds after load. Representative runs used two or three samples and the table reports medians. CDP recorded network transfer. PerformanceObserver recorded LCP, CLS and tasks over 50 ms. The server used gzip level 6, revalidation for stable URLs, and cacheable fingerprinted files. Single-page HTML was also measured with Brotli quality 5. Tool actions were sampled separately. The original scratch harness was local and is not bundled.

## Selected observations

| English page | Raw HTML kB | gzip 6 kB | Brotli 5 kB | Cold requests | Cold transfer kB | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 114.3 → 114.3 | 23.0 → 23.0 | 20.7 → 20.7 | 51 → 51 | 805.4 → 805.6 | 0 → 0 |
| QR Code Generator | 1349.7 → 158.6 | 150.8 → 34.8 | 57.8 → 31.3 | 121 → 117 | 743.9 → 641.8 | 0.288 → 0.00012 |
| Code Image Generator | 192.3 → 152.6 | 61.0 → 30.0 | 56.4 → 26.8 | 114 → 107 | 706.0 → 652.1 | 0.638 → 0.00146 |
| Regex Tester | 139.2 → 138.2 | 30.2 → 30.0 | 27.3 → 27.1 | 105 → 90 | 524.9 → 500.2 | 0.149 → 0.00086 |

Home and directory kept small initial JavaScript. Tool-specific CSS filtering reduced initial CSS on sampled tools. QR reused generated preset SVGs instead of embedding copies in HTML, and the Code Image gallery used fingerprinted thumbnails. Both tools reserved space for their loading content. Tool LCP shifted with the sampled timings, home long tasks varied, and a separate Regex baseline also measured CLS about 0.00086. QR warm transfer rose about 2.9 kB from fixed-path SVG revalidation.

Font transfer on Traditional Chinese, Japanese and Russian homepages was respectively 1047.2, 691.8 and 57.7 kB in the final measurement. Russian included about 20 kB of Cyrillic. Opening the English language menu after the final change requested one additional font (10.0 kB), down from seven (366.3 kB). System fonts and glyph coverage influence these values.

Disk size and request size answer different questions. The output changed from 896 to 915 files for CN and 1703 to 1723 for Global. The largest artifact on both was the 3,485,872-byte AVIF encoder WASM. Audio's sampled MP3 export fetched codec and worker resources during the operation. See [Deployment](../deployment.md) for runtime and host checks.
