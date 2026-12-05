# Background Remover

Background Remover runs a dedicated worker on demand. The tool is registered as a draft and opens at `/tools/background-remover/` in DEV. The tool and its prepared weights are outside both regional production outputs.

The DEV tool uses the normal [regional language routes](localization.md). Its interface, directory copy and static guide are available in every published Global locale and both CN locales.

## Local setup

Install with the repository's pinned pnpm, then point the preparer at a local directory containing the two R0-E weights.

```powershell
pnpm install --frozen-lockfile
node scripts/prepare-background-remover.mjs "F:/工作/远岸开物/实验/f3-r0-background-removal/public/models"
pnpm dev
```

Open the draft tool on CN at `http://127.0.0.1:4321/tools/background-remover/` or on Global at `http://127.0.0.1:4322/tools/background-remover/`. The preparation script does not download any weights. It writes the verified manifest and immutable resources under ignored `.local/background-remover/`, outside `public/` and `dist/`. The DEV server exposes the same-origin `/__background-remover/` path. The 16 MiB parts fit the [Cloudflare Static Assets](https://developers.cloudflare.com/workers/platform/limits/#static-assets) and [EdgeOne Pages](https://edgeone.cloud.tencent.com/pages/document/176994654809202688) file limits.

## Workbench interface

The workbench accepts file selection, drop or paste. You can edit from the original image or use either model to generate an initial mask. Original, Result, Mask and Before / After share the same view transform. Drag the comparison divider to inspect the crop and background alongside the original. Use View to pan, pinch or Ctrl/Command-scroll to zoom, and use the canvas controls for Fit or Actual size. The info button above the lower-left controls lists the current shortcuts. Individual tooltips also show their shortcuts.

One `BackgroundRemoval` controller owns the resident Worker. Selecting a different model or backend releases it. The worker returns the original probability grid and initial mask. A successful run adds a history step so the previous mask can be restored. Cancelling or failing leaves the current mask, composition, view and history in place. Source replacement clears editing history and can reuse an idle session.

Brushes, Magic Erase, Magic Restore and mask adjustment edit a byte-per-pixel mask in original image coordinates. Both magic tools sample original pixels in Original or Result and share color matching and region search. The color worker decodes the source once and processes one click at a time against the committed mask. A click that changes the mask adds one undo entry as soon as it completes. The renderer multiplies source Alpha by the mask before applying crop, rotation and flips. A brush gesture records touched mask tiles. Whole-mask edits and composition settings have bounded history. The canvas updates dirty mask regions and the renderer also produces the final export.

The eight preview backgrounds affect Original, Result and Before / After without changing exported pixels. Output can be transparent, solid, a blurred original or an image from a local file or the shared Creative Assets picker. For PNG and WebP with a transparent output background, optional trimming uses effective foreground Alpha. A fully transparent foreground retains the current frame. JPEG requires an opaque result. The export panel and quick export share the settings and resize the finished composition before encoding.

The byte counter measures the model and, for WebGPU, the Asyncify WASM stream. Read bytes can come from the HTTP cache or the network. On CPU WASM, ORT streams its paired runtime during the indeterminate initialization stage. Separately loaded JavaScript and runtime factories have no byte indicator. Resource size includes the complete pinned runtime and model. The inspector shows Ready while the current model and backend have an initialized worker session. The asset preparer checks resource sizes against the manifest inputs.

Both models prefer WebGPU and use single-thread WASM when the browser has no WebGPU adapter. The selected backend is shared by the two models. Quick Removal disables CPU EP fallback in WebGPU. Detailed Removal allows it for partitioning the same graph. A WebGPU failure can be retried with WASM by switching backends and running again. Device memory is the browser's coarse estimate when available.

## Asset provenance

| Asset | Source and fixed identity | SHA-256 |
| --- | --- | --- |
| U²-NetP, `u2netp.onnx` (4,574,861 B) | [rembg v0.0.0 release asset](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) | `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8` |
| Studio Ludens BiRefNet Lite 512 FP16, `model_fp16.onnx` (98,484,532 B) | [studioludens/birefnet-lite-512 at 962e67969ec6acec9c19fab76acee4f5e22e990c](https://huggingface.co/studioludens/birefnet-lite-512/tree/962e67969ec6acec9c19fab76acee4f5e22e990c) | `eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516` |

The [U²-Net author](https://github.com/xuebinqin/U-2-Net/issues/208) identifies Apache-2.0 for the upstream code and published weights and names DUTS as the training data. The exact rembg ONNX conversion, originating checkpoint and redistribution chain are still unconfirmed. The locally validated file is for development only. See the [DUTS terms and citation](https://saliencydetection.net/duts/). The [fixed Studio MIT text](https://huggingface.co/studioludens/birefnet-lite-512/blob/962e67969ec6acec9c19fab76acee4f5e22e990c/LICENSE) attributes ZhengPeng and Studio Ludens V.O.F. Both recorded license texts are kept with the [tool notices](../src/tools/background-remover/licenses/).

The preparer selects the external-WASM browser builds of [ONNX Runtime Web 1.31.1](https://www.npmjs.com/package/onnxruntime-web/v/1.31.1) from the lockfile. It verifies the paired factory and binary hashes against R0-E. The [ONNX Runtime MIT license](https://github.com/microsoft/onnxruntime/blob/main/LICENSE) and [third-party notices](https://github.com/microsoft/onnxruntime/blob/main/ThirdPartyNotices.txt) apply. Complete distribution notices and asset clearance belong to publication review.
