import { translator } from '../../i18n/runtime';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CopyIcon, DownloadSimpleIcon, PlayIcon, StopIcon, TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { Collapsible } from '../../ui/Disclosure';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import { TextEditor } from '../../ui/text-editor/TextEditor';
import { TextEditorPane } from '../../ui/text-editor/TextEditorPane';
import { TextWorkbench } from '../../ui/text-editor/TextWorkbench';
import type { Locale } from '../../i18n/locale';
import { Frame, errorText, saveBlob } from '../general/ui';
import type { ToolProps } from '../types';
import { AutoMBAEngine, AutoMBAError } from './client';
import { issueLine, reasonText, verificationText, warningText } from './diagnostics';
import {
  bitWidths, defaultSettings, exampleCode, isSimplifyMode, simplifyModes,
  type EngineRequest, type EngineResult, type EngineSettings,
} from './protocol';
import notice from './automba.NOTICE.txt?url&no-inline';
import s from './automba.module.scss';

type Run = { key: string; result?: EngineResult; error?: string };

// Display bounds: the engine caps its own trace, and the tables stay scannable.
const stepsShown = 100;
const variablesShown = 100;
const downloadName = 'automba.c';

function engineError(cause: unknown, locale: Locale): string {
  const t = translator(locale);
  if (cause instanceof AutoMBAError) {
    if (cause.code === 'too-large') return t("automba.issue.inputTooLarge");
    if (cause.code === 'timeout') return t("automba.timedOut");
    if (cause.code === 'unavailable') return t("automba.engineUnavailable");
    return t("automba.engineFailed");
  }
  return errorText(cause, locale);
}

export default function AutoMBA({ locale }: ToolProps) {
  const t = useMemo(() => translator(locale), [locale]);
  const [code, setCode] = useState(exampleCode);
  const [settings, setSettings] = useState<EngineSettings>(defaultSettings);
  const [run, setRun] = useState<Run>();
  const [busy, setBusy] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [message, setMessage] = useState('');
  const [stepsOpen, setStepsOpen] = useState(false);
  const [variablesOpen, setVariablesOpen] = useState(false);
  const [engine] = useState(() => new AutoMBAEngine());
  const active = useRef('');
  const feedback = useRef(0);

  useEffect(() => () => engine.clear('cancelled'), [engine]);

  const request = useMemo<EngineRequest>(() => ({ ...settings, code }), [settings, code]);
  const key = useMemo(() => JSON.stringify(request), [request]);
  const current = run?.key === key;
  const result = current ? run?.result : undefined;
  const error = current ? run?.error ?? (result?.error ? issueLine(result.error, locale) : undefined) : undefined;

  useEffect(() => {
    active.current = key;
    feedback.current++;
    setMessage('');
    // The module and its Go runtime load on the first explicit run, then every
    // edit re-runs against the same Worker.
    if (!engaged || !code.trim()) return;
    const timer = setTimeout(() => void execute(request, key),
      code.length + settings.roots.length > 100_000 ? 600 : 240);
    return () => clearTimeout(timer);
    // The serialized request identity carries code and settings together; the
    // effect re-runs for a locale change so visible failure text stays current.
  }, [key, locale, engaged]);

  async function execute(target: EngineRequest, token: string) {
    if (token !== active.current) return;
    setBusy(true);
    try {
      const value = await engine.simplify(target);
      if (token === active.current) setRun({ key: token, result: value });
    } catch (cause) {
      if (cause instanceof AutoMBAError && cause.code === 'cancelled') return;
      if (token === active.current) setRun({ key: token, error: engineError(cause, locale) });
    } finally {
      if (token === active.current) setBusy(false);
    }
  }

  const update = <Key extends keyof EngineSettings>(field: Key, value: EngineSettings[Key]) =>
    setSettings(previous => ({ ...previous, [field]: value }));

  // Mode labels drive both the select and the note below the controls.
  const modeLabels = {
    normal: t("automba.modeNormal"),
    iterate: t("automba.modeIterate"),
    deep: t("automba.modeDeep"),
    refs: t("automba.modeRefs"),
  };
  // The selected mode's behaviour, stated once next to the action.
  const modeNote = {
    normal: t("automba.modeNoteNormal"),
    iterate: t("automba.modeNoteIterate"),
    deep: t("automba.modeNoteDeep"),
    refs: t("automba.modeNoteRefs"),
  }[settings.mode];

  const output = result?.output ?? '';
  const enabled = !!result && !!result.output && !result.error;
  const stats = result && !result.error
    ? t("automba.statistics", {
      value: result.statements.toLocaleString(locale),
      value2: result.simplified.toLocaleString(locale),
      value3: result.merged.toLocaleString(locale),
    })
    : '';
  const verification = result?.verification ? verificationText(result.verification, locale) : undefined;
  const warnings = result?.warnings ?? [];
  const steps = (result?.steps ?? []).slice(0, stepsShown);
  const definitions = (result?.definitions ?? []).slice(0, variablesShown);

  const copy = async () => {
    if (!enabled) return;
    const token = ++feedback.current;
    try {
      await navigator.clipboard.writeText(output);
      if (token === feedback.current) setMessage(t("automba.copied"));
    } catch {
      if (token === feedback.current) setMessage(t("automba.copyFailed"));
    }
  };
  const action = (label: string, icon: ReactNode, onClick: () => void, disabled: boolean) => <Tooltip content={label}>
    <IconButton label={label} variant="ghost" size="sm" className={s.icon} disabled={disabled} onClick={onClick}>{icon}</IconButton>
  </Tooltip>;

  return <Frame locale={locale}>
    <link rel="license" href={notice} />
    <div className={s.workspace} data-automba>
      <TextWorkbench toolbar={<div className={s.toolbar}>
        <span className={s.field}>
          <span className={s.fieldLabel}>{t("automba.width")}</span>
          <SegmentedControl label={t("automba.width")} value={settings.width} density="compact"
            items={bitWidths.map(width => ({ value: width, label: String(width) }))}
            onValueChange={width => update('width', width)} />
        </span>
        <SelectField label={t("automba.mode")} value={settings.mode} appearance="quiet"
          options={simplifyModes.map(mode => ({
            value: mode,
            label: modeLabels[mode],
          }))}
          onValueChange={value => update('mode', isSimplifyMode(value) ? value : 'normal')} />
        <TextField label={t("automba.roots")} hint={t("automba.rootsHint")}
          value={settings.roots} disabled={settings.mode !== 'refs'}
          onChange={value => update('roots', value)} />
        <TextField label={t("automba.impureCalls")} hint={t("automba.impureCallsHint")}
          value={settings.impureCalls} onChange={value => update('impureCalls', value)} />
        <fieldset className={s.toggles}>
          <legend>{t("automba.settings")}</legend>
          <CheckboxField label={t("automba.signed")} checked={settings.signed}
            onCheckedChange={value => update('signed', value)} />
          <CheckboxField label={t("automba.extendedC")} checked={settings.extendedC}
            onCheckedChange={value => update('extendedC', value)} />
          <CheckboxField label={t("automba.cse")} checked={settings.cse}
            onCheckedChange={value => update('cse', value)} />
          <CheckboxField label={t("automba.deadCode")} checked={settings.deadCode}
            onCheckedChange={value => update('deadCode', value)} />
          <CheckboxField label={t("automba.preserveSideEffects")} checked={settings.preserveSideEffects}
            disabled={settings.mode !== 'refs'}
            onCheckedChange={value => update('preserveSideEffects', value)} />
          <CheckboxField label={t("automba.verify")} checked={settings.verify}
            onCheckedChange={value => update('verify', value)} />
        </fieldset>
        <div className={s.actions}>
          <p className={s.modeNote} role="note" aria-live="polite">
            <strong className={s.modeName}>{modeLabels[settings.mode]}</strong> · {modeNote}
          </p>
          {busy
            ? <Button size="sm" variant="secondary" onClick={() => { engine.clear('cancelled'); setBusy(false); }}>
              <StopIcon />{t("automba.cancel")}
            </Button>
            : <Button size="sm" variant="primary" disabled={!code.trim()}
              onClick={() => engaged ? void execute(request, key) : setEngaged(true)}>
              <PlayIcon />{t("automba.run")}
            </Button>}
        </div>
      </div>}>
        <TextEditorPane title={t("automba.input")}
          actions={action(t("automba.clearInput"), <TrashIcon size={18} aria-hidden="true" />, () => setCode(''), !code)}
          status={code ? t("automba.characters", { value: code.length.toLocaleString(locale) }) : ''}>
          <TextEditor ariaLabel={t("automba.input")} value={code} onChange={setCode}
            placeholder={t("automba.inputPlaceholder")} />
        </TextEditorPane>
        <TextEditorPane title={t("automba.output")} busy={busy}
          actions={<>
            {action(t("automba.copyResult"), <CopyIcon size={18} aria-hidden="true" />, () => void copy(), !enabled)}
            {action(t("automba.downloadC"), <DownloadSimpleIcon size={18} aria-hidden="true" />, () => {
              if (enabled) saveBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), downloadName);
            }, !enabled)}
          </>}
          status={busy ? t("automba.working") : stats}>
          <TextEditor ariaLabel={t("automba.output")} value={output} readOnly
            placeholder={t("automba.outputPlaceholder")} />
        </TextEditorPane>
      </TextWorkbench>
      {error && <InlineAlert tone="danger" announce="assertive">{error}</InlineAlert>}
      {warnings.length > 0 && <InlineAlert tone="warning">
        <strong>{t("automba.warnings")}</strong>
        <ul className={s.list}>
          {warnings.map((warning, index) => {
            const text = warningText(warning, locale);
            return <li key={`${warning.code}-${index}`}>
              {text.text}{text.detail ? <> · <code>{text.detail}</code></> : null}
            </li>;
          })}
        </ul>
      </InlineAlert>}
      {verification && <InlineAlert tone={verification.tone} announce="polite">
        {verification.text}
        {verification.detail && <span className={s.detail}>
          {' '}· {t("automba.verification.unchecked", { value: verification.detail })}
        </span>}
      </InlineAlert>}
      {result && !result.error && !result.changed && <InlineAlert tone="info">{t("automba.unchanged")}</InlineAlert>}
      <div className={s.trace}>
        <Collapsible label={t("automba.steps")} open={stepsOpen} onOpenChange={setStepsOpen} disabled={!steps.length}>
          <p className={s.note}>{t("automba.stepsHint")}</p>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">{t("automba.line")}</th>
                <th scope="col">{t("automba.before")}</th>
                <th scope="col">{t("automba.after")}</th>
                <th scope="col">{t("automba.reason")}</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((step, index) => <tr key={`${step.line}-${index}`} data-removed={step.removed || undefined}>
                <td>{step.line}</td>
                <td><code>{step.before}</code></td>
                <td>{step.removed ? <em>{t("automba.removed")}</em> : <code>{step.after}</code>}</td>
                <td>{reasonText(step.reason, locale)}</td>
              </tr>)}
            </tbody>
          </table>
        </Collapsible>
        <Collapsible label={t("automba.variables")} open={variablesOpen} onOpenChange={setVariablesOpen}
          disabled={!definitions.length}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">{t("automba.line")}</th>
                <th scope="col">{t("automba.variable")}</th>
                <th scope="col">{t("automba.before")}</th>
                <th scope="col">{t("automba.after")}</th>
                <th scope="col">{t("automba.reason")}</th>
              </tr>
            </thead>
            <tbody>
              {definitions.map((definition, index) => <tr key={`${definition.name}-${index}`}>
                <td>{definition.line}</td>
                <td><code>{definition.name}</code></td>
                <td>{definition.source
                  ? <code>{definition.source}</code>
                  : <em>{t("automba.generated")}</em>}</td>
                <td>{definition.removed
                  ? <em>{t("automba.removed")}</em>
                  : <code>{definition.simplified}</code>}</td>
                <td>{reasonText(definition.reason, locale)}</td>
              </tr>)}
            </tbody>
          </table>
        </Collapsible>
      </div>
      {!!message && <p role="status" className={s.feedback}>{message}</p>}
    </div>
  </Frame>;
}
