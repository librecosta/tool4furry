import { translate } from '../../i18n/runtime';
import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import type { ToolProps } from '../types';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { FileDropzone } from '../../ui/FileDropzone';
import { Frame, ErrorText, errorText, saveBlob } from '../general/ui';
import { useJob } from '../general/use-job';
import { readPdf, pageRange, abort } from '../general/pdf';
import { pdfDownloadName } from '../general/pdf-download-name';
import { formatPages, togglePage } from './selection';
import { createOutput, outputIssue, type OutputKind } from './output';
import { PdfPages } from './PdfPages';
import notice from '../comic-page-organizer/pdf-lib.NOTICE.txt?url';
import zipNotice from '../general/fflate.NOTICE.txt?url';
import previewNotice from './pdfjs.NOTICE.txt?url';
import s from './split.module.scss';

export default function PdfSplit({ locale }: ToolProps) {
  const intake = useJob<{ file: File; doc: PDFDocument }>(locale);
  const job = useJob<{ blob: Blob; kind: OutputKind }>(locale);
  const source = intake.result;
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
    <FileDropzone label={source ? translate(locale, "pdf-split.replacePdf") : translate(locale, "pdf-split.chooseAPdfOrDropItHere")}
      appearance={source ? 'compact' : 'expanded'} accept=".pdf,application/pdf" multiple={false} maxFiles={1} maxSizeBytes={32 * 1024 ** 2} disabled={intake.busy || job.busy}
      issueMessages={{ type: translate(locale, "pdf-split.chooseAPdfFile"), count: translate(locale, "pdf-split.selectOnePdfAtATime"), size: translate(locale, "pdf-split.pdfMustNotExceed32Mib") }}
      onFilesSelected={files => {
        job.invalidate(); setRange('');
        void intake.run(async signal => {
          const file = files[0], doc = await readPdf(file);
          abort(signal);
          setRange(formatPages(doc.getPageIndices()));
          return { file, doc };
        });
      }} />
    {source && <>
      <div className={s.summary}><strong className={s.filename}>{source.file.name}</strong><span className={s.note}>{translate(locale, "pdf-split.pages", { count })} · {(source.file.size / 1024).toFixed(1)} KB</span></div>
      <div className={s.selectionBar}>
        <div className={s.range}><TextField label={translate(locale, "pdf-split.pageRange")} hint={translate(locale, "pdf-split.forExample13SelectsPages1")} value={range} onChange={changeRange} error={rangeError} /></div>
        <div className={s.choices}><Button size="sm" className={s.choice} onClick={() => changeRange(formatPages(source.doc.getPageIndices()))}>{translate(locale, "pdf-split.selectAll")}</Button><Button size="sm" className={s.choice} onClick={() => changeRange('')}>{translate(locale, "pdf-split.clearSelection")}</Button></div>
      </div>
      <PdfPages file={source.file} count={count} pages={pages} valid={!rangeError} onToggle={index => changeRange(togglePage(range, count, index))} locale={locale} />
      <div className={s.output}>
        <div className={s.choices} role="group" aria-label={translate(locale, "pdf-split.outputMode")}>
          {(['pdf', 'zip'] as const).map(value => <Button key={value} size="sm" className={[s.choice, kind === value && s.selectedChoice].filter(Boolean).join(' ')} aria-pressed={kind === value} onClick={() => { job.invalidate(); setKind(value); }}>{value === 'pdf' ? translate(locale, "pdf-split.singlePdf") : translate(locale, "pdf-split.perPageZip")}</Button>)}
        </div>
        <p className={s.note} role="status">{kind === 'pdf' ? translate(locale, "pdf-split.extractPagesIntoOnePdf", { length: (pages.length) }) : translate(locale, "pdf-split.zipWithIndividualPdfs", { length: (pages.length) })}</p>
      </div>
    </>}
    <ErrorText error={intake.error || job.error || limitError} />
    <div className={s.actions} data-pdf-split-actions>
      <Button variant="primary" className={s.action} loading={job.busy || intake.busy} disabled={!source || !!rangeError || !!limitError} onClick={() => {
        if (!source || rangeError || limitError) return;
        const indices = [...pages];
        void job.run(async signal => ({ blob: await createOutput(source.doc, indices, kind, signal), kind }));
      }}>{kind === 'pdf' ? translate(locale, "pdf-split.extract") : translate(locale, "pdf-split.createZip")}</Button>
      <Button className={[s.action, s.secondary].join(' ')} disabled={job.busy || intake.busy || !job.result} onClick={() => { if (source && job.result && !job.busy && !intake.busy) saveBlob(job.result.blob, pdfDownloadName(job.result.kind === 'pdf' ? 'extracted' : 'pages', source.file.name)); }}>{translate(locale, "pdf-split.download")}</Button>
      <Button className={[s.action, s.secondary].join(' ')} onClick={reset}>{translate(locale, "pdf-split.clear")}</Button>
    </div>
  </Frame>;
}
