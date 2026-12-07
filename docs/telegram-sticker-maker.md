# Telegram Sticker Maker

The static processor runs in the browser. The workbench chooses a workflow, a target and an interaction mode. Quick is the default interaction mode. The processor uses the same effective settings in either mode. `stickerDefaults()` returns Photo and Sticker settings. Photo uses U²-NetP, 5% padding, a white outline and a soft black shadow. Artwork keeps the original image with 2% padding and effects off. Both trim transparent margins at alpha 1 by default and use Auto encoding.

## Single-image workbench

The draft workbench is available in [CN DEV](http://127.0.0.1:4321/tools/telegram-sticker-maker/) and [Global DEV](http://127.0.0.1:4322/tools/telegram-sticker-maker/). Import one image by choosing a file, dropping it or pasting it. Quick processes it immediately. Advanced opens the same session with controls for removal, composition, effects and encoding.

Changing workflow reapplies its defaults to the current source. Changing output target keeps the mask and edits. The workbench stores outline and shadow dimensions at the 512 px reference scale and converts them before composition, so an edited effect survives a round trip through 100 px targets. The crop editor always works on the oriented source before rotation and flips. A slider or crop gesture updates the composition and creates one undo entry when it ends.

Result shows the verified encoded file once it is available. While editing geometry, the preview can display the composition before encoding finishes. The download button serves only the current conforming Blob. Preview backgrounds, compare position and zoom affect the display only.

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

The processor inspects input containers and decodes through [Image Core](image-processing.md). Background removal uses the existing [Background Remover](background-remover.md) client, model contracts and same-origin resources. Auto backend selection prefers WebGPU when available. The workspace can explicitly retry using WASM. The transparent-source heuristic skips inference when at least 0.5% of pixels have zero alpha and some pixels remain visible. `force: true` reruns segmentation on request. Keep the resulting mask for subsequent edits. The combined `process` call can take a previous mask and reuse it when the source, model and backend match.

Manual crop coordinates are integer pixels on the oriented source. The worker intersects that crop with effective alpha bounds when auto trim is enabled. Effective alpha multiplies source alpha by the mask, then the shared rotation and flip projection is applied during a single proportional draw. Position varies from 0 to 1 within the available safe area. Padding is a fraction of the target long edge per side. Outline width, shadow offsets and the box-filter radius use output pixels. The worker reserves the full effect footprint before scaling, composites shadow, grayscale disk-dilated outline and foreground, then returns the same pixels used for preview and export.
