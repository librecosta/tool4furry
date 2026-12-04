# Background Remover

Background Remover runs a dedicated worker on demand. The tool is registered as a draft and opens at `/tools/background-remover/` in DEV. The tool and its prepared weights are outside both regional production outputs.

## Local setup

Install with the repository's pinned pnpm, then point the preparer at a local directory containing the two R0-E weights.

```powershell
pnpm install --frozen-lockfile
node scripts/prepare-background-remover.mjs "F:/工作/远岸开物/实验/f3-r0-background-removal/public/models"
pnpm dev
```

Open the draft tool on CN at `http://127.0.0.1:4321/tools/background-remover/` or on Global at `http://127.0.0.1:4322/tools/background-remover/`. The preparation script does not download any weights. It writes the verified manifest and immutable resources under ignored `.local/background-remover/`, outside `public/` and `dist/`. The DEV server exposes the same-origin `/__background-remover/` path. The 16 MiB parts fit the [Cloudflare Static Assets](https://developers.cloudflare.com/workers/platform/limits/#static-assets) and [EdgeOne Pages](https://edgeone.cloud.tencent.com/pages/document/176994654809202688) file limits.

## Workbench interface

The workbench accepts a file selection, drop or pasted image. It opens on Original, with PNG export available before inference. Original, Result and Mask share the same view transform. The checkerboard, white and black preview backgrounds affect only the display. On the canvas, drag to pan, pinch or Ctrl/Command-scroll to zoom, and use `0` to fit or `1` for actual size.

One `BackgroundRemoval` controller owns the resident Worker. Selecting a different model or backend releases it. Cancelling or failing keeps the current source, view and last successful PNG. A source replacement discards that result and can reuse an idle session. The last result retains the original probability grid and initial mask. P2 uses that mask as the effective model mask and displays the alpha of the same source-alpha-composited PNG it exports.

The byte counter measures the model and, for WebGPU, the Asyncify WASM stream. Read bytes can come from the HTTP cache or the network. On CPU WASM, ORT streams its paired runtime during the indeterminate initialization stage. Separately loaded JavaScript and runtime factories have no byte indicator. First-use estimates include the complete pinned runtime and model. The asset preparer checks those estimates against the manifest inputs.

Quick Removal defaults to single-thread WASM. Its WebGPU option disables CPU EP fallback. Detailed Removal prefers WebGPU and allows CPU EP fallback for partitioning the same graph. Select WASM explicitly to use the compatibility path. The runtime reports a successfully initialized provider configuration and adapter/device details where available. It does not report a per-node placement breakdown or automatically rerun after failure. Device memory is a coarse hint when the browser provides it.

## Asset provenance

| Asset | Source and fixed identity | SHA-256 |
| --- | --- | --- |
| U²-NetP, `u2netp.onnx` (4,574,861 B) | [rembg v0.0.0 release asset](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) | `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8` |
| Studio Ludens BiRefNet Lite 512 FP16, `model_fp16.onnx` (98,484,532 B) | [studioludens/birefnet-lite-512 at 962e67969ec6acec9c19fab76acee4f5e22e990c](https://huggingface.co/studioludens/birefnet-lite-512/tree/962e67969ec6acec9c19fab76acee4f5e22e990c) | `eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516` |

The [U²-Net author](https://github.com/xuebinqin/U-2-Net/issues/208) identifies Apache-2.0 for the upstream code and published weights and names DUTS as the training data. The exact rembg ONNX conversion, originating checkpoint and redistribution chain are still unconfirmed. The locally validated file is for development only. See the [DUTS terms and citation](https://saliencydetection.net/duts/). The [fixed Studio MIT text](https://huggingface.co/studioludens/birefnet-lite-512/blob/962e67969ec6acec9c19fab76acee4f5e22e990c/LICENSE) attributes ZhengPeng and Studio Ludens V.O.F. Both recorded license texts are kept with the [tool notices](../src/tools/background-remover/licenses/).

The preparer selects the external-WASM browser builds of [ONNX Runtime Web 1.31.1](https://www.npmjs.com/package/onnxruntime-web/v/1.31.1) from the lockfile. It verifies the paired factory and binary hashes against R0-E. The [ONNX Runtime MIT license](https://github.com/microsoft/onnxruntime/blob/main/LICENSE) and [third-party notices](https://github.com/microsoft/onnxruntime/blob/main/ThirdPartyNotices.txt) apply. Complete distribution notices and asset clearance belong to publication review.
