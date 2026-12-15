import { translate } from '../../i18n/runtime';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EyeIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { FilePreviewDialog } from '../../ui/FilePreviewDialog';
import { ErrorText } from '../general/ui';
import { previewBatchSize, thumbnailSize, type PdfSession } from './session';
import { PdfPagePreview } from './PdfPagePreview';
import { TextField } from '../../ui/TextField';
import { FileDropzone } from '../../ui/FileDropzone';
import { allPages } from './selection';
import { maxPdfBytes } from './limits';
import s from './pages.module.scss';

function PageCanvas({ session, page, locale }: { session: PdfSession; page: number; locale: Locale }) {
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
    <canvas ref={canvas} aria-label={translate(locale, "pdf-pages.previewOfPage", { page })} className={s.canvas} data-ready={status === 'ready' || undefined} />
    {status !== 'ready' && <span className={s.previewStatus} role={status === 'error' ? 'status' : undefined}>{status === 'error' ? translate(locale, "pdf-pages.pagePreviewUnavailable") : translate(locale, "pdf-pages.loadingPage")}</span>}
  </div>;
}

export function PdfInput({ locale, replace, disabled, onFile }: {
  locale: Locale; replace: boolean; disabled: boolean; onFile: (file: File) => void;
}) {
  return <FileDropzone label={translate(locale, replace ? 'pdf-pages.replacePdf' : 'pdf-pages.chooseAPdfOrDropItHere')}
    appearance={replace ? 'compact' : 'expanded'} accept=".pdf,application/pdf" maxFiles={1}
    maxSizeBytes={maxPdfBytes} disabled={disabled}
    issueMessages={{ type: translate(locale, 'pdf-pages.chooseAPdfFile'), count: translate(locale, 'pdf-pages.selectOnePdfAtATime'),
      size: translate(locale, 'pdf-pages.pdfMustNotExceed32Mib') }}
    onSelection={({ accepted, rejected }) => { if (!rejected.length && accepted.length) onFile(accepted[0]); }} />;
}

export function PdfRange({ locale, count, value, error, onChange, disabled, hint }: {
  locale: Locale; count: number; value: string; error?: string; onChange: (value: string) => void;
  disabled?: boolean; hint?: string;
}) {
  return <div className={s.selectionBar}>
    <div className={s.range}>
      <TextField label={translate(locale, 'pdf-pages.pageRange')} hint={hint ?? translate(locale, 'pdf-pages.forExample13SelectsPages1')}
        value={value} onChange={onChange} disabled={disabled} error={error} />
    </div>
    <div className={s.choices}>
      <Button size="sm" className={s.choice} disabled={disabled} onClick={() => onChange(allPages(count))}>{translate(locale, 'pdf-pages.selectAll')}</Button>
      <Button size="sm" className={s.choice} disabled={disabled} onClick={() => onChange('')}>{translate(locale, 'pdf-pages.clearSelection')}</Button>
    </div>
  </div>;
}

export type PageImage = { name: string; blob: Blob; width: number; height: number };

export function PdfPages({ file, count, pages, onToggle, locale, session, error, disabled, images, footer }: {
  file: File; count: number; pages: readonly number[]; onToggle: (index: number) => void; locale: Locale;
  session?: PdfSession; error?: string; disabled?: boolean;
  images?: ReadonlyMap<number, PageImage>; footer?: (index: number) => ReactNode;
}) {
  const [view, setView] = useState<'all' | 'selected'>('all');
  const [batch, setBatch] = useState(0);
  const [enlarged, setEnlarged] = useState<number>();
  const focus = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { setEnlarged(undefined); setBatch(0); setView('all'); }, [file]);
  const image = enlarged ? images?.get(enlarged - 1) : undefined;
  const visible = view === 'selected' ? pages : Array.from({ length: count }, (_, i) => i);
  const lastBatch = Math.max(0, Math.ceil(visible.length / previewBatchSize) - 1);
  const current = Math.min(batch, lastBatch);
  const shown = visible.slice(current * previewBatchSize, (current + 1) * previewBatchSize);
  return <section className={s.pages} aria-label={translate(locale, "pdf-pages.pagePreviewAndSelection")}>
    <div className={s.selectionBar}>
      <div className={s.choices} role="group" aria-label={translate(locale, "pdf-pages.showPages")}>
        {(['all', 'selected'] as const).map(value => <Button key={value} size="sm" className={[s.choice, view === value && s.selectedChoice].filter(Boolean).join(' ')} aria-pressed={view === value} onClick={() => { setView(value); setBatch(0); }}>{value === 'all' ? translate(locale, "pdf-pages.all") : translate(locale, "pdf-pages.selected")}</Button>)}
      </div>
      <p className={s.note} role="status">{translate(locale, "pdf-pages.selectedPages", { value: pages.length, count })}</p>
    </div>
    <ErrorText error={error} />
    <div className={s.pageScroll}>
      <ul className={[s.grid, footer && s.withResults].filter(Boolean).join(' ')}>
        {shown.map(index => <li key={index} className={s.page} data-page-number={index + 1} data-selected={pages.includes(index) || undefined}>
          <button type="button" className={s.pageSelect} disabled={disabled} aria-pressed={pages.includes(index)} aria-label={translate(locale, "pdf-pages.selectPage", { value: (index + 1) })} onClick={() => onToggle(index)}>
            {session ? <PageCanvas session={session} page={index + 1} locale={locale} /> : <div className={s.paper}><span className={s.previewStatus}>{error ? translate(locale, "pdf-pages.previewUnavailable") : translate(locale, "pdf-pages.loadingPreview")}</span></div>}
            <span className={s.pageNumber}>{translate(locale, "pdf-pages.page", { value: (index + 1) })}</span>
          </button>
          <Tooltip content={translate(locale, "pdf-pages.enlargePreview")}><IconButton size="sm" label={translate(locale, "pdf-pages.previewPage", { value: (index + 1) })} disabled={!session} className={s.eye} onClick={event => { focus.current = event.currentTarget; setEnlarged(index + 1); }}><EyeIcon size={18} aria-hidden /></IconButton></Tooltip>
          {footer?.(index)}
        </li>)}
      </ul>
      {!shown.length && <p className={s.note}>{translate(locale, "pdf-pages.noPagesSelected")}</p>}
    </div>
    {lastBatch > 0 && <div className={s.pagination}>
      <Button size="sm" disabled={current === 0} onClick={() => setBatch(current - 1)}>{translate(locale, "pdf-pages.previous")}</Button><span className={s.note}>{current + 1} / {lastBatch + 1}</span><Button size="sm" disabled={current === lastBatch} onClick={() => setBatch(current + 1)}>{translate(locale, "pdf-pages.next")}</Button>
    </div>}
    <FilePreviewDialog open={!!enlarged && !!session} onOpenChange={open => { if (!open) setEnlarged(undefined); }} title={translate(locale, "pdf-pages.page", { value: (enlarged ?? 1) })} description={image?.name ?? file.name} finalFocus={() => focus.current} labels={{ close: translate(locale, "pdf-pages.close"), maximize: translate(locale, "pdf-pages.fullscreen"), restore: translate(locale, "pdf-pages.restore") }}>
      {enlarged && session && <PdfPagePreview key={enlarged} image={image} session={session} page={enlarged} locale={locale} />}
    </FilePreviewDialog>
  </section>;
}
