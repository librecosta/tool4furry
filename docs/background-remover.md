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

The [U²-Net author](https://github.com/xuebinqin/U-2-Net/issues/208) confirms Apache-2.0 for the upstream project and its published checkpoints. The [browser redistribution question](https://github.com/xuebinqin/U-2-Net/issues/409) is still open. The rembg release links the ONNX but does not identify the source checkpoint or provide the conversion recipe. The rembg project’s code license does not establish the license for that binary. Keep this file for local development.

The independent experiment reproduced a candidate from the checkpoint linked by the [pinned U²-Net source](https://github.com/xuebinqin/U-2-Net/tree/ac7e1c817ecab7c7dff5ce6b1abba61cd213ff29). The original download was unreachable locally. A [pinned mirror copy](https://github.com/chenzhizhi0822/U2net/tree/14fc46bac824cc5d87b8e44646a4e0a4362dc38e/saved_models/u2netp) matched the [independently recorded official-link digest](https://github.com/kleinicke/fastforks/blob/main/src/fastforks/matting/models/u2net/card.toml), `e7567cde013fb64813973ce6e1ecc25a80c05c3ca7adbc5a54f3c3d90991b854`. The experiment uses Python 3.10, PyTorch 2.9.1+cpu and ONNX 1.21.0. The opset-17 export retains the float32 `1×3×320×320` input and the principal sigmoid output `1×1×320×320`. The 4,619,396-byte candidate hashes to `7f0a4b283b4ff11c256fa9eb98b82a69af3e5e6dd5f187f941ea5379d5a87ed8`.

For the converted candidate, a photograph, a line-art illustration and a paw-print icon matched the rembg binary on the foreground pixels at the 50% mask threshold in Chrome WASM and WebGPU. The maximum difference in the final 8-bit mask was one level. The official U²-NetP was trained on DUTS. [DUTS](https://saliencydetection.net/duts/) reserves rights in its annotations and identifies ImageNet DET as the source of its training images. It provides a research citation request and download links. The page gives no explicit commercial redistribution permission for its annotations. The candidate establishes a conversion chain for the weights while the applicability of dataset rights remains for release review.

The [fixed Studio model card](https://huggingface.co/studioludens/birefnet-lite-512/blob/962e67969ec6acec9c19fab76acee4f5e22e990c/README.md) identifies the 512×512 ONNX re-export of [ZhengPeng7/BiRefNet_lite](https://huggingface.co/ZhengPeng7/BiRefNet_lite) and lists DIS5K. Its [fixed MIT text](https://huggingface.co/studioludens/birefnet-lite-512/blob/962e67969ec6acec9c19fab76acee4f5e22e990c/LICENSE) includes both ZhengPeng and Studio Ludens V.O.F. The [BiRefNet author](https://github.com/ZhengPeng7/BiRefNet/issues/306) confirms the intended MIT grant for the weights and acknowledges separate dataset restrictions. The [DIS5K terms](https://github.com/xuebinqin/DIS/blob/main/DIS5K-Dataset-Terms-of-Use.pdf) restrict commercial use and distribution of the dataset itself. Review the applicability to redistributed weights before release.

The preparer uses the pinned npm [ONNX Runtime Web 1.31.1](https://www.npmjs.com/package/onnxruntime-web/v/1.31.1) external-WASM browser builds and checks every served module, factory and binary by SHA-256. The [source release](https://github.com/microsoft/onnxruntime/releases/tag/v1.31.1) supplies the MIT license and ThirdPartyNotices. Both complete texts, the model licenses and the attribution index are in [tool notices](../src/tools/background-remover/licenses/).

## Production packaging

After distribution review, pin the approved Quick ONNX URL and identity in the [asset preparer](../scripts/background-remover-package.mjs). Record its conversion and any upstream notices in the served [attribution index](../src/tools/background-remover/licenses/NOTICE.txt). Update the displayed resource size if it changes. Then the existing `pnpm install --frozen-lockfile` and `pnpm build:cn` or `pnpm build:global` commands acquire the exact weights during builds where the Registry marks the tool published for the region. Downloads are verified before use, including in a clean checkout without the experiment. Source files may be reused from ignored `.local/background-remover-sources/` after re-verification. No browser requests go to the upstream hosts.

The output under `dist/<region>/__background-remover/` contains the manifest, content-addressed files and full notices. ONNX and WebGPU WASM files above the host limit are split into 16 MiB parts and verified again against the pinned identity after reassembly. The guide links to the served attribution index. A draft build skips preparation and excludes the route, private code, artwork and resources. A published build fails before generating routes when a production source is missing or invalid. See [host verification](deployment.md#background-remover-assets).
