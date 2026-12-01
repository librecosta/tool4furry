import { useId, useMemo, useRef, useState } from 'react';
import { CaretRightIcon, ClipboardTextIcon, DownloadSimpleIcon, FolderOpenIcon } from '@phosphor-icons/react';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Button } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { TextAreaField } from '../../ui/TextField';
import { ErrorText, errorText, saveBlob } from '../general/ui';
import type { ToolProps } from '../types';
import { formatOptions, PageControls, UuidCopy, visibleRows, type Translate } from './controls';
import { decodeUuid, formatUuid, type InputFormat, type Representation } from './core';
import { createUuidNamer, mime, readUuidFile, serializeReport } from './delivery';
import { inspectBatch, inspectUuid, isValidUuid, uuidFields, variants, type Inspection } from './inspection';
import s from './workbench.module.scss';

type Props = { locale: ToolProps['locale']; t: Translate; namer: ReturnType<typeof createUuidNamer> };
const noValue = '—';
const fieldLabel = {
  'time-low': "uuid-generator.timeLow" as const, 'time-mid': "uuid-generator.timeMid" as const, 'time-high': "uuid-generator.timeHigh" as const,
  'time-big': "uuid-generator.timeHigh" as const, 'time-small': "uuid-generator.timeLow" as const, unix: "uuid-generator.unixMilliseconds2" as const,
  version: "uuid-generator.version" as const, variant: "uuid-generator.variant" as const, clock: "uuid-generator.clockSequence" as const, node: "uuid-generator.node" as const,
  'random-a': "uuid-generator.randomA" as const, 'random-b': "uuid-generator.randomB" as const, 'random-c': "uuid-generator.randomC" as const,
  'rand-a': "uuid-generator.randA" as const, 'rand-b': "uuid-generator.randB" as const, data: "uuid-generator.data" as const, nil: "uuid-generator.allZeros" as const, max: "uuid-generator.allOnes" as const,
};

function diagnosis(value: Inspection, t: Translate) {
  const label = {
    'invalid-encoding': t("uuid-generator.invalidCharactersLengthOrEncoding"),
    nil: t("uuid-generator.validNilValue"),
    max: t("uuid-generator.validMaxValue"),
    'other-variant': t("uuid-generator.decodable128BitValueWithAnotherVariant"),
    dce: t("uuid-generator.recognizedAsV2DceSecurity"),
    'unknown-version': t("uuid-generator.decodable128BitValueWithAnUnknown"),
    valid: t("uuid-generator.validUuidv", { version: (value.version) }),
  };
  return label[value.status];
}

const encodingOptions = (t: Translate) => [
  { value: 'auto', label: t("uuid-generator.autoDetectHexadecimalText") },
  { value: 'base64', label: 'Base64' }, { value: 'base64url', label: 'Base64URL' },
];

export default function Inspect(props: Props) {
  const { t } = props;
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  return <section className={s.inspect} aria-label={t("uuid-generator.validateInspect")}>
    <SegmentedControl unstyled className={s.choices} label={t("uuid-generator.validationMode")} value={mode} onValueChange={setMode}
      items={[{ value: 'single', label: t("uuid-generator.single") }, { value: 'batch', label: t("uuid-generator.batch") }]} />
    <div hidden={mode !== 'single'}><Single {...props} /></div>
    <div hidden={mode !== 'batch'}><Batch {...props} /></div>
  </section>;
}

function Single({ locale, t }: Props) {
  const inputId = useId();
  const revision = useRef(0);
  const [source, setSource] = useState('');
  const [inputFormat, setInputFormat] = useState<InputFormat>('auto');
  const [format, setFormat] = useState<Representation>('standard');
  const [structure, setStructure] = useState(false);
  const [error, setError] = useState<string>();
  const bytes = useMemo(() => decodeUuid(source, inputFormat), [source, inputFormat]);
  const parsed = useMemo(() => inspectUuid(bytes), [bytes]);
  async function paste() {
    const task = ++revision.current;
    try {
      const value = await navigator.clipboard.readText();
      if (task === revision.current) {
        setSource(value);
        setError(undefined);
      }
    } catch {
      if (task === revision.current)
        setError(t("uuid-generator.clipboardAccessFailedPasteDirectlyIntoThe"));
    }
  }
  return <>
    <div className={s.inspectInput}>
      <div className={s.inputField}>
        <label htmlFor={inputId}>{t("uuid-generator.enterAUuid")}</label>
        <div className={s.pasteField}>
          <input id={inputId} value={source} autoComplete="off" spellCheck={false} aria-invalid={!!source && !bytes}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            onChange={event => { revision.current++; setSource(event.target.value); setError(undefined); }} />
          <Button variant="ghost" size="sm" onClick={() => void paste()}><ClipboardTextIcon aria-hidden="true" />{t("uuid-generator.paste")}</Button>
        </div>
      </div>
      <SelectField label={t("uuid-generator.inputFormat")} value={inputFormat} options={encodingOptions(t)}
        onValueChange={value => value && setInputFormat(value as InputFormat)} />
    </div>
    <ErrorText error={error} />
    {source && <p className={s.validation} role="status" data-valid={isValidUuid(parsed)}><i aria-hidden="true" />{diagnosis(parsed, t)}</p>}
    {bytes && <>
      <dl className={s.details}>
        <div><dt>{t("uuid-generator.version")}</dt><dd>{parsed.version === null ? noValue : 'v' + parsed.version}</dd></div>
        <div><dt>{t("uuid-generator.variant")}</dt><dd>{parsed.variant ? variants[parsed.variant] : noValue}</dd></div>
        <div><dt>{t("uuid-generator.standardUuid")}</dt><dd><code>{parsed.normalized}</code></dd></div>
        {parsed.time && <>
          <div><dt>{t("uuid-generator.embeddedTimestampUtc")}</dt><dd><code>{parsed.time.utc ?? noValue}</code></dd></div>
          <div><dt>{t("uuid-generator.localTime")}</dt><dd>{parsed.time.utc ? new Date(parsed.time.utc).toLocaleString(locale, {
            year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
            fractionalSecondDigits: 3, timeZoneName: 'short',
          }) : noValue}</dd></div>
          {parsed.time.unit === 'gregorian-100ns' && <div><dt>{t("uuid-generator.rawGregorianTicks100Ns")}</dt><dd><code>{parsed.time.ticks}</code></dd></div>}
          <div><dt>{t("uuid-generator.unixMilliseconds")}</dt><dd><code>{parsed.time.unixMs}</code></dd></div>
        </>}
      </dl>
      {parsed.time && <p className={s.muted}>{t("uuid-generator.theTimestampComesFromTheUuidField")}</p>}
      <div className={s.convert}>
        <SelectField label={t("uuid-generator.convertFormat")} value={format} options={formatOptions(t)}
          onValueChange={value => value && setFormat(value as Representation)} />
        {format !== 'standard' && <>
          <code data-uuid-converted>{formatUuid(bytes, format)}</code>
          <UuidCopy icon value={formatUuid(bytes, format)} label={t("uuid-generator.copyConvertedUuid")} t={t} />
        </>}
        <UuidCopy value={parsed.normalized!} label={t("uuid-generator.copyStandardUuid")} t={t} />
      </div>
      <Button className={s.structureToggle} variant="ghost" size="sm" aria-expanded={structure}
        onClick={() => setStructure(value => !value)}>{t("uuid-generator.viewUuidStructure")}<CaretRightIcon aria-hidden="true" /></Button>
      {structure && <Structure bytes={bytes} parsed={parsed} t={t} />}
    </>}
  </>;
}

function Structure({ bytes, parsed, t }: { bytes: Uint8Array; parsed: Inspection; t: Translate }) {
  const fields = uuidFields(bytes, parsed);
  return <section className={s.structure} aria-label={t("uuid-generator.128BitUuidStructure")} data-uuid-structure>
    <div className={s.bitScale} aria-hidden="true">{[0, 32, 64, 96, 128].map(bit => <span key={bit}>{bit}</span>)}</div>
    <div className={s.bitBar} aria-hidden="true">
      {fields.map(field => <span key={field.start} data-field={field.name} style={{ flexGrow: field.width, flexBasis: 0 }} />)}
    </div>
    <ol>
      {fields.map(field => <li key={field.start} data-field={field.name}>
        <span className={s.fieldSwatch} aria-hidden="true" />
        <strong>{Object.hasOwn(fieldLabel, field.name) ? t(fieldLabel[field.name as keyof typeof fieldLabel]) : field.name}</strong><span className={s.muted}>{field.start}–{field.start + field.width - 1}</span>
        <code>{field.bits}</code>
      </li>)}
    </ol>
    {parsed.version === 7 && <p className={s.muted}>{t("uuid-generator.randAAndRandBMayContain")}</p>}
  </section>;
}

function Batch({ locale, t, namer }: Props) {
  const file = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const [reading, setReading] = useState(false);
  const [source, setSource] = useState('');
  const [format, setFormat] = useState<InputFormat>('auto');
  const [report, setReport] = useState<Awaited<ReturnType<typeof inspectBatch>>>();
  const [page, setPage] = useState(0);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string>();
  function invalidate() {
    revision.current++;
    setReport(undefined);
    setError(undefined);
  }
  async function importFile(selected: File) {
    invalidate();
    const task = revision.current;
    setReading(true);
    try {
      const value = await readUuidFile(selected);
      if (task === revision.current) setSource(value);
    } catch (cause) {
      if (task === revision.current) setError(errorText(cause, locale));
    } finally {
      setReading(false);
    }
  }
  async function run() {
    const task = ++revision.current;
    setWorking(true);
    setError(undefined);
    try {
      const next = await inspectBatch(source, format);
      if (task === revision.current) {
        setPage(0);
        setReport(next);
      }
    } catch (cause) {
      if (task === revision.current) setError(errorText(cause, locale));
    } finally {
      setWorking(false);
    }
  }
  function download(output: 'json' | 'csv') {
    try {
      if (report) saveBlob(new Blob([serializeReport(report.rows, output)], { type: mime[output] }), namer('uuid-validation', output));
      setError(undefined);
    } catch (cause) {
      setError(errorText(cause, locale));
    }
  }
  return <>
    <TextAreaField label={t("uuid-generator.uuidsOnePerLine")} value={source} rows={5} spellCheck={false}
      onChange={value => { invalidate(); setSource(value); }} className={s.bulkInput} />
    <div className={s.batchActions}>
      <SelectField label={t("uuid-generator.inputFormat")} value={format} options={encodingOptions(t)}
        onValueChange={value => { if (value) { invalidate(); setFormat(value as InputFormat); } }} />
      <div className={s.actions}>
        <input ref={file} type="file" hidden accept="text/plain,.txt" onChange={event => {
          const selected = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (selected) void importFile(selected);
        }} />
        <Button disabled={working} loading={reading} onClick={() => file.current?.click()}><FolderOpenIcon aria-hidden="true" />{t("uuid-generator.importText")}</Button>
        <Button disabled={!source || reading} loading={working} variant="primary" onClick={() => void run()}>{t("uuid-generator.validateAll")}</Button>
      </div>
    </div>
    <ErrorText error={error} />
    {report && <>
      <div className={s.stats} role="status" data-uuid-report>
        <span>{t("uuid-generator.total")} <strong>{report.rows.length}</strong></span>
        <span>{t("uuid-generator.valid")} <strong>{report.valid}</strong></span>
        <span>{t("uuid-generator.invalid")} <strong>{report.invalid}</strong></span>
        <span>{t("uuid-generator.duplicates")} <strong>{report.duplicates}</strong></span>
      </div>
      <p className={s.muted}>{t("uuid-generator.versionDistribution")} {Array.from(report.distribution, ([key, value]) => {
        const statuses: Record<string, string> = { nil: 'Nil', max: 'Max', 'other-variant': t("uuid-generator.otherVariant"), 'invalid-encoding': t("uuid-generator.invalidEncoding") };
        return (statuses[key] ?? key) + ' × ' + value;
      }).join(' · ')}</p>
      <div className={s.reportScroll} role="region" aria-label={t("uuid-generator.validationResultsByLine")} tabIndex={0}>
        <table className={s.report}>
          <thead><tr>{[t("uuid-generator.line"), t("uuid-generator.originalInput"), t("uuid-generator.status"), t("uuid-generator.version"),
            t("uuid-generator.variant"), 'UTC'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{report.rows.slice(page * visibleRows, (page + 1) * visibleRows).map(row =>
            <tr key={row.line} data-uuid-report-row>
              <td data-label={t("uuid-generator.line")}>{row.line}</td>
              <td data-label={t("uuid-generator.originalInput")}><code title={row.input}>{row.input || noValue}</code></td>
              <td data-label={t("uuid-generator.status")}>{diagnosis(row, t)}{row.duplicate && <span className={s.duplicate}>{t("uuid-generator.duplicate")}</span>}</td>
              <td data-label={t("uuid-generator.version")}>{row.version === null ? noValue : 'v' + row.version}</td>
              <td data-label={t("uuid-generator.variant")}>{row.variant ? variants[row.variant] : noValue}</td>
              <td data-label="UTC"><code>{row.time?.utc ?? noValue}</code></td>
            </tr>)}</tbody>
        </table>
      </div>
      <footer className={s.resultFooter}>
        <PageControls total={report.rows.length} {...{ page, setPage, t }} />
        <div className={s.actions}>
          {(['json', 'csv'] as const).map(output => <Button key={output} onClick={() => download(output)}>
            <DownloadSimpleIcon size={17} aria-hidden="true" />{t("uuid-generator.download") + output.toUpperCase()}
          </Button>)}
        </div>
      </footer>
    </>}
  </>;
}
