import { translate } from '../../i18n/runtime';
import { useEffect, useState } from 'react';
import type { Locale } from '../../i18n/locale';
import { useBlobUrl } from '../general/ui';
import { ImagePreviewViewport } from '../image/ImagePreviewViewport';

import { enlargedSize, type PdfSession } from './session';
import s from './pages.module.scss';

export function PdfPagePreview({ session, page, locale, image: output }: {
  session: PdfSession; page: number; locale: Locale; image?: { blob: Blob; width: number; height: number };
}) {
  const outputUrl = useBlobUrl(output?.blob);
  const [image, setImage] = useState<{ session: PdfSession; page: number; url: string; width: number; height: number }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    setImage(undefined);
    if (output) return;
    const controller = new AbortController(), canvas = document.createElement('canvas');
    let url: string | undefined;
    void (async () => {
      try {
        await session.render(page, canvas, enlargedSize, controller.signal);
        controller.signal.throwIfAborted();
        const width = canvas.width, height = canvas.height;
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
        controller.signal.throwIfAborted();
        if (!blob || !width || !height) throw new Error('Unable to create page preview');
        url = URL.createObjectURL(blob);
        setImage({ session, page, url, width, height });
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        canvas.width = canvas.height = 0;
      }
    })();
    return () => {
      controller.abort();
      canvas.width = canvas.height = 0;
      if (url) URL.revokeObjectURL(url);
    };
  }, [session, page, output]);
  const current = output && outputUrl ? { ...output, url: outputUrl } : image?.session === session && image.page === page ? image : undefined;
  const labels = {
    fit: translate(locale, "pdf-pages.fitToView"),
    actual: translate(locale, "pdf-pages.actualSize"),
    zoomIn: translate(locale, "pdf-pages.zoomIn"),
    zoomOut: translate(locale, "pdf-pages.zoomOut"),
    reset: translate(locale, "pdf-pages.resetView"),
    viewport: translate(locale, "pdf-pages.pdfPagePreview"),
    instructions: translate(locale, "pdf-pages.scrollOrPinchToZoomAndDrag"),
    loading: translate(locale, "pdf-pages.loadingPage"),
    error: translate(locale, "pdf-pages.pagePreviewUnavailable"),
  };
  return <div className={s.enlarged}>
    {current && !failed ? <ImagePreviewViewport src={current.url} width={current.width} height={current.height} alt={translate(locale, "pdf-pages.previewOfPage", { page })} labels={labels} onError={() => setFailed(true)} />
      : <p className={s.previewStatus} role={failed ? 'alert' : 'status'}>{failed ? labels.error : labels.loading}</p>}
  </div>;
}
