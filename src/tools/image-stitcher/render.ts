import { decodeChecked, encodeRenderedImage } from '../image/browser-codec';
import { inspectImage } from '../image/inspect-image';
import { avifOutputLimits, avifPixelLimit, type ImageLimits } from '../image/limits';
import { pngChunk } from '../image/metadata';
import { ImageResources } from '../image/resources';
import { ImageFailure, mime } from '../image/types';
import type { CropRect, Size } from '../image-resize-crop/geometry';
import type { Placement, Plan, Settings } from './layout';
import type { Material } from './materials';

export function paint(ctx: CanvasRenderingContext2D, item: Placement, image: ImageBitmap | HTMLCanvasElement, original: Size) {
  const { sample, draw, radius, turns } = item;
  if (draw.width <= 0 || draw.height <= 0) return;
  const sx = image.width / original.width, sy = image.height / original.height;
  ctx.save();
  if (radius) {
    ctx.beginPath();
    ctx.roundRect(draw.x, draw.y, draw.width, draw.height, radius);
    ctx.clip();
  }
  ctx.translate(draw.x + draw.width / 2, draw.y + draw.height / 2);
  ctx.rotate(turns * Math.PI / 2);
  const w = turns % 2 ? draw.height : draw.width, h = turns % 2 ? draw.width : draw.height;
  ctx.drawImage(image, sample.x * sx, sample.y * sy, sample.width * sx, sample.height * sy, -w / 2, -h / 2, w, h);
  ctx.restore();
}

export const intersects = (a: CropRect, b: CropRect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
export const background = (s: Settings) => s.format === 'jpeg' && s.background === 'transparent' ? s.matte : s.background;

function canStream(s: Settings) {
  return s.format === 'png' && typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
}

export function outputBudget(s: Settings, limits: ImageLimits) {
  if (s.format === 'avif') return { ...limits, edge: avifOutputLimits.edge, pixels: avifPixelLimit(limits) };
  const streamed = canStream(s);
  // Strips bound working memory independently of the combined image. Keep
  // total processing and even one very wide scanline within a device budget.
  const edge = streamed ? limits.files * limits.edge : s.format === 'webp' ? 16383 : 65500;
  return { ...limits, edge, pixels: limits.pixels * (streamed ? 4 : 1) };
}

export function suggestedScale(plan: Size, s: Settings, limits: ImageLimits) {
  const { pixels, edge } = outputBudget(s, limits);
  const factor = Math.min(1, edge / plan.width, edge / plan.height, Math.sqrt(pixels / (plan.width * plan.height)));
  return factor === 1 ? s.scale : Math.floor(s.scale * factor * 100) / 100;
}

type TileRenderer = (tile: CropRect) => Promise<HTMLCanvasElement>;

// One continuous zlib stream of filter-0 RGBA scanlines. A band may span
// several canvases horizontally, but no canvas spans the complete long axis.
async function streamPng({ width, height }: Size, render: TileRenderer, resources: ImageResources,
  signal: AbortSignal, progress: (value: number) => void) {
  const header = new Uint8Array(13), view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 6], 8);
  const chunks: BlobPart[] = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header)];
  const stride = width * 4 + 1;
  const rows = Math.max(1, Math.min(4096, Math.floor(2 ** 21 / width)));
  let y = 0;
  const input = new ReadableStream<Uint8Array<ArrayBuffer>>({
    async pull(controller) {
      signal.throwIfAborted();
      const count = Math.min(height - y, rows);
      const band = new Uint8Array(stride * count);
      for (let x = 0; x < width; x += 8192) {
        const w = Math.min(8192, width - x);
        const canvas = await render({ x, y, width: w, height: count });
        try {
          const pixels = canvas.getContext('2d')!.getImageData(0, 0, w, count).data;
          for (let row = 0; row < count; row++) {
            band.set(pixels.subarray(row * 4 * w, (row + 1) * 4 * w), row * stride + 1 + x * 4);
          }
        } finally { resources.release(canvas); }
      }
      y += count;
      controller.enqueue(band);
      progress(y / height);
      if (y === height) controller.close();
      else await new Promise(resolve => setTimeout(resolve, 0));
    },
  }, { highWaterMark: 0 });
  const reader = input.pipeThrough(new CompressionStream('deflate')).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(new Blob([pngChunk('IDAT', value)]));
  }
  signal.throwIfAborted();
  chunks.push(pngChunk('IEND', new Uint8Array()));
  return new Blob(chunks, { type: mime.png });
}

// Validate the actual container and decode our filter-0 scanlines without
// allocating a second image or assuming the result fits a browser bitmap.
async function verifyPng(blob: Blob, { width, height }: Size, limits: ImageLimits, signal: AbortSignal) {
  const data: Blob[] = [];
  const info = await inspectImage(blob, limits.pixels * 5 + 1024 ** 2, limits, async (_, part) => {
    signal.throwIfAborted();
    if (part.type === 'IDAT') data.push(blob.slice(part.data, part.data + part.length));
  });
  if (info.format !== 'png' || info.width !== width || info.height !== height) throw new ImageFailure('output');
  const stride = width * 4 + 1;
  let offset = 0;
  await new Blob(data).stream().pipeThrough(new DecompressionStream('deflate')).pipeTo(new WritableStream({
    write(bytes) {
      for (let i = (stride - offset % stride) % stride; i < bytes.length; i += stride) {
        if (bytes[i] !== 0) throw new ImageFailure('output');
      }
      offset += bytes.length;
    },
  }), { signal });
  if (offset !== stride * height) throw new ImageFailure('output');
}

export async function exportStitch(photos: Material[], plan: Plan, s: Settings, limits: ImageLimits,
  signal: AbortSignal, progress: (fraction: number) => void) {
  const resources = new ImageResources();
  const streaming = canStream(s);
  if (suggestedScale(plan, s, limits) < s.scale || plan.items.some(({ cell }) => !cell.width || !cell.height))
    throw new ImageFailure('dimensions');
  const sources = new Map(photos.map(p => [p.id, p.source]));
  let last: Material['source'] | undefined;
  let bitmap: ImageBitmap | undefined;
  const render: TileRenderer = async tile => {
    const canvas = resources.canvas(tile.width, tile.height);
    try {
      const ctx = canvas.getContext('2d', { willReadFrequently: streaming });
      if (!ctx) throw new ImageFailure('encode');
      // An oversized canvas can be silently inert despite a non-null context.
      ctx.fillRect(tile.width - 1, tile.height - 1, 1, 1);
      if (!ctx.getImageData(tile.width - 1, tile.height - 1, 1, 1).data[3]) throw new ImageFailure('dimensions');
      ctx.clearRect(0, 0, tile.width, tile.height);
      ctx.fillStyle = background(s);
      ctx.fillRect(0, 0, tile.width, tile.height);
      ctx.translate(-tile.x, -tile.y);
      ctx.imageSmoothingQuality = 'high';
      for (const [i, item] of plan.items.entries()) {
        if (!intersects(tile, item.draw)) continue;
        signal.throwIfAborted();
        const source = sources.get(item.id)!;
        if (!bitmap || source !== last) {
          if (bitmap) resources.close(bitmap);
          bitmap = undefined;
          bitmap = await decodeChecked(source.blob, source.info, resources, limits);
          last = source;
        }
        signal.throwIfAborted();
        paint(ctx, item, bitmap, source);
        if (!streaming) progress((i + 1) / plan.items.length);
      }
      return canvas;
    } catch (error) {
      resources.release(canvas);
      throw error;
    }
  };
  try {
    if (streaming) {
      const blob = await streamPng(plan, render, resources, signal, progress);
      if (bitmap) resources.close(bitmap);
      bitmap = undefined;
      await verifyPng(blob, plan, outputBudget(s, limits), signal);
      return blob;
    }
    const canvas = await render({ x: 0, y: 0, width: plan.width, height: plan.height });
    if (bitmap) resources.close(bitmap);
    bitmap = undefined;
    return await encodeRenderedImage(canvas, { width: plan.width, height: plan.height, format: s.format, quality: s.quality },
      resources, s.format === 'avif' ? limits : outputBudget(s, limits), { signal });
  } finally {
    if (bitmap) resources.close(bitmap);
  }
}
