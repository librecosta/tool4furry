import type { AvifEncoder } from '../image/avif-encoder';
import { fail, MiB } from '../general/bounds';
import { pdfSourceStem } from '../general/pdf-download-name';
import { encodeRenderedImage } from '../image/browser-codec';
import type { ImageLimits } from '../image/limits';
import { ImageResources } from '../image/resources';
import { extension, ImageFailure, type ImageFormat } from '../image/types';
import type { PdfSession } from '../pdf/session';

export function formatSize(bytes: number, locale: string) {
  const large = bytes >= MiB;
  const size = bytes / (large ? MiB : 1024);
  return size.toLocaleString(locale, { maximumFractionDigits: large ? 2 : 1 }) + (large ? ' MiB' : ' KiB');
}

export type ImageSettings = {
  format: ImageFormat;
  dpi: number;
  quality: number;
  background: string;
};

export async function renderImage(
  session: PdfSession, source: string, page: number, settings: ImageSettings,
  limits: ImageLimits, signal: AbortSignal, avif?: AvifEncoder,
) {
  const { dpi, format, quality } = settings;
  const resources = new ImageResources();
  const canvas = resources.canvas(0, 0);
  try {
    await session.render(page, canvas, { dpi, background: settings.background, limits }, signal);
    signal.throwIfAborted();
    const { width, height } = canvas;
    const blob = await encodeRenderedImage(canvas, { width, height, format, quality }, resources, limits, { signal, avif });
    signal.throwIfAborted();
    const name = pdfSourceStem(source) + '-page-' + String(page).padStart(3, '0') + '.' + extension[format];
    return { name, blob, width, height };
  } catch (error) {
    // Encoding releases its input, but rendering can fail before handoff.
    if (canvas.width || canvas.height) resources.release(canvas);
    signal.throwIfAborted();
    if (error instanceof ImageFailure && (error.code === 'avifBudget' || error.code === 'avifLoad' || error.code === 'avifTimeout'))
      fail(`image.${error.code}`);
    if (error instanceof ImageFailure && error.code === 'dimensions')
      fail('pdf-to-images.dimensions', { page, dpi, size: error.detail });
    fail('pdf-to-images.failed', { page, dpi, format: format.toUpperCase() });
  }
}

export type PageImage = Awaited<ReturnType<typeof renderImage>>;
