import {
  readImageSource,
  decodeChecked,
  encodeRenderedImage,
  toBlob,
} from '../image/browser-codec';
import {
  checkDimensions,
  ImageFailure,
  mime,
  type ImageSource,
  type ImageFormat,
} from '../image/types';
import type { ImageResources } from '../image/resources';
import type { ImageLimits } from '../image/limits';
import type { EncodeOperation } from '../image/avif-output';
import { avifFits } from '../image/limits';
import { drawOutput } from './drawing';
import type { PlacementOptions } from '../image/placement';
import { assertCrop, type CropRect, type Size } from './geometry';

export type Output = Size &
  Readonly<{ format: ImageFormat; quality: number; background: string; solid?: boolean; placement?: PlacementOptions }>;
export async function loadSource(
  file: File,
  resources: ImageResources,
  limits: ImageLimits,
  active = true,
): Promise<{source: ImageSource; preview: Blob; thumbnail?: Blob}> {
  const source = await readImageSource(file, limits);
  let thumbnail: Blob | undefined;
  const preview = await previewSource(source, resources, limits, active ? 1600 : 256, blob => { thumbnail = blob; });
  return { source, preview, thumbnail: thumbnail ?? preview };
}
export async function previewSource(
  source: ImageSource,
  resources: ImageResources,
  limits: ImageLimits,
  edge = 1600,
  thumbnail?: (blob: Blob) => void,
) {
  const bitmap = await decodeChecked(
    source.blob,
    source.info,
    resources,
    limits,
  );
  let canvas: HTMLCanvasElement | undefined;
  try {
    // Import-only bounded, oriented preview. No full-size encoding on pointer moves.
    const scale = Math.min(1, edge / Math.max(source.width, source.height));
    canvas = resources.canvas(
      Math.max(1, Math.round(source.width * scale)),
      Math.max(1, Math.round(source.height * scale)),
    );
    const context = canvas.getContext('2d');
    if (!context) throw new ImageFailure('decode');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (!thumbnail || Math.max(canvas.width, canvas.height) <= 256) return await toBlob(canvas, mime.png);
    // Make the row thumbnail from the bounded preview, without reading the full bitmap again.
    const factor = 256 / Math.max(source.width, source.height);
    const small = resources.canvas(Math.max(1, Math.round(source.width * factor)), Math.max(1, Math.round(source.height * factor)));
    try {
      const ctx = small.getContext('2d');
      if (!ctx) throw new ImageFailure('decode');
      ctx.drawImage(canvas, 0, 0, small.width, small.height);
      const [preview, row] = await Promise.all([toBlob(canvas, mime.png), toBlob(small, mime.png)]);
      thumbnail(row);
      return preview;
    } finally {
      resources.release(small);
    }
  } finally {
    resources.close(bitmap);
    if (canvas) resources.release(canvas);
  }
}
export async function renderCrop(
  source: ImageSource,
  crop: CropRect,
  output: Output,
  resources: ImageResources,
  limits: ImageLimits,
  operation?: EncodeOperation,
) {
  assertCrop(crop, source);
  checkDimensions(output.width, output.height, limits);
  if (output.format === 'avif' && !avifFits(output.width, output.height, limits)) throw new ImageFailure('avifBudget');
  if (
    !['png', 'jpeg', 'webp', 'avif'].includes(output.format) ||
    !Number.isInteger(output.quality) ||
    output.quality < 1 ||
    output.quality > 100 ||
    !/^#[0-9a-f]{6}$/i.test(output.background)
  )
    throw new ImageFailure('encode');
  // Rounding can approximate either a source crop edge (unlocked dimensions)
  // or an output edge (locked dimensions/percentage, including tiny thumbnails).
  if (!output.placement &&
    output.height !== Math.round((output.width * crop.height) / crop.width) &&
    output.width !== Math.round((output.height * crop.width) / crop.height) &&
    Math.abs(crop.width - (crop.height * output.width) / output.height) > 1 &&
    Math.abs(crop.height - (crop.width * output.height) / output.width) > 1
  )
    throw new ImageFailure('dimensions');
  const bitmap = await decodeChecked(
    source.blob,
    source.info,
    resources,
    limits,
  );
  let canvas: HTMLCanvasElement | undefined;
  try {
    canvas = resources.canvas(output.width, output.height);
    const context = canvas.getContext('2d');
    if (!context) throw new ImageFailure('encode');
    drawOutput(context, bitmap, source, crop, output);
    // Canvas owns the pixels now; close the decode before serialization.
  } catch (error) {
    if (canvas) resources.release(canvas);
    throw error;
  } finally {
    resources.close(bitmap);
  }
  return encodeRenderedImage(canvas, output, resources, limits, operation);
}
