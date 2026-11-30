import { useState } from 'react';
import { DownloadSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField } from '../../ui/SelectField';
import { TextAreaField, TextField } from '../../ui/TextField';
import { TextEditor } from '../../ui/text-editor/TextEditor';
import { CopyAction } from './CopyAction';
import { Pager } from './Inspector';
import {
  limits, type Assertion, type Capture, type ExtractFormat, type ExtractSettings, type Issue,
  type RegexResult, type TestCase,
} from './protocol';
import { issueText, type Translate } from './reference';
import s from './workbench.module.scss';

export function Output({ title, value, format, download, t, view, note, children }: {
  title: string; value?: string; format: ExtractFormat;
  download: (format: ExtractFormat, value: string) => void; t: Translate;
  view?: React.ReactNode; note?: string; children?: React.ReactNode;
}) {
  return <div className={s.resultPane}>
    <header className={s.paneHeader}>
      <strong>{title}</strong>
      <div className={s.actions}>
        {view}
        <CopyAction label={t("regex-tester.copyResult")} value={value} t={t} />
        <Button size="sm" variant="ghost" className={s.compactButton} disabled={value === undefined} onClick={() => download(format, value!)}>
          <DownloadSimpleIcon size={16} />{t("regex-tester.download") + format.toUpperCase()}
        </Button>
      </div>
    </header>
    {value === undefined ? <p className={s.resultEmpty}>{t("regex-tester.runAMatchToSeeTheResult")}</p>
      : children ?? <TextEditor value={value.slice(0, limits.preview)} readOnly preserveCarriageReturns
        ariaLabel={t("regex-tester.outputResult")} className={s.outputEditor} />}
    {value !== undefined && <footer className={s.resultFooter}>
      <span className={s.note}>{value.length > limits.preview
        ? t("regex-tester.previewLimitedTo64KiCodeUnits")
        : value.length ? note : t("regex-tester.theResultIsAnEmptyString")}</span>
    </footer>}
  </div>;
}

export function ReplacePreview({ result, t, download }: {
  result?: RegexResult; t: Translate; download: (format: ExtractFormat, value: string) => void;
}) {
  const [diff, setDiff] = useState(false);
  const value = result?.replaced;
  return <Output title={t("regex-tester.replacementResult")} value={value} format="txt" {...{ t, download }}
    note={value !== undefined ? t("regex-tester.replacements", { count: (result!.count) }) : undefined}
    view={<Button size="sm" variant="ghost" className={s.compactButton} aria-pressed={diff} disabled={value === undefined}
      onClick={() => setDiff(previous => !previous)}>{t("regex-tester.changes")}</Button>}>
    {diff && value !== undefined ? (result?.diff
      ? <pre className={s.diff} aria-label={t("regex-tester.changesFromTheOriginal")}>
        {result.diff.map((part, index) => part.added
          ? <ins key={index}>{part.value}</ins>
          : part.removed ? <del key={index}>{part.value}</del> : <span key={index}>{part.value}</span>)}
      </pre>
      : <p className={s.resultEmpty}>{t("regex-tester.theDiffExceedsItsPreviewBudgetSwitch")}</p>) : undefined}
  </Output>;
}

const separatorEscapes = { n: '\n', r: '\r', t: '\t', '\\': '\\' };

function displaySeparator(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll('\n', '\\n').replaceAll('\r', '\\r').replaceAll('\t', '\\t');
}

export function ExtractRules({ captures, settings, update, t }: {
  captures: Capture[]; settings: ExtractSettings; update: (settings: ExtractSettings) => void;
  t: Translate;
}) {
  const [draft, setDraft] = useState<{ entry: string; value: string }>();
  const separator = draft?.value === settings.separator ? draft.entry : displaySeparator(settings.separator);
  const separatorHelp = t("regex-tester.useNForALineBreakR");
  const named = [...new Set(captures.flatMap(capture => capture.name === undefined ? [] : [capture.name]))];
  const options = [
    { value: '#0', label: t("regex-tester.entireMatch") },
    ...captures.filter(({ index }) => index > 0).map(({ index }) => ({ value: '#' + index, label: t("regex-tester.group2") + index })),
    ...named.map(name => ({ value: ':' + name, label: t("regex-tester.namedCapture") + name })),
  ];
  const selected = (typeof settings.group === 'number' ? '#' : ':') + settings.group;
  if (!options.some(option => option.value === selected)) options.push({ value: selected, label: selected.slice(1) });
  return <div className={s.extractSettings}>
    <SelectField label={t("regex-tester.extractFrom")} options={options} value={selected} appearance="quiet"
      onValueChange={value => { if (value) update({ ...settings, group: value[0] === ':' ? value.slice(1) : Number(value.slice(1)) }); }} />
    <SelectField label={t("regex-tester.outputFormat")} options={['txt', 'json', 'csv'].map(value => ({ value, label: value.toUpperCase() }))}
      appearance="quiet" value={settings.format} onValueChange={format => {
        if (format) update({ ...settings, format: format as ExtractFormat });
      }} />
    {settings.format === 'txt' && <TextField label={t("regex-tester.txtSeparator")} className={s.separatorInput}
      value={separator} title={separatorHelp} aria-description={separatorHelp} spellCheck={false}
      onChange={entry => {
        const value = entry.replace(/\\([nrt\\])/g, (_, escape: keyof typeof separatorEscapes) => separatorEscapes[escape]);
        setDraft({ entry, value });
        update({ ...settings, separator: value });
      }} />}
    <CheckboxField label={t("regex-tester.removeDuplicates")} checked={settings.unique} onCheckedChange={unique => update({ ...settings, unique })} />
  </div>;
}

export function TestsPanel({ cases, update, add, remove, result, error, t, running, run }: {
  cases: TestCase[]; update: (index: number, patch: Partial<TestCase>) => void;
  add: () => void; remove: (index: number) => void; result?: RegexResult; error?: Issue; t: Translate;
  running: boolean; run: () => void;
}) {
  const [page, setPage] = useState(0);
  const size = 5, visible = Math.min(page, Math.max(0, Math.ceil(cases.length / size) - 1));
  const assertions = [
    ['match', t("regex-tester.shouldMatch")], ['no-match', t("regex-tester.shouldNotMatch")],
    ['count', t("regex-tester.matchCount")], ['replace', t("regex-tester.replacementResult")],
  ].map(([value, label]) => ({ value, label }));
  return <section aria-label={t("regex-tester.testCases")}>
    <header className={s.testsHeader}>
      <strong>{t("regex-tester.testCases")}</strong>
      <div className={s.actions}>
        <Button size="sm" variant="ghost" className={s.compactButton} disabled={cases.length >= limits.tests}
          onClick={() => { add(); setPage(Math.floor(cases.length / size)); }}><PlusIcon />{t("regex-tester.addCase")}</Button>
        <Button size="sm" variant="primary" className={s.compactButton} disabled={running || !cases.length}
          onClick={run}>{t("regex-tester.runAllTests")}</Button>
      </div>
    </header>
    {cases.length ? <table className={s.caseTable} aria-label={t("regex-tester.testResults")}>
      <thead><tr>
        <th scope="col">{t("regex-tester.testInput")}</th><th scope="col">{t("regex-tester.expected")}</th>
        <th scope="col">{t("regex-tester.actual")}</th><th scope="col">{t("regex-tester.status")}</th>
        <th scope="col" aria-label={t("regex-tester.actions")} />
      </tr></thead>
      <tbody>{cases.slice(visible * size, (visible + 1) * size).map((test, offset) => {
        const index = visible * size + offset;
        const actual = result?.tests?.find(item => item.id === test.id);
        const status = actual?.status ?? (error ? 'error' : undefined);
        const issue = actual?.issue ?? error;
        return <tr key={test.id}>
          <td className={s.caseInput}>
            <TextAreaField label={t("regex-tester.caseText") + (index + 1)} className={s.caseField} rows={2}
              placeholder={t("regex-tester.enterTestText")} spellCheck={false} value={test.text}
              onChange={text => update(index, { text })} />
          </td>
          <td className={s.assertion}>
            <SelectField label={t("regex-tester.assertion") + (index + 1)} appearance="quiet" options={assertions}
              value={test.assertion} onValueChange={assertion => {
                if (assertion) update(index, { assertion: assertion as Assertion, expected: '' });
              }} />
            {test.assertion === 'count'
              ? <TextField label={t("regex-tester.expectedCount")} className={s.caseField} inputMode="numeric"
                value={test.expected} onChange={expected => update(index, { expected })} />
              : test.assertion === 'replace' && <TextAreaField label={t("regex-tester.expectedReplacement")} className={s.caseField}
                rows={2} spellCheck={false}
                hint={t("regex-tester.usesTheExpressionFromReplaceMode")}
                value={test.expected} onChange={expected => update(index, { expected })} />}
          </td>
          <td className={s.actual} data-label={t("regex-tester.actual")}>
            {issue ? issueText(issue, t) : actual?.actual === undefined ? '—' : <code>{
              test.assertion === 'match' || test.assertion === 'no-match'
                ? (actual.actual === 'true' ? t("regex-tester.matched") : t("regex-tester.noMatch"))
                : actual.actual === '' ? t("regex-tester.emptyString") : actual.actual}{actual.truncated ? '…' : ''}</code>}
          </td>
          <td><span className={s.testStatus} data-state={status}>{status === 'pass' ? t("regex-tester.pass")
            : status === 'fail' ? t("regex-tester.fail") : status === 'error' ? t("regex-tester.error") : t("regex-tester.notRun")}</span></td>
          <td><IconButton label={t("regex-tester.deleteCase") + (index + 1)} size="sm" variant="ghost"
            className={s.compactButton} onClick={() => remove(index)}><TrashIcon /></IconButton></td>
        </tr>;
      })}</tbody>
    </table> : <p className={s.resultEmpty}>{t("regex-tester.addACaseToVerifyAMatch")}</p>}
    <Pager t={t} page={visible} size={size} count={cases.length} onChange={setPage} />
  </section>;
}
