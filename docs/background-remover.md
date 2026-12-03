# Background Remover

Background Remover runs a dedicated worker on demand. P1 is available in the DEV Lab at `/lab/background-remover/`. The tool and its prepared weights are outside both regional production outputs.

## Local setup

Install with the repository's pinned pnpm, then point the preparer at a local directory containing the two R0-E weights.

```powershell
pnpm install --frozen-lockfile
node scripts/prepare-background-remover.mjs "F:/工作/远岸开物/实验/f3-r0-background-removal/public/models"
pnpm dev
```

Open the DEV Lab on CN at `http://127.0.0.1:4321/lab/background-remover/` or on Global at `http://127.0.0.1:4322/lab/background-remover/`. The preparation script does not download any weights. It writes the verified manifest and immutable resources under ignored `.local/background-remover/`, outside `public/` and `dist/`. The DEV server exposes the same-origin `/__background-remover/` path. The 16 MiB parts fit the [Cloudflare Static Assets](https://developers.cloudflare.com/workers/platform/limits/#static-assets) and [EdgeOne Pages](https://edgeone.cloud.tencent.com/pages/document/176994654809202688) file limits.

For an isolated local smoke check, stop the Astro DEV servers with `pnpm dev stop`, then run `node scripts/preview-background-remover.mjs` and open `http://127.0.0.1:4322/`. This uses the same Lab component, worker and asset middleware on the fixed Global port.

## Workbench interface

Create one `BackgroundRemoval` controller per workbench. Its change callback reports phases, measured resource bytes, dimensions, initialized runtime, failures and the last successful result. Use `removalElapsed` with a UI clock for elapsed time. Selecting a different model or backend releases the resident worker. Cancel terminates it and keeps the last successful result. Keep the source file in workspace state and match a displayed result to its input through `lastResult.image`.

The byte counter measures the model and, for WebGPU, the Asyncify WASM stream. Read bytes can come from the HTTP cache or the network. On CPU WASM, ORT streams its paired runtime during the indeterminate initialization stage. Separately loaded JavaScript and runtime factories have no byte indicator. The probability grid stays FP32. The editable initial mask has one byte per original pixel before applying source alpha. The PNG multiplies the interpolated, remapped alpha by the original image alpha.

Quick Removal defaults to single-thread WASM. Its WebGPU option disables CPU EP fallback. Detailed Removal prefers WebGPU and allows CPU EP fallback for partitioning the same graph. Select WASM explicitly to use the compatibility path. The runtime reports a successfully initialized provider configuration and adapter/device details where available. It does not report a per-node placement breakdown or automatically rerun after failure. Device memory is a coarse hint when the browser provides it.

## Asset provenance

| Asset | Source and fixed identity | SHA-256 |
| --- | --- | --- |
| U²-NetP, `u2netp.onnx` (4,574,861 B) | [rembg v0.0.0 release asset](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) | `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8` |
| Studio Ludens BiRefNet Lite 512 FP16, `model_fp16.onnx` (98,484,532 B) | [studioludens/birefnet-lite-512 at 962e67969ec6acec9c19fab76acee4f5e22e990c](https://huggingface.co/studioludens/birefnet-lite-512/tree/962e67969ec6acec9c19fab76acee4f5e22e990c) | `eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516` |

The [U²-Net author](https://github.com/xuebinqin/U-2-Net/issues/208) identifies Apache-2.0 for the upstream code and published weights and names DUTS as the training data. The exact rembg ONNX conversion, originating checkpoint and redistribution chain are still unconfirmed. The locally validated file is for development only. See the [DUTS terms and citation](https://saliencydetection.net/duts/). The [fixed Studio MIT text](https://huggingface.co/studioludens/birefnet-lite-512/blob/962e67969ec6acec9c19fab76acee4f5e22e990c/LICENSE) attributes ZhengPeng and Studio Ludens V.O.F. Both recorded license texts are kept with the [tool notices](../src/tools/background-remover/licenses/).

The preparer selects the external-WASM browser builds of [ONNX Runtime Web 1.31.1](https://www.npmjs.com/package/onnxruntime-web/v/1.31.1) from the lockfile. It verifies the paired factory and binary hashes against R0-E. The [ONNX Runtime MIT license](https://github.com/microsoft/onnxruntime/blob/main/LICENSE) and [third-party notices](https://github.com/microsoft/onnxruntime/blob/main/ThirdPartyNotices.txt) apply. Complete distribution notices and asset clearance belong to publication review.
