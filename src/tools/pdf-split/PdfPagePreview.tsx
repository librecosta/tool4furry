import { translate } from '../../i18n/runtime';
import { useEffect, useState } from 'react';
import type { Locale } from '../../i18n/locale';
import { ImagePreviewViewport } from '../image/ImagePreviewViewport';

import { enlargedSize, type PreviewSession } from './preview-session';
import s from './split.module.scss';

/** A bounded page raster for viewing only; PDF exports continue to use the source document. */
export function PdfPagePreview({ session, page, locale }: { session: PreviewSession; page: number; locale: Locale }) {
  const [image, setImage] = useState<{ session: PreviewSession; page: number; url: string; width: number; height: number }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController(), canvas = document.createElement('canvas');
    let url: string | undefined;
    setImage(undefined); setFailed(false);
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
  }, [session, page]);
  const current = image?.session === session && image.page === page ? image : undefined;
  const labels = {
    fit: translate(locale, "pdf-split.fitToView"),
    actual: translate(locale, "pdf-split.actualSize"),
    zoomIn: translate(locale, "pdf-split.zoomIn"),
    zoomOut: translate(locale, "pdf-split.zoomOut"),
    reset: translate(locale, "pdf-split.resetView"),
    viewport: translate(locale, "pdf-split.pdfPagePreview"),
    instructions: translate(locale, "pdf-split.scrollOrPinchToZoomAndDrag"),
    loading: translate(locale, "pdf-split.loadingPage"),
    error: translate(locale, "pdf-split.pagePreviewUnavailable"),
  };
  return <div className={s.enlarged}>
    {current ? <ImagePreviewViewport src={current.url} width={current.width} height={current.height} alt={translate(locale, "pdf-split.previewOfPage", { page })} labels={labels} onError={() => {}} />
      : <p className={s.previewStatus} role={failed ? 'alert' : 'status'}>{failed ? labels.error : labels.loading}</p>}
  </div>;
}
