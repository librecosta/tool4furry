import { useRef, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon, CheckSquareIcon, DownloadSimpleIcon, EyeIcon, SquareIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { FilePreviewDialog } from '../../ui/FilePreviewDialog';
import { Tooltip } from '../../ui/Tooltip';
import { PdfPagePreview } from '../pdf/PdfPagePreview';
import { PageCanvas } from '../pdf/PdfPages';
import { previewBatchSize, type PdfSession } from '../pdf/session';
import type { PageImage } from './output';
import s from './images.module.scss';

export function PageGallery({ locale, file, session, pages, selectedOnly, busy, onToggle, images, onDownload }: {
  locale: Locale; file: File; session: PdfSession; pages: readonly number[]; selectedOnly: boolean;
  busy: boolean; onToggle: (index: number) => void; images: ReadonlyMap<number, PageImage>;
  onDownload?: (index: number) => void;
}) {
  const t = translator(locale);
  const [batch, setBatch] = useState(0);
  const [preview, setPreview] = useState<number>();
  const focus = useRef<HTMLButtonElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const count = selectedOnly ? pages.length : session.count;
  const batches = Math.ceil(count / previewBatchSize);
  const current = Math.min(batch, batches - 1);
  const start = current * previewBatchSize;
  const visible = selectedOnly ? pages.slice(start, start + previewBatchSize)
    : Array.from({ length: Math.min(previewBatchSize, count - start) }, (_, i) => start + i);
  const image = preview ? images.get(preview - 1) : undefined;

  function navigation(value: number, total: number, change: (next: number) => void, kind: 'page' | 'batch') {
    const previous = t(kind === 'page' ? 'pdf-to-images.previous' : 'pdf-pages.previous');
    const next = t(kind === 'page' ? 'pdf-to-images.next' : 'pdf-pages.next');
    return <div className={s.navigation}>
      <Tooltip content={previous}>
        <IconButton size="compact" label={previous} disabled={value <= 1} onClick={() => change(value - 1)}>
          <CaretLeftIcon size={17} aria-hidden />
        </IconButton>
      </Tooltip>
      <span>{value} / {total}</span>
      <Tooltip content={next}>
        <IconButton size="compact" label={next} disabled={value >= total} onClick={() => change(value + 1)}>
          <CaretRightIcon size={17} aria-hidden />
        </IconButton>
      </Tooltip>
    </div>;
  }

  return <section className={s.gallery} aria-label={t('pdf-pages.pagePreviewAndSelection')}>
    <div ref={scroll} className={s.scroll}>
      <ul className={s.grid}>
        {visible.map(index => {
          const page = index + 1;
          const selected = pages.includes(index);
          const result = images.get(index);
          const download = t('pdf-to-images.download', { page });
          const peek = t('pdf-pages.previewPage', { value: page });
          return <li key={page} className={s.tile} data-selected={selected || undefined}>
            <button type="button" role="checkbox" aria-checked={selected} className={s.pick}
              aria-label={t('pdf-pages.selectPage', { value: page })} disabled={busy} onClick={() => onToggle(index)}>
              <PageCanvas session={session} page={page} locale={locale} />
              <span className={s.page}>
                {selected ? <CheckSquareIcon size={19} weight="fill" aria-hidden /> : <SquareIcon size={19} aria-hidden />}
                {t('pdf-pages.page', { value: page })}
              </span>
            </button>
            <div className={s.actions}>
              <Tooltip content={peek}>
                <IconButton size="compact" variant="ghost" label={peek}
                  onClick={event => { focus.current = event.currentTarget; setPreview(page); }}>
                  <EyeIcon size={18} aria-hidden />
                </IconButton>
              </Tooltip>
              <Tooltip content={result ? <>{download} · {result.width} × {result.height} px · {(result.blob.size / 1024).toFixed(1)} KiB</> : download}>
                <IconButton size="compact" variant="ghost" label={download} disabled={busy || !onDownload}
                  className={result ? s.ready : undefined} onClick={() => onDownload?.(index)}>
                  <DownloadSimpleIcon size={18} aria-hidden />
                </IconButton>
              </Tooltip>
            </div>
          </li>;
        })}
      </ul>
    </div>
    {batches > 1 && navigation(current + 1, batches, next => {
      setBatch(next - 1);
      if (scroll.current) scroll.current.scrollTop = 0;
    }, 'batch')}
    <FilePreviewDialog open={!!preview} onOpenChange={open => { if (!open) setPreview(undefined); }}
      title={t('pdf-pages.page', { value: preview ?? 1 })} description={image?.name ?? file.name}
      finalFocus={() => focus.current}
      toolbar={preview && session.count > 1 ? navigation(preview, session.count, setPreview, 'page') : undefined}
      labels={{ close: t('pdf-pages.close'), maximize: t('pdf-pages.fullscreen'), restore: t('pdf-pages.restore') }}>
      {preview && <PdfPagePreview key={preview} image={image} session={session} page={preview} locale={locale} />}
    </FilePreviewDialog>
  </section>;
}
