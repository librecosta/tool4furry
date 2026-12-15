import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist';
import type { ImageLimits } from '../image/limits';
import { checkDimensions } from '../image/types';

export const previewBatchSize = 24;
export const thumbnailSize = { width: 280, edge: 420, pixels: 100_000 };
export const enlargedSize = { width: 1100, edge: 1800, pixels: 2_000_000 };
type PreviewSize = typeof thumbnailSize;
type ImageSize = { dpi: number; transparent: boolean; limits: ImageLimits };

function imageViewport(page: PDFPageProxy, dpi: number) {
  // PDF.js applies the crop box, rotation and UserUnit. Round outwards to
  // include the last partial pixel without changing the requested scale.
  const viewport = page.getViewport({ scale: dpi / 72 });
  // Ignore floating-point noise at integer edges (e.g. 432 × 150/72).
  const pixels = (value: number) => Math.ceil(value - value * Number.EPSILON);
  return { viewport, width: pixels(viewport.width), height: pixels(viewport.height) };
}

function previewViewport(page: PDFPageProxy, size: PreviewSize) {
  const { width, height } = page.getViewport({ scale: 1 });
  if (![width, height].every(n => Number.isFinite(n) && n > 0)) throw new Error('Invalid page dimensions');
  const scale = Math.min(size.width / width, size.edge / Math.max(width, height), Math.sqrt(size.pixels / (width * height)));
  const viewport = page.getViewport({ scale });
  return { viewport, width: Math.max(1, Math.floor(viewport.width)), height: Math.max(1, Math.floor(viewport.height)) };
}

/** Serialize drawing and page cleanup across thumbnails, enlarged views and exports. */
export class PdfSession {
  private tail: Promise<unknown> = Promise.resolve();
  private life = new AbortController();
  private closed?: Promise<void>;
  constructor(private doc: PDFDocumentProxy, private release: () => Promise<void>,
    private purpose: 'preview' | 'images' = 'preview') {}

  get count() { return this.doc.numPages; }

  async dimensions(pageNumber: number, dpi: number) {
    const page = await this.doc.getPage(pageNumber);
    const { width, height } = imageViewport(page, dpi);
    return { width, height };
  }

  render(pageNumber: number, canvas: HTMLCanvasElement, size: PreviewSize | ImageSize, signal: AbortSignal) {
    const run = async () => {
      const active = AbortSignal.any([signal, this.life.signal]);
      active.throwIfAborted();
      const exporting = 'dpi' in size;
      let page: PDFPageProxy | undefined;
      let task: RenderTask | undefined;
      const interruption = Promise.withResolvers<never>();
      const cancel = () => {
        // PDF.js exposes cancel() only after the page has loaded.
        if (task) task.cancel();
        else interruption.reject(active.reason);
      };
      active.addEventListener('abort', cancel);
      let timer: ReturnType<typeof setTimeout> | undefined;
      if (!exporting) {
        timer = setTimeout(() => {
          interruption.reject(new Error('Preview timed out'));
          task?.cancel();
          if (this.purpose === 'preview') void this.destroy().catch(() => {});
        }, 15_000);
      }
      try {
        page = await Promise.race([this.doc.getPage(pageNumber), interruption.promise]);
        active.throwIfAborted();
        const { viewport, width, height } = exporting ? imageViewport(page, size.dpi) : previewViewport(page, size);
        if (exporting) checkDimensions(width, height, size.limits);
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas unavailable');
        const background = exporting && size.transparent ? 'rgba(0,0,0,0)' : '#ffffff';
        task = page.render({ canvas, canvasContext: context, viewport, background });
        await Promise.race([task.promise, interruption.promise]);
        active.throwIfAborted();
      } finally {
        clearTimeout(timer);
        active.removeEventListener('abort', cancel);
        page?.cleanup();
      }
    };
    const result = this.tail.then(run);
    this.tail = result.catch(() => {});
    return result;
  }

  destroy() {
    if (!this.closed) {
      this.life.abort();
      this.closed = this.release();
    }
    return this.closed;
  }
}
