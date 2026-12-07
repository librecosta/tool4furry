# Telegram Sticker Maker

The static processor runs in the browser. The workbench chooses a workflow, a target and an interaction mode. Quick is the default interaction mode. The processor uses the same effective settings in either mode. `stickerDefaults()` returns Photo and Sticker settings. Photo uses U²-NetP, 5% padding, a white outline and a soft black shadow. Artwork keeps the original image with 2% padding and effects off. Both trim transparent margins at alpha 1 by default and use Auto encoding.

## Workbench and collection

The draft workbench is available in [CN DEV](http://127.0.0.1:4321/tools/telegram-sticker-maker/) and [Global DEV](http://127.0.0.1:4322/tools/telegram-sticker-maker/). Choose, drop or paste one or more images. The same collection shows a single editor, a Quick grid or an Advanced editor with a sortable asset rail. Current asset, batch selection and the Global/Current inspector scope are independent. Dropping or pasting adds files. Replace keeps the collection slot and applicable overrides, name and emoji while resetting geometry and processing data for the old file.

Workflow sets the global defaults and preserves individual edits. Each asset inherits individual fields, including nested outline and shadow settings. Reset Global restores workflow defaults. Reset Current clears that asset's overrides, geometry and custom filename. Reset All restores global defaults and clears processing overrides and geometry throughout the collection. Encoding combines format and WebP quality only when applicable. Pixel crop, position, rotation and flips belong to an asset. Effect lengths use a 512 px reference scale and are converted when composing to a target. Result shows the verified file when available. The canvas can show composition during an update, and preview controls affect only display. A continuous gesture creates one undo entry and previews the current asset first.

One StickerProcessor runs a serial queue and reuses the selected model session across assets. The current asset has priority when the processor becomes free. The session keeps metadata for each source, one decoded source at a time, bounded-output composition pixels, the encoded preview Blob and any model-size probability grid. The worker reconstructs source-size alpha when composing. Re-encoding uses the existing composition, target changes reuse the probability grid, and sorting or changing selection has no processing effect. Updated or retired tasks are ineligible for delivery.

A single ready selection downloads directly unless a manifest is enabled. Larger selections use Stored ZIP and a snapshot of the chosen files and names in current collection order. “Download all ready” explicitly exports all current conforming outputs. Files that are pending or need adjustment are skipped. Optional CSV uses the final ZIP filenames, Unicode emoji metadata, dimensions and sizes. Telegram publishes each original image file separately after extraction. Emoji associations are notes for manual publishing.

## Output contract

| Target | Static format | Dimensions | Static budget |
| --- | --- | --- | ---: |
| Sticker | PNG or WebP | Long edge exactly 512 px, optional 512 × 512 canvas | 512,000 B |
| Custom Emoji | PNG or WebP | 100 × 100 px | 128,000 B |
| Pack Icon | PNG or WebP | 100 × 100 px | 128,000 B |

The budgets are conservative decimal-byte targets. [Telegram's static guidance](https://core.telegram.org/stickers#static-stickers-and-emoji) specifies a transparent layer, and local encoding checks confirm decoded dimensions, format and retained alpha. A result can be `ready`, `over-budget` or `missing-transparency`. Auto tries PNG first, then a bounded set of WebP qualities starting at 0.95. Explicit PNG stays PNG. Explicit WebP quality is a fraction from 0 to 1 and is used as supplied.

The planned video path uses VP9 WebM, up to 3 seconds, 30 FPS by default and no audio. Its byte budgets are 256,000 B for Sticker, 64,000 B for Custom Emoji and 32,000 B for Pack Icon. The static intake identifies APNG, animated WebP and GIF for the animation workflow. It reports unconfirmed formats separately. A GIF is routed to animation intake even if it contains only one frame.

## Using the processor

```ts
import { StickerProcessor } from '../src/tools/telegram-sticker-maker/processing';
import { stickerDefaults } from '../src/tools/telegram-sticker-maker/spec';

const processor = new StickerProcessor(handleProgress);
const intake = await processor.read(file);
if (intake.status === 'static') {
  const settings = stickerDefaults('photo', 'sticker');
  const { output, mask } = await processor.process(intake.source, settings);
  const preview = await processor.compose(intake.source, settings.target, editedComposition, mask);
  const reencoded = await processor.encode(preview, settings.target, { format: 'webp' });
  // Keep the source open while editing. Retire it with intake.source.close().
}
// Call processor.dispose() when retiring the workspace.
```

The workspace owns each decoded source, optional mask, composed `ImageData` and output Blob. It can call `segment`, `compose` and `encode` separately. Keep the same processor across assets to reuse the active model session. Run one operation at a time. `cancel()` interrupts the active worker or discards pending native codec work. Await the operation before submitting the next one. `dispose()` also releases idle workers. The editor owns any object URLs it creates.

The processor inspects input containers and decodes through [Image Core](image-processing.md). Background removal uses the existing [Background Remover](background-remover.md) client, model contracts and same-origin resources. Auto backend selection prefers WebGPU when available. The workspace can explicitly retry using WASM. The transparent-source heuristic skips inference when at least 0.5% of pixels have zero alpha and some pixels remain visible. `force: true` reruns segmentation on request. Keep the resulting mask for subsequent edits. It stores the input Blob identity and model-size probabilities, so it remains reusable after the original bitmap is released and redecoded. The combined `process` call can take a previous mask and reuse it when the source, model and backend match.

Manual crop coordinates are integer pixels on the oriented source. The worker intersects that crop with effective alpha bounds when auto trim is enabled. Effective alpha multiplies source alpha by the mask, then the shared rotation and flip projection is applied during a single proportional draw. Position varies from 0 to 1 within the available safe area. Padding is a fraction of the target long edge per side. Outline width, shadow offsets and the box-filter radius use output pixels. The worker reserves the full effect footprint before scaling, composites shadow, grayscale disk-dilated outline and foreground, then returns the same pixels used for preview and export.
