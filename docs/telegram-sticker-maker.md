# Telegram Sticker Maker

The workbench processes files locally in the browser. The defaults are Photo, Sticker and Quick. Photo uses U²-NetP, 5% padding, a white outline and a soft black shadow. Artwork and Animation use 2% padding and keep the original with effects off. All three trim transparent margins at alpha 1 and use Auto encoding.

## Workbench and collection

The draft workbench is available in [CN DEV](http://127.0.0.1:4321/tools/telegram-sticker-maker/) and [Global DEV](http://127.0.0.1:4322/tools/telegram-sticker-maker/). Choose, drop or paste one or more images. Quick moves from the dropzone to a single preview or the collection grid as files are added and removed. Collection controls and delivery sit above the grid. Choose Select to show checkboxes. Exit selection clears the chosen items. The selection survives opening Advanced or changing the current asset. Advanced opens in Current Asset scope. Global scope stays selected when changing assets. The thumbnail rail shows the current asset and processing state. Browse Collection opens the same sortable grid without replacing the canvas. The current asset, delivery selection and collection order are independent. Dropping or pasting adds files. Replace keeps the collection slot and applicable overrides and name while resetting geometry and processing data for the old file.

Workflow sets the global defaults and preserves individual edits. Each asset inherits individual fields, including nested outline and shadow settings. Reset Global restores workflow defaults. Reset Current clears that asset's overrides, geometry and custom filename. Reset All restores global defaults and clears processing overrides and geometry throughout the collection. Encoding combines format and WebP quality only when applicable. Pixel crop, rotation and flips belong to an asset. Canvas tools always edit the active asset, including while the inspector shows Global settings. Crop edits take effect as the selection moves, and leaving the crop tool returns to the previous preview mode. The canvas has its own height, with the timeline and the rail below it. On narrow screens, the inspector flows below the editing area. The page scrolls through all Advanced parameters. Effect lengths use a 512 px reference scale and are converted when composing to a target. Result shows the verified file when available. The canvas can show composition during an update. In Advanced Result, the dashed boundary follows the full dimensions of the composition or verified file. Preview controls and the boundary affect only display. A continuous gesture creates one undo entry and previews the current asset first.

One StickerProcessor runs a serial queue and reuses the selected model session across static assets. The current asset has priority when the processor becomes free. The static path keeps one decoded source plus per-item metadata, output-sized composition pixels, an encoded Blob, any model-size probability grid and sparse 64 × 64 mask edits. The worker reconstructs the initial mask and applies edited tiles before multiplying by source alpha. Re-encoding static images uses the existing composition. Target changes reuse the probability grid. Sorting or changing selection has no processing effect. Switching between static and animation workflows reclassifies the collection while preserving source files, individual settings and delivery metadata. Only results for the current workflow, target and settings are eligible for delivery.

Quick and Advanced single-asset export use inline file naming and save the encoded file directly. In Advanced, output details and encoding sit below the canvas, the animation timeline and any thumbnail rail. Encoding uses the inspector scope. Explicit WebP uses 95% quality until a different value has been set. Animation uses VP9 WebM with Auto or Manual bitrate. Edit the filename directly above the Advanced canvas. Renaming a single asset selects Keep names and reuses the encoded file. In a collection, exporting the current asset or using a card's individual export saves one file under the asset's own filename and encoded extension, independent of the batch settings.

The Advanced inspector shows Outline, Shadow and Composition directly. Animation adds inline clip times, playback speed and frame rate. For static workflows, the inspector header selects Quick or Detailed removal for the current scope. Selecting the active model again restores the original alpha. Run background removal is a current-asset action that bypasses the transparent-source heuristic and selects Quick if no model is active.

Advanced Photo and Artwork can erase or restore with a brush or by sampling either connected pixels or similar colors. The editing canvas follows the original pixels, including the current crop, rotation and flips. Restore shows a faint view of the hidden source for placement. Hold Space and drag to pan. The brush updates the editing canvas as it moves. Releasing it commits one history entry, updates the composition and encodes the result. Magic editing uses the same color worker as Background Remover and samples original colors inside the crop. Alpha from the edited mask is applied before trim, outline and shadow. The current asset owns its mask independently of inspector scope. Quick uses that same edited result. Choosing another model or running removal again starts a new mask, and undo restores the previous mask and its manual edits.

The Quick collection and Advanced collection browser share their grid and export options. Batch export includes all ready assets with no selection or only ready assets in the selection. The export settings popup previews the first actual batch filename. Multiple results or an enabled CSV use Stored ZIP. Optional CSV lists filenames, order, dimensions and sizes. Animation CSV also includes decoded duration and frame cadence. Removing an asset, removing selected assets, and clearing the collection require confirmation. Extract a ZIP before uploading each original file to Telegram. The [page-level publishing guide](../src/components/site/TelegramPublishingGuide.astro) documents the official @Stickers Mini App using the same local screenshots in Chinese and English.

## Output contract

| Target | Dimensions | PNG / WebP budget | VP9 WebM budget |
| --- | --- | ---: | ---: |
| Sticker | Long edge exactly 512 px, optional 512 × 512 canvas | 512,000 B | 256,000 B |
| Custom Emoji | 100 × 100 px | 128,000 B | 64,000 B |
| Pack Icon | 100 × 100 px | 128,000 B | 32,000 B |

Outlines follow a separate silhouette derived from the output-sized alpha. Each connected subject uses its own opacity threshold, so translucent artwork can still receive a solid border. An opaque band and a one-pixel antialiased edge surround the original foreground. Soft pixels beyond the border are clipped only when an outline is enabled. Shadow remains a separate soft layer. The same renderer handles static stickers and animation frames.

The budgets are conservative decimal-byte targets. [Telegram's static guidance](https://core.telegram.org/stickers#static-stickers-and-emoji) specifies a transparent layer, and local encoding checks confirm decoded dimensions, format and retained alpha. A result can be `ready`, `over-budget` or `missing-transparency`. Auto tries PNG first, then a bounded set of WebP qualities starting at 0.95. Explicit PNG stays PNG. Explicit WebP quality is a fraction from 0 to 1 and is used as supplied.

## Animation

Animation accepts animated GIF, APNG and animated WebP plus decodable MP4, MOV and WebM video tracks. A single-frame GIF enters the static workflow. Animated images use native ImageDecoder when supported. GIF and APNG load their small parser fallbacks on demand. Video uses the same Mediabunny dependency as Video Frame Extractor. Browser codec capabilities determine which video tracks can be read or encoded.

Quick processes the full source when it fits the three-second output limit and adds a compact player below the shared Quick canvas. An invalid range opens the clip editor inline for one asset or from the affected collection card. The clip editor previews draft boundaries and speed before Use commits them together. Cancel discards the draft and leaves the source and any committed clip intact. Advanced combines thumbnails, trim handles, a draggable range, the playhead and source ticks on one zoomable track. Edit exact start and end times inline in Quick clip selection or the Advanced inspector. Clicking the range seeks. Dragging its interior moves both boundaries together. A trim gesture creates one history entry. Playhead, loop and zoom are view settings, and Advanced restores the playhead when changing assets.

Source time starts at zero after removing the container offset. Output time is `(sourceTime - range.start) / speed`. Original can inspect the entire source. Result and Compare follow the active range, with the endpoint referring to the last included frame. Frame sampling uses presentation time and retains the selected output duration within WebM timestamp precision. VP9 uses 30 FPS by default, with 12, 15 and 24 FPS available. The lower rates still need Telegram client acceptance.

The animation worker computes a union of the selected frames' alpha bounds and uses one geometry and effect plan for the clip. It reads only the chosen video interval and decoder dependencies, keeping one source-sized working frame and at most one clip's worth of output-sized frames. Reusing those output pixels avoids recomposing them for every bitrate attempt. CanvasSource writes a single alpha-preserving VP9 video track without audio. Auto makes at most four attempts within the chosen duration, frame rate and dimensions. Validation checks track type, actual dimensions and duration, packet timestamps and representative decoded alpha pixels. A large output remains available for preview while delivery requires a conforming file.

Grid cells show posters from the validated files and permit one playing video. The editor prioritizes the latest visible frame and requests thumbnails only for the visible timeline window. Result plays the verified WebM on the video element's clock. Compare uses the encoder's frame schedule to read the matching source and encoded frames, then publishes each ready pair together. While encoding, composition uses the same union bounds across the selected clip. Preview controls and backgrounds leave exports unchanged.

Mediabunny 1.66.3 retains the existing [MPL-2.0 and source notice](../src/tools/video-frame-extractor/mediabunny.NOTICE.txt). The animation fallback [notices](../src/tools/telegram-sticker-maker/animation.NOTICE.txt) cover apng-js 1.1.5, gifuct-js 2.1.2 and js-binary-schema-parser 2.0.3.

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

Manual crop coordinates are integer pixels on the oriented source. The worker intersects that crop with effective alpha bounds when auto trim is enabled. Effective alpha multiplies source alpha by the mask, then the shared rotation and flip projection is applied during a single proportional draw. The foreground is centered within the effect-safe area. Available padding is 0–20% of the target long edge per side. Shadow color is black with a 4 px downward offset and a 5 px box-filter radius at the 512 px reference edge. The renderer scales those lengths and the outline width to the target edge. The worker reserves the full effect footprint before scaling, composites shadow, grayscale disk-dilated outline and foreground, then returns the same pixels used for preview and export.
