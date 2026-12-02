import { SegmentedControl } from '../../ui/SegmentedControl';
import { formatMessage, translator } from '../../i18n/runtime';
import { useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { CopyIcon, DownloadSimpleIcon, FolderOpenIcon, TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { TextEditor } from '../../ui/text-editor/TextEditor';
import { TextEditorPane } from '../../ui/text-editor/TextEditorPane';
import { TextWorkbench } from '../../ui/text-editor/TextWorkbench';
import { Tooltip } from '../../ui/Tooltip';
import { ErrorText, Frame, saveBlob } from '../general/ui';
import { jsonLanguage, jsonLanguageNotice as languageNotice } from '../json-formatter/json-language';
import type { ToolProps } from '../types';
import { ConversionControls } from './controls';
import { createDownloadNamer } from './delivery';
import { TablePreview } from './TablePreview';
import { csvDefaults, csvSample, jsonDefaults, jsonSample, previewText, type Conversion, type Direction, type Source } from './settings';
import { useConversion } from './use-conversion';
import papaNotice from './papaparse.NOTICE.txt?url';
import s from './tabular.module.scss';

type Draft = { source: Source; name?: string };
const samples = { 'csv-json': csvSample, 'json-csv': jsonSample };
const hasFiles = (event: DragEvent) => Array.from(event.dataTransfer.types).includes('Files');

function IconAction({ label, icon, onClick, disabled }: {
  label: string; icon: ReactNode; onClick: () => void; disabled?: boolean;
}) {
  return <Tooltip content={label} borderless>
    <IconButton size="sm" variant="ghost" label={label} disabled={disabled} onClick={onClick} className={s.icon}>{icon}</IconButton>
  </Tooltip>;
}

export default function CsvJsonConverter({ locale }: ToolProps) {
  const t = translator(locale);
  const [direction, setDirection] = useState<Direction>('csv-json');
  const [drafts, setDrafts] = useState<Record<Direction, Draft>>({
    'csv-json': { source: csvSample }, 'json-csv': { source: jsonSample },
  });
  const [csv, setCsv] = useState(csvDefaults);
  const [json, setJson] = useState(jsonDefaults);
  const [view, setView] = useState<'source' | 'table'>('source');
  const [downloadName] = useState(createDownloadNamer);
  const [fileError, setFileError] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const [clipboard, setClipboard] = useState<{ token: object; message: string }>();
  const fileField = useRef<HTMLInputElement>(null);
  const draft = drafts[direction];
  const conversion = useMemo<Conversion>(() => direction === 'csv-json'
    ? { direction, settings: csv } : { direction, settings: json }, [direction, csv, json]);
  const job = useConversion(draft.source, conversion);
  const result = job.finished?.result;
  const input = useMemo(() => typeof draft.source === 'string' ? previewText(draft.source)
    : job.input ?? { text: '', partial: true }, [draft.source, job.input]);
  const sourceExists = typeof draft.source !== 'string' || !!draft.source;
  const csvInput = direction === 'csv-json';
  const inputLabel = csvInput ? t("csv-json-converter.csvInput") : t("csv-json-converter.jsonInput");
  const outputType = csvInput ? 'JSON' : result?.delimiter === '\t' || json.delimiter === '\t' ? 'TSV' : 'CSV';
  const outputLabel = t("csv-json-converter.result", { outputType });
  const importLabel = t("csv-json-converter.importFile");
  const downloadLabel = t("csv-json-converter.download") + outputType;
  const inputLines = useMemo(() => input.text ? input.text.split(/\r\n|[\r\n]/).length : 0, [input.text]);

  function replace(mode: Direction, next: Draft) {
    setDrafts(previous => ({ ...previous, [mode]: next }));
    setFileError(undefined);
    setClipboard(undefined);
  }

  function importFiles(files: File[]) {
    if (files.length !== 1) {
      setFileError(t("csv-json-converter.importOneFileAtATime"));
      return;
    }
    const file = files[0];
    const ext = /\.([^.]+)$/.exec(file.name)?.[1].toLowerCase();
    if (ext !== 'csv' && ext !== 'tsv' && ext !== 'json') {
      setFileError(t("csv-json-converter.chooseACsvTsvOrJsonFile"));
      return;
    }
    const next = ext === 'json' ? 'json-csv' : 'csv-json';
    if (next === 'csv-json') setCsv(previous => ({ ...previous, delimiter: ext === 'tsv' ? '\t' : 'auto' }));
    replace(next, { source: file, name: file.name });
    setDirection(next);
  }

  async function copy(text: string, token: object) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setClipboard({ token, message: t("csv-json-converter.copied") });
    } catch {
      setClipboard({ token, message: t("csv-json-converter.couldNotWriteToTheClipboard") });
    }
  }

  const download = () => {
    if (!result) return;
    saveBlob(result.blob, downloadName(draft.name ?? '', outputType));
  };

  const delimiterName = result && {
    ',': t("csv-json-converter.comma"), ';': t("csv-json-converter.semicolon"), '\t': 'Tab', '|': t("csv-json-converter.pipe"),
  }[result.delimiter];
  const status = job.error ? t("csv-json-converter.conversionFailed")
    : job.stopped ? t("csv-json-converter.conversionCancelled")
    : job.busy ? t("csv-json-converter.converting") + job.percent + '%'
    : result ? t("csv-json-converter.converted") : t("csv-json-converter.waitingForInput");

  return <Frame locale={locale}>
    <div className={s.workspace} data-csv-json-converter data-csv-license={papaNotice} data-json-language-license={languageNotice}>
      <TextWorkbench toolbar={<ConversionControls locale={locale} direction={direction} csv={csv} json={json}
        onDirection={next => { setDirection(next); setFileError(undefined); setClipboard(undefined); }}
        setCsv={values => setCsv(previous => ({ ...previous, ...values }))}
        setJson={values => setJson(previous => ({ ...previous, ...values }))} />}>
        <TextEditorPane title={inputLabel} actions={<>
          <input ref={fileField} type="file" hidden accept=".csv,.tsv,.json" aria-label={importLabel} onChange={event => {
            if (event.currentTarget.files?.length) importFiles(Array.from(event.currentTarget.files));
            event.currentTarget.value = '';
          }} />
          <Button size="sm" variant="ghost" className={s.surfaceButton} aria-label={importLabel} onClick={() => fileField.current?.click()}>
            <FolderOpenIcon size={16} aria-hidden="true" /><span className={s.actionName}>{importLabel}</span>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => replace(direction, { source: samples[direction] })}>{t("csv-json-converter.sample")}</Button>
          <IconAction label={t("csv-json-converter.clearInput")} icon={<TrashIcon size={16} aria-hidden="true" />}
            disabled={!sourceExists} onClick={() => replace(direction, { source: '' })} />
          <IconAction label={t("csv-json-converter.copyInput")} icon={<CopyIcon size={16} aria-hidden="true" />}
            disabled={input.partial || !input.text} onClick={() => void copy(input.text, draft)} />
        </>} status={<>
          <div className={s.footer}>
            <span>{(result?.inputLines ?? inputLines) + t("csv-json-converter.lines")}{result && ' · ' + result.columns + t("csv-json-converter.columns")}</span>
            <span>{delimiterName && csvInput && t("csv-json-converter.delimiter") + delimiterName + ' · '}UTF-8</span>
          </div>
          {draft.name && <div className={s.filename} title={draft.name}>{draft.name}</div>}
          {input.partial && input.text && <div>{t("csv-json-converter.partialSourcePreviewConversionUsesTheFull")}</div>}
          {clipboard?.token === draft && <span role="status">{clipboard.message}</span>}
          <ErrorText error={fileError} />
        </>}>
          <div className={s.dropArea} data-dragging={dragging || undefined}
            onDragEnterCapture={event => { if (hasFiles(event)) { event.preventDefault(); setDragging(true); } }}
            onDragOverCapture={event => { if (hasFiles(event)) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; } }}
            onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false); }}
            onDropCapture={event => {
              if (!hasFiles(event)) return;
              event.preventDefault();
              event.stopPropagation();
              setDragging(false);
              importFiles(Array.from(event.dataTransfer.files));
            }}>
            <TextEditor key={direction} value={input.text} ariaLabel={inputLabel} preserveCarriageReturns lineWrapping={false}
              readOnly={input.partial} extensions={csvInput ? undefined : jsonLanguage}
              placeholder={t("csv-json-converter.typePasteOrDropAFile")}
              onChange={text => replace(direction, { source: text, name: draft.name })} />
          </div>
        </TextEditorPane>
        <TextEditorPane title={outputLabel} actions={<>
          <SegmentedControl label={t("csv-json-converter.resultView")} value={view} onValueChange={setView}
            items={[{ value: 'source', label: t("csv-json-converter.source") }, { value: 'table', label: t("csv-json-converter.table") }]}
            className={s.segments} density="compact" buttonFeedback />
          <IconAction label={t("csv-json-converter.copyResult")} icon={<CopyIcon size={16} aria-hidden="true" />}
            disabled={!result?.preview.text || result.preview.partial} onClick={() => result && void copy(result.preview.text, result)} />
          <Button size="sm" variant="primary" disabled={!result} aria-label={downloadLabel} onClick={download}>
            <DownloadSimpleIcon size={16} aria-hidden="true" /><span className={s.actionName}>{downloadLabel}</span>
          </Button>
        </>} status={<>
          <div className={s.footer}>
            <span>{result && t("csv-json-converter.recordsColumnsCells", { records: (result.records), columns: (result.columns), value: ((result.records * result.columns)) })}</span>
            <span className={result ? s.success : undefined} role="status">{status}</span>
          </div>

          {result?.preview.partial && <div>{t("csv-json-converter.partialResultPreviewDownloadTheCompleteFile")}</div>}
          {job.busy && <Button size="sm" variant="ghost" className={s.task} onClick={job.cancel}>{t("csv-json-converter.cancelConversion")}</Button>}
          {job.stopped && <Button size="sm" variant="ghost" className={s.task} onClick={job.retry}>{t("csv-json-converter.convertAgain")}</Button>}
          {result && clipboard?.token === result && <span role="status">{clipboard.message}</span>}
          <ErrorText error={job.error && formatMessage(locale, job.error)} />
        </>}>
          {view === 'source' ? <TextEditor value={result?.preview.text ?? ''} ariaLabel={outputLabel}
            readOnly lineWrapping={false} preserveCarriageReturns extensions={csvInput ? jsonLanguage : undefined} />
            : result && job.finished ? <TablePreview worker={job.finished.worker} result={result} locale={locale} />
              : <p className={s.empty}>{t("csv-json-converter.theTableAppearsAfterConversion")}</p>}
        </TextEditorPane>
      </TextWorkbench>
    </div>
  </Frame>;
}
