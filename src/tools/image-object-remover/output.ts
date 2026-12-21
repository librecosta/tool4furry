import { encodeRenderedImage, validateOutput } from '../image/browser-codec';
import { avifFits, type ImageLimits } from '../image/limits';
import { pngChunk } from '../image/metadata';
import { ImageResources } from '../image/resources';
import { ImageFailure, mime, type ImageFormat } from '../image/types';
import type { Editor } from './editor';

// Canvas premultiplication can change hidden and translucent RGB. Stream
// straight RGBA scanlines for transparent PNGs, using the shared PNG writer.
async function transparentPng({ width, height, rgba }: Editor) {
  const header = new Uint8Array(13), view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 6], 8);
  const stride = width * 4;
  let offset = 0;
  const stream = new ReadableStream<Uint8Array<ArrayBuffer>>({
    pull(controller) {
      const row = new Uint8Array(1 + stride);
      row.set(rgba.subarray(offset, offset + stride), 1);
      controller.enqueue(row);
      offset += stride;
      if (offset === rgba.length) controller.close();
    },
  }).pipeThrough(new CompressionStream('deflate'));
  const parts: BlobPart[] = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header)];
  const reader = stream.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(pngChunk('IDAT', value));
  }
  return new Blob([...parts, pngChunk('IEND', new Uint8Array())], { type: mime.png });
}

export async function exportImage(editor: Editor, format: ImageFormat, quality: number, matte: string, limits: ImageLimits, signal?: AbortSignal) {
  const { width, height, rgba } = editor;
  if (format === 'avif' && !avifFits(width, height, limits)) throw new ImageFailure('avifBudget');
  const resources = new ImageResources();
  let blob: Blob;
  if (editor.transparent && format === 'png') {
    blob = await transparentPng(editor);
  } else {
    const canvas = resources.canvas(width, height);
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas');
      ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
      if (format === 'jpeg' && editor.transparent) {
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = matte;
        ctx.fillRect(0, 0, width, height);
      }
      return await encodeRenderedImage(canvas, { width, height, format, quality }, resources, limits, { signal });
    } finally {
      if (canvas.width) resources.release(canvas);
    }
  }
  return validateOutput(blob, format, width, height, resources, limits);
}
