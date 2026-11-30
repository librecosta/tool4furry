import { translate } from '../../i18n/runtime';
import { useEffect, useRef, useState } from 'react';
import { EyeIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { FilePreviewDialog } from '../../ui/FilePreviewDialog';
import { ErrorText } from '../general/ui';
import { previewBatchSize, thumbnailSize, type PreviewSession } from './preview-session';
import { PdfPagePreview } from './PdfPagePreview';
import s from './split.module.scss';

function PageCanvas({ session, page, locale }: { session: PreviewSession; page: number; locale: Locale }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'waiting' | 'ready' | 'error'>('waiting');
  useEffect(() => {
    const element = canvas.current!, controller = new AbortController();
    let started = false;
    setStatus('waiting');
    const draw = () => {
      if (started || controller.signal.aborted) return;
      started = true;
      void session.render(page, element, thumbnailSize, controller.signal).then(() => {
        if (!controller.signal.aborted) setStatus('ready');
      }, () => {
        if (!controller.signal.aborted) setStatus('error');
      });
    };
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { observer?.disconnect(); draw(); } }, { rootMargin: '100px' }) : undefined;
    if (observer) observer.observe(element); else draw();
    return () => { observer?.disconnect(); controller.abort(); element.width = element.height = 0; };
  }, [session, page]);
  return <div className={s.paper} data-pdf-preview-state={status}>
    <canvas ref={canvas} aria-label={translate(locale, "pdf-split.previewOfPage", { page })} className={s.canvas} data-ready={status === 'ready' || undefined} />
    {status !== 'ready' && <span className={s.previewStatus} role={status === 'error' ? 'status' : undefined}>{status === 'error' ? translate(locale, "pdf-split.pagePreviewUnavailable") : translate(locale, "pdf-split.loadingPage")}</span>}
  </div>;
}

export function PdfPages({ file, count, pages, valid, onToggle, locale }: { file: File; count: number; pages: readonly number[]; valid: boolean; onToggle: (index: number) => void; locale: Locale }) {
  const [loaded, setLoaded] = useState<{ file: File; session?: PreviewSession; error?: string }>();
  const [view, setView] = useState<'all' | 'selected'>('all');
  const [batch, setBatch] = useState(0);
  const [enlarged, setEnlarged] = useState<number>();
  const focus = useRef<HTMLButtonElement | null>(null);
  const session = loaded?.file === file ? loaded.session : undefined;
  useEffect(() => {
    const controller = new AbortController();
    let owner: PreviewSession | undefined;
    setLoaded(undefined); setEnlarged(undefined); setBatch(0); setView('all');
    void import('./preview-engine').then(module => module.openPreview(file, controller.signal)).then(value => {
      owner = value;
      if (controller.signal.aborted) void value.destroy().catch(() => {});
      else setLoaded({ file, session: value });
    }, () => {
      if (!controller.signal.aborted) setLoaded({ file, error: translate(locale, "pdf-split.unableToLoadThePreviewYouCan") });
    });
    return () => { controller.abort(); void owner?.destroy().catch(() => {}); };
  }, [file, locale]);
  const visible = view === 'selected' ? (valid ? pages : []) : Array.from({ length: count }, (_, i) => i);
  const lastBatch = Math.max(0, Math.ceil(visible.length / previewBatchSize) - 1);
  const current = Math.min(batch, lastBatch);
  const shown = visible.slice(current * previewBatchSize, (current + 1) * previewBatchSize);
  return <section className={s.pages} aria-label={translate(locale, "pdf-split.pagePreviewAndSelection")}>
    <div className={s.selectionBar}>
      <div className={s.choices} role="group" aria-label={translate(locale, "pdf-split.showPages")}>
        {(['all', 'selected'] as const).map(value => <Button key={value} size="sm" className={[s.choice, view === value && s.selectedChoice].filter(Boolean).join(' ')} aria-pressed={view === value} onClick={() => { setView(value); setBatch(0); }}>{value === 'all' ? translate(locale, "pdf-split.all") : translate(locale, "pdf-split.selected")}</Button>)}
      </div>
      <p className={s.note} role="status">{translate(locale, "pdf-split.selectedPages", { value: (valid ? pages.length : 0), count })}</p>
    </div>
    {loaded?.file === file && <ErrorText error={loaded.error} />}
    <div className={s.pageScroll}>
      <ul className={s.grid}>
        {shown.map(index => <li key={index} className={s.page} data-page-number={index + 1} data-selected={valid && pages.includes(index) || undefined}>
          <button type="button" className={s.pageSelect} aria-pressed={valid && pages.includes(index)} aria-label={translate(locale, "pdf-split.selectPage", { value: (index + 1) })} onClick={() => onToggle(index)}>
            {session ? <PageCanvas session={session} page={index + 1} locale={locale} /> : <div className={s.paper}><span className={s.previewStatus}>{loaded?.error ? translate(locale, "pdf-split.previewUnavailable") : translate(locale, "pdf-split.loadingPreview")}</span></div>}
            <span className={s.pageNumber}>{translate(locale, "pdf-split.page", { value: (index + 1) })}</span>
          </button>
          <Tooltip content={translate(locale, "pdf-split.enlargePreview")}><IconButton size="sm" label={translate(locale, "pdf-split.previewPage", { value: (index + 1) })} disabled={!session} className={s.eye} onClick={event => { focus.current = event.currentTarget; setEnlarged(index + 1); }}><EyeIcon size={18} aria-hidden /></IconButton></Tooltip>
        </li>)}
      </ul>
      {!shown.length && <p className={s.note}>{translate(locale, "pdf-split.noPagesSelected")}</p>}
    </div>
    {lastBatch > 0 && <div className={s.pagination}>
      <Button size="sm" disabled={current === 0} onClick={() => setBatch(current - 1)}>{translate(locale, "pdf-split.previous")}</Button><span className={s.note}>{current + 1} / {lastBatch + 1}</span><Button size="sm" disabled={current === lastBatch} onClick={() => setBatch(current + 1)}>{translate(locale, "pdf-split.next")}</Button>
    </div>}
    <FilePreviewDialog open={!!enlarged && !!session} onOpenChange={open => { if (!open) setEnlarged(undefined); }} title={translate(locale, "pdf-split.page", { value: (enlarged ?? 1) })} description={file.name} finalFocus={() => focus.current} labels={{ close: translate(locale, "pdf-split.close"), maximize: translate(locale, "pdf-split.fullscreen"), restore: translate(locale, "pdf-split.restore") }}>
      {enlarged && session && <PdfPagePreview key={enlarged} session={session} page={enlarged} locale={locale} />}
    </FilePreviewDialog>
  </section>;
}
