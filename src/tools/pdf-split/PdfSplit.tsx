import { translate } from '../../i18n/runtime';
import { useEffect, useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '../types';
import { Button } from '../../ui/Button';
import { openPdf } from '../pdf/open';
import type { PdfSession } from '../pdf/session';
import { Frame, ErrorText, errorText, saveBlob } from '../general/ui';
import { useJob } from '../general/use-job';
import { readPdf, abort } from '../general/pdf';
import { pdfDownloadName } from '../general/pdf-download-name';
import { allPages, pageRange, togglePage } from '../pdf/selection';
import { createOutput, outputIssue, type OutputKind } from './output';
import { PdfPages, PdfRange, PdfInput } from '../pdf/PdfPages';
import notice from '../comic-page-organizer/pdf-lib.NOTICE.txt?url';
import zipNotice from '../general/fflate.NOTICE.txt?url';
import previewNotice from '../pdf/pdfjs.NOTICE.txt?url';
import s from '../pdf/pages.module.scss';
import split from './split.module.scss';

function useSplitPreview(file: File | undefined, locale: ToolProps['locale']) {
  const [loaded, setLoaded] = useState<{ file: File; session?: PdfSession; error?: string }>();
  useEffect(() => {
    const controller = new AbortController();
    let owner: PdfSession | undefined;
    setLoaded(undefined);
    if (!file) return;
    void openPdf(file, controller.signal, 'preview').then(value => {
      owner = value;
      if (controller.signal.aborted) void value.destroy().catch(() => {});
      else setLoaded({ file, session: value });
    }, () => {
      if (!controller.signal.aborted) setLoaded({ file, error: translate(locale, "pdf-split.unableToLoadThePreviewYouCan") });
    });
    return () => { controller.abort(); void owner?.destroy().catch(() => {}); };
  }, [file, locale]);
  return loaded?.file === file ? loaded : undefined;
}

export default function PdfSplit({ locale }: ToolProps) {
  const intake = useJob<{ file: File; doc: PDFDocument }>(locale);
  const job = useJob<{ blob: Blob; kind: OutputKind }>(locale);
  const source = intake.result;
  const preview = useSplitPreview(source?.file, locale);
  const count = source?.doc.getPageCount() ?? 0;
  const [range, setRange] = useState('');
  const [kind, setKind] = useState<OutputKind>('pdf');
  let pages: number[] = [], rangeError: string | undefined, limitError: string | undefined;
  if (source) {
    try { pages = pageRange(range, count); } catch (e) { rangeError = errorText(e, locale); }
    if (!rangeError) try { outputIssue(pages.length, kind); } catch (e) { limitError = errorText(e, locale); }
  }
  const changeRange = (value: string) => { job.invalidate(); setRange(value); };
  const reset = () => { job.invalidate(); intake.invalidate(); setRange(''); setKind('pdf'); };
  return <Frame locale={locale}>
    <span hidden data-zip-license={zipNotice} data-pdf-license={notice} data-pdf-preview-license={previewNotice} />
    <PdfInput locale={locale} replace={!!source} disabled={intake.busy || job.busy}
      onFile={file => {
        job.invalidate(); setRange('');
        void intake.run(async signal => {
          const doc = await readPdf(file);
          abort(signal);
          setRange(allPages(doc.getPageCount()));
          return { file, doc };
        });
      }} />
    {source && <>
      <div className={s.summary}><strong className={s.filename}>{source.file.name}</strong><span className={s.note}>{translate(locale, "pdf-pages.pages", { count })} · {(source.file.size / 1024).toFixed(1)} KB</span></div>
      <PdfRange locale={locale} count={count} value={range} onChange={changeRange} error={rangeError} />
      <PdfPages file={source.file} count={count} pages={pages} session={preview?.session} error={preview?.error}
        onToggle={index => changeRange(togglePage(range, count, index))} locale={locale} />
      <div className={s.selectionBar}>
        <div className={s.choices} role="group" aria-label={translate(locale, "pdf-split.outputMode")}>
          {(['pdf', 'zip'] as const).map(value => <Button key={value} size="sm" className={[s.choice, kind === value && s.selectedChoice].filter(Boolean).join(' ')} aria-pressed={kind === value} onClick={() => { job.invalidate(); setKind(value); }}>{value === 'pdf' ? translate(locale, "pdf-split.singlePdf") : translate(locale, "pdf-split.perPageZip")}</Button>)}
        </div>
        <p className={s.note} role="status">{kind === 'pdf' ? translate(locale, "pdf-split.extractPagesIntoOnePdf", { length: (pages.length) }) : translate(locale, "pdf-split.zipWithIndividualPdfs", { length: (pages.length) })}</p>
      </div>
    </>}
    <ErrorText error={intake.error || job.error || limitError} />
    <div className={split.actions} data-pdf-split-actions>
      <Button variant="primary" className={split.action} loading={job.busy || intake.busy} disabled={!source || !!rangeError || !!limitError} onClick={() => {
        if (!source || rangeError || limitError) return;
        const indices = [...pages];
        void job.run(async signal => ({ blob: await createOutput(source.doc, indices, kind, signal), kind }));
      }}>{kind === 'pdf' ? translate(locale, "pdf-split.extract") : translate(locale, "pdf-split.createZip")}</Button>
      <Button className={split.action} disabled={job.busy || intake.busy || !job.result} onClick={() => { if (source && job.result && !job.busy && !intake.busy) saveBlob(job.result.blob, pdfDownloadName(job.result.kind === 'pdf' ? 'extracted' : 'pages', source.file.name)); }}>{translate(locale, "pdf-split.download")}</Button>
      <Button className={split.action} onClick={reset}>{translate(locale, "pdf-split.clear")}</Button>
    </div>
  </Frame>;
}
