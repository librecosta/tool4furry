# Background Remover

Background Remover runs a dedicated worker on demand at `/tools/background-remover/`. Its interface, directory copy and static guide are available in every published Global locale and both CN locales through the [regional language routes](localization.md).

## Local setup

Install with the repository's pinned pnpm and prepare the same assets used in production.

```powershell
pnpm install --frozen-lockfile
node scripts/prepare-background-remover.mjs
pnpm dev
```

Open the tool on CN at `http://127.0.0.1:4321/tools/background-remover/` or on Global at `http://127.0.0.1:4322/tools/background-remover/`. The preparer uses the bundled U²-NetP, downloads the pinned BiRefNet file on first use, and reads ONNX Runtime from the locked dependency. It writes the verified manifest, resources and licenses to ignored `.local/background-remover/`. The DEV server exposes those files at the same-origin `/__background-remover/` path.

## Workbench interface

The workbench accepts file selection, drop or paste. You can edit from the original image or use either model to generate an initial mask. Original, Result, Mask and Before / After share the same view transform. Drag the comparison divider to inspect the crop and background alongside the original. Scroll over the canvas to zoom around the pointer, or pinch on a touch screen. Hold Space and drag, or drag with the middle button, to pan without switching tools. The focused canvas supports `+` or `=`, `-`, `0`, `1` and the arrow keys. The info button above the lower-left controls lists the editing shortcuts. Individual tooltips also show their shortcuts.

One `BackgroundRemoval` controller owns the resident Worker. Selecting a different model or backend releases it. The worker returns the original probability grid and initial mask. A successful run adds a history step so the previous mask can be restored. Cancelling or failing leaves the current mask, composition, view and history in place. Source replacement clears editing history and can reuse an idle session.

Brushes, Magic Erase, Magic Restore and mask adjustment edit a byte-per-pixel mask in original image coordinates. Both magic tools sample original pixels in Original or Result and share color matching and region search. The color worker decodes the source once and processes one click at a time against the committed mask. Telegram Sticker Maker shares the image mask tools, tile operations, source preview and color worker. A click that changes the mask adds one undo entry as soon as it completes. The renderer multiplies source Alpha by the mask before applying crop, rotation and flips. A brush gesture records touched mask tiles. Whole-mask edits and composition settings have bounded history. The canvas updates dirty mask regions and the renderer also produces the final export.

The eight preview backgrounds affect Original, Result and Before / After without changing exported pixels. Output can be transparent, solid, a blurred original or an image from a local file or the shared Creative Assets picker. For PNG and WebP with a transparent output background, optional trimming uses effective foreground Alpha. A fully transparent foreground retains the current frame. JPEG requires an opaque result. The export panel and quick export share the settings and resize the finished composition before encoding.

The byte counter measures the model and, for WebGPU, the Asyncify WASM stream. Read bytes can come from the HTTP cache or the network. On CPU WASM, ORT streams its paired runtime during the indeterminate initialization stage. Separately loaded JavaScript and runtime factories have no byte indicator. Resource size includes the complete pinned runtime and model. The inspector shows Ready while the current model and backend have an initialized worker session. The asset preparer checks resource sizes against the manifest inputs.

Both models prefer WebGPU and use single-thread WASM when the browser has no WebGPU adapter. The selected backend is shared by the two models. Quick Removal disables CPU EP fallback in WebGPU. Detailed Removal allows it for partitioning the same graph. A WebGPU failure can be retried with WASM by switching backends and running again. Device memory is the browser's coarse estimate when available.

## Asset provenance

| Asset | Source and fixed identity | SHA-256 |
| --- | --- | --- |
| U²-NetP, `u2netp.onnx` (4,619,396 B) | [Bundled ONNX conversion of the official checkpoint](../src/tools/background-remover/models/u2netp.onnx), Apache-2.0 | `7f0a4b283b4ff11c256fa9eb98b82a69af3e5e6dd5f187f941ea5379d5a87ed8` |
| Studio Ludens BiRefNet Lite 512 FP16, `model_fp16.onnx` (98,484,532 B) | [studioludens/birefnet-lite-512 at 962e67969ec6acec9c19fab76acee4f5e22e990c](https://huggingface.co/studioludens/birefnet-lite-512/tree/962e67969ec6acec9c19fab76acee4f5e22e990c) | `eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516` |

The [U²-Net author](https://github.com/xuebinqin/U-2-Net/issues/208) confirms Apache-2.0 for the upstream project and its published checkpoints. The ONNX conversion uses the checkpoint linked by the [pinned U²-Net source](https://github.com/xuebinqin/U-2-Net/tree/ac7e1c817ecab7c7dff5ce6b1abba61cd213ff29). The [pinned checkpoint copy](https://github.com/chenzhizhi0822/U2net/tree/14fc46bac824cc5d87b8e44646a4e0a4362dc38e/saved_models/u2netp) used for the export matched the [independently recorded official-link digest](https://github.com/kleinicke/fastforks/blob/main/src/fastforks/matting/models/u2net/card.toml), `e7567cde013fb64813973ce6e1ecc25a80c05c3ca7adbc5a54f3c3d90991b854`.

To reproduce the conversion, use Python 3.10, PyTorch 2.9.1+cpu, ONNX 1.21.0 and the upstream `model/u2net.py` with SHA-256 `96dd7a19c7de4f13520ccfc1075ded3350ff4946493be3561b9918a46218f415`. Load the checkpoint into `U2NETP(3, 1)` in eval mode and export the first sigmoid output using `torch.onnx.export` with opset 17, `dynamo=False` and a float32 zero tensor shaped `1×3×320×320`. The input name is `input.1`. Export the float32 `1×1×320×320` output as `foreground_probability`, then rename that graph value and all references to `1959` before checking and saving the model with ONNX.

The [fixed Studio model card](https://huggingface.co/studioludens/birefnet-lite-512/blob/962e67969ec6acec9c19fab76acee4f5e22e990c/README.md) identifies the 512×512 ONNX re-export of [ZhengPeng7/BiRefNet_lite](https://huggingface.co/ZhengPeng7/BiRefNet_lite). Its [fixed MIT text](https://huggingface.co/studioludens/birefnet-lite-512/blob/962e67969ec6acec9c19fab76acee4f5e22e990c/LICENSE) includes ZhengPeng and Studio Ludens V.O.F. The maintainer's distribution decision relies on the model licenses and the author's stated MIT intent for commercial use, conversion and browser redistribution of converted Lite weights. [GitHub clarification](https://github.com/ZhengPeng7/BiRefNet/issues/331) · [Hugging Face clarification](https://huggingface.co/ZhengPeng7/BiRefNet/discussions/23).

Training-data rights remain separate. [DUTS](https://saliencydetection.net/duts/) reserves rights in its annotations and identifies ImageNet DET as the source of its training images. The [DIS5K terms](https://github.com/xuebinqin/DIS/blob/main/DIS5K-Dataset-Terms-of-Use.pdf) restrict commercial use and redistribution of the dataset itself. The effect of those terms on derived weights remains uncertain.

The preparer uses the pinned npm [ONNX Runtime Web 1.31.1](https://www.npmjs.com/package/onnxruntime-web/v/1.31.1) external-WASM browser builds and checks every served module, factory and binary by SHA-256. The [source release](https://github.com/microsoft/onnxruntime/releases/tag/v1.31.1) supplies the MIT license and ThirdPartyNotices. Both complete texts, the model licenses and the attribution index are in [tool notices](../src/tools/background-remover/licenses/).

## Production packaging

After `pnpm install --frozen-lockfile`, run `pnpm build:cn` or `pnpm build:global`. Both builds use the bundled U²-NetP and the [pinned BiRefNet download](https://huggingface.co/studioludens/birefnet-lite-512/resolve/962e67969ec6acec9c19fab76acee4f5e22e990c/onnx/model_fp16.onnx). The preparer verifies downloads before caching them in ignored `.local/background-remover-sources/` and verifies their integrity during packaging. Browsers request packaged assets from the site's own origin.

The output under `dist/<region>/__background-remover/` contains the manifest, content-addressed files and full notices. BiRefNet and WebGPU WASM are split into 16 MiB parts and checked against the pinned SHA-256 after reassembly. The guide links to the served attribution index. See [host verification](deployment.md#background-remover-assets).
