import { translate } from '../../i18n/runtime';
import { useState } from 'react';
import type { ToolProps } from '../types';
import { Button } from '../../ui/Button';
import { Frame, Picker, ErrorText, saveBlob, type FileRow } from '../general/ui';
import { useJob } from '../general/use-job';
import { boundedFiles } from '../general/bounds';
import { readPdf, mergePdfs } from '../general/pdf';
import { pdfDownloadName } from '../general/pdf-download-name';
import notice from '../comic-page-organizer/pdf-lib.NOTICE.txt?url';
import sortingNotice from './dnd-kit.NOTICE.txt?url';
import { PdfFileList } from './PdfFileList';
import s from './merge.styles.module.scss';
export default function PdfMerge({ locale }: ToolProps) {
  const [rows, setRows] = useState<FileRow[]>([]);
  const [sorting, setSorting] = useState(false);
  const job = useJob<Blob>(locale);
  const change = (v: FileRow[]) => {
    job.invalidate();
    setRows(v);
    if (!v.length) setSorting(false);
  };
  return (
    <Frame locale={locale}>
      <span hidden data-pdf-license={notice} />
      <span hidden data-pdf-sorting-license={sortingNotice} />
      <Picker
        locale={locale}
        accept=".pdf,application/pdf"
        disabled={job.busy || sorting}
        onFiles={(files) => {
          void job.run(async (signal) => {
            boundedFiles([...rows.map((r) => r.file), ...files]);
            const added: FileRow[] = [];
            for (const file of files) {
              const doc = await readPdf(file);
              if (signal.aborted) throw new Error();
              added.push({
                id: crypto.randomUUID(),
                file,
                detail: translate(locale, "pdf-merge.pages", { value: (doc.getPageCount()) }),
              });
            }
            setRows([...rows, ...added]);
            return new Blob();
          });
        }}
      />
      {rows.length > 0 && <PdfFileList rows={rows} locale={locale} disabled={job.busy} sorting={sorting}
        onSortingChange={setSorting} onChange={change} />}
      <ErrorText error={job.error} />
      <div data-pdf-actions className={s.actions}>
        <Button
          variant="primary"
          className={[s.button, s.primary].filter(Boolean).join(' ')}
          loading={job.busy}
          disabled={!rows.length || sorting}
          onClick={() =>
            void job.run((signal) =>
              mergePdfs(
                rows.map((r) => r.file),
                signal,
              ),
            )
          }
        >
          {translate(locale, "pdf-merge.merge")}
        </Button>
        <Button className={[s.button, s.secondary].filter(Boolean).join(' ')} disabled={job.busy || sorting || !job.result?.size}
          onClick={() => { if (!job.busy && !sorting && job.result?.size) saveBlob(job.result, pdfDownloadName('merged')); }}>
          {translate(locale, "pdf-merge.download")}
        </Button>
        <Button className={[s.button, s.clear].filter(Boolean).join(' ')} onClick={() => change([])}>
          {translate(locale, "pdf-merge.clear")}
        </Button>
      </div>
    </Frame>
  );
}
