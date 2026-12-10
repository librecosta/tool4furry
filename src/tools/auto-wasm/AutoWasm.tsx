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
import { AutoWasmEngine, AutoWasmError } from './client';
import { issueText, reasonText, verificationText, warningText } from './diagnostics';
import {
  bitWidths, defaultSettings, exampleCode, isSimplifyMode, simplifyModes,
  type EngineRequest, type EngineResult, type EngineSettings,
} from './protocol';
import notice from './auto-wasm.NOTICE.txt?url&no-inline';
import s from './auto-wasm.module.scss';

type Run = { key: string; result?: EngineResult; error?: string };

// Display bounds: the engine caps its own trace, and the tables stay scannable.
const stepsShown = 100;
const variablesShown = 100;
const downloadName = 'automba.c';

function engineError(cause: unknown, locale: Locale): string {
  const t = translator(locale);
  if (cause instanceof AutoWasmError) {
    if (cause.code === 'too-large') return t("auto-wasm.issue.inputTooLarge");
    if (cause.code === 'timeout') return t("auto-wasm.timedOut");
    if (cause.code === 'unavailable') return t("auto-wasm.engineUnavailable");
    return t("auto-wasm.engineFailed");
  }
  return errorText(cause, locale);
}

export default function AutoWasm({ locale }: ToolProps) {
  const t = useMemo(() => translator(locale), [locale]);
  const [code, setCode] = useState(exampleCode);
  const [settings, setSettings] = useState<EngineSettings>(defaultSettings);
  const [run, setRun] = useState<Run>();
  const [busy, setBusy] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [message, setMessage] = useState('');
  const [stepsOpen, setStepsOpen] = useState(false);
  const [variablesOpen, setVariablesOpen] = useState(false);
  const [engine] = useState(() => new AutoWasmEngine());
  const active = useRef('');
  const feedback = useRef(0);

  useEffect(() => () => engine.clear('cancelled'), [engine]);

  const request = useMemo<EngineRequest>(() => ({ ...settings, code }), [settings, code]);
  const key = useMemo(() => JSON.stringify(request), [request]);
  const current = run?.key === key;
  const result = current ? run?.result : undefined;
  const error = current ? run?.error ?? (result?.error ? issueText(result.error, locale) : undefined) : undefined;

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
      if (cause instanceof AutoWasmError && cause.code === 'cancelled') return;
      if (token === active.current) setRun({ key: token, error: engineError(cause, locale) });
    } finally {
      if (token === active.current) setBusy(false);
    }
  }

  const update = <Key extends keyof EngineSettings>(field: Key, value: EngineSettings[Key]) =>
    setSettings(previous => ({ ...previous, [field]: value }));

  // Mode labels drive both the select and the note below the controls.
  const modeLabels = {
    normal: t("auto-wasm.modeNormal"),
    iterate: t("auto-wasm.modeIterate"),
    deep: t("auto-wasm.modeDeep"),
    refs: t("auto-wasm.modeRefs"),
  };
  // The selected mode's behaviour, stated once next to the action.
  const modeNote = {
    normal: t("auto-wasm.modeNoteNormal"),
    iterate: t("auto-wasm.modeNoteIterate"),
    deep: t("auto-wasm.modeNoteDeep"),
    refs: t("auto-wasm.modeNoteRefs"),
  }[settings.mode];

  const output = result?.output ?? '';
  const enabled = !!result && !!result.output && !result.error;
  const stats = result && !result.error
    ? t("auto-wasm.statistics", {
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
      if (token === feedback.current) setMessage(t("auto-wasm.copied"));
    } catch {
      if (token === feedback.current) setMessage(t("auto-wasm.copyFailed"));
    }
  };
  const action = (label: string, icon: ReactNode, onClick: () => void, disabled: boolean) => <Tooltip content={label}>
    <IconButton label={label} variant="ghost" size="sm" className={s.icon} disabled={disabled} onClick={onClick}>{icon}</IconButton>
  </Tooltip>;

  return <Frame locale={locale}>
    <link rel="license" href={notice} />
    <div className={s.workspace} data-auto-wasm>
      <TextWorkbench toolbar={<div className={s.toolbar}>
        <span className={s.field}>
          <span className={s.fieldLabel}>{t("auto-wasm.width")}</span>
          <SegmentedControl label={t("auto-wasm.width")} value={settings.width} density="compact"
            items={bitWidths.map(width => ({ value: width, label: String(width) }))}
            onValueChange={width => update('width', width)} />
        </span>
        <SelectField label={t("auto-wasm.mode")} value={settings.mode} appearance="quiet"
          options={simplifyModes.map(mode => ({
            value: mode,
            label: modeLabels[mode],
          }))}
          onValueChange={value => update('mode', isSimplifyMode(value) ? value : 'normal')} />
        <TextField label={t("auto-wasm.roots")} hint={t("auto-wasm.rootsHint")}
          value={settings.roots} disabled={settings.mode !== 'refs'}
          onChange={value => update('roots', value)} />
        <TextField label={t("auto-wasm.impureCalls")} hint={t("auto-wasm.impureCallsHint")}
          value={settings.impureCalls} onChange={value => update('impureCalls', value)} />
        <fieldset className={s.toggles}>
          <legend>{t("auto-wasm.settings")}</legend>
          <CheckboxField label={t("auto-wasm.signed")} checked={settings.signed}
            onCheckedChange={value => update('signed', value)} />
          <CheckboxField label={t("auto-wasm.extendedC")} checked={settings.extendedC}
            onCheckedChange={value => update('extendedC', value)} />
          <CheckboxField label={t("auto-wasm.cse")} checked={settings.cse}
            onCheckedChange={value => update('cse', value)} />
          <CheckboxField label={t("auto-wasm.deadCode")} checked={settings.deadCode}
            onCheckedChange={value => update('deadCode', value)} />
          <CheckboxField label={t("auto-wasm.preserveSideEffects")} checked={settings.preserveSideEffects}
            disabled={settings.mode !== 'refs'}
            onCheckedChange={value => update('preserveSideEffects', value)} />
          <CheckboxField label={t("auto-wasm.verify")} checked={settings.verify}
            onCheckedChange={value => update('verify', value)} />
        </fieldset>
        <div className={s.actions}>
          <p className={s.modeNote} role="note" aria-live="polite">
            <strong className={s.modeName}>{modeLabels[settings.mode]}</strong> · {modeNote}
          </p>
          {busy
            ? <Button size="sm" variant="secondary" onClick={() => { engine.clear('cancelled'); setBusy(false); }}>
              <StopIcon />{t("auto-wasm.cancel")}
            </Button>
            : <Button size="sm" variant="primary" disabled={!code.trim()}
              onClick={() => engaged ? void execute(request, key) : setEngaged(true)}>
              <PlayIcon />{t("auto-wasm.run")}
            </Button>}
        </div>
      </div>}>
        <TextEditorPane title={t("auto-wasm.input")}
          actions={action(t("auto-wasm.clearInput"), <TrashIcon size={18} aria-hidden="true" />, () => setCode(''), !code)}
          status={code ? t("auto-wasm.characters", { value: code.length.toLocaleString(locale) }) : ''}>
          <TextEditor ariaLabel={t("auto-wasm.input")} value={code} onChange={setCode}
            placeholder={t("auto-wasm.inputPlaceholder")} />
        </TextEditorPane>
        <TextEditorPane title={t("auto-wasm.output")} busy={busy}
          actions={<>
            {action(t("auto-wasm.copyResult"), <CopyIcon size={18} aria-hidden="true" />, () => void copy(), !enabled)}
            {action(t("auto-wasm.downloadC"), <DownloadSimpleIcon size={18} aria-hidden="true" />, () => {
              if (enabled) saveBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), downloadName);
            }, !enabled)}
          </>}
          status={busy ? t("auto-wasm.working") : stats}>
          <TextEditor ariaLabel={t("auto-wasm.output")} value={output} readOnly
            placeholder={t("auto-wasm.outputPlaceholder")} />
        </TextEditorPane>
      </TextWorkbench>
      {error && <InlineAlert tone="danger" announce="assertive">{error}</InlineAlert>}
      {warnings.length > 0 && <InlineAlert tone="warning">
        <strong>{t("auto-wasm.warnings")}</strong>
        <ul className={s.list}>
          {warnings.map((warning, index) => {
            const text = warningText(warning, locale);
            return <li key={`${warning.code}-${index}`}>
              {text.text}{text.detail ? <> · <code>{text.detail}</code></> : null}
            </li>;
          })}
        </ul>
      </InlineAlert>}
      {verification && <InlineAlert tone={verification.tone} announce="polite">{verification.text}</InlineAlert>}
      {result && !result.error && !result.changed && <InlineAlert tone="info">{t("auto-wasm.unchanged")}</InlineAlert>}
      <div className={s.trace}>
        <Collapsible label={t("auto-wasm.steps")} open={stepsOpen} onOpenChange={setStepsOpen} disabled={!steps.length}>
          <p className={s.note}>{t("auto-wasm.stepsHint")}</p>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">{t("auto-wasm.line")}</th>
                <th scope="col">{t("auto-wasm.before")}</th>
                <th scope="col">{t("auto-wasm.after")}</th>
                <th scope="col">{t("auto-wasm.reason")}</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((step, index) => <tr key={`${step.line}-${index}`} data-removed={step.removed || undefined}>
                <td>{step.line}</td>
                <td><code>{step.before}</code></td>
                <td>{step.removed ? <em>{t("auto-wasm.removed")}</em> : <code>{step.after}</code>}</td>
                <td>{reasonText(step.reason, locale)}</td>
              </tr>)}
            </tbody>
          </table>
        </Collapsible>
        <Collapsible label={t("auto-wasm.variables")} open={variablesOpen} onOpenChange={setVariablesOpen}
          disabled={!definitions.length}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">{t("auto-wasm.line")}</th>
                <th scope="col">{t("auto-wasm.variable")}</th>
                <th scope="col">{t("auto-wasm.before")}</th>
                <th scope="col">{t("auto-wasm.after")}</th>
                <th scope="col">{t("auto-wasm.reason")}</th>
              </tr>
            </thead>
            <tbody>
              {definitions.map((definition, index) => <tr key={`${definition.name}-${index}`}>
                <td>{definition.line}</td>
                <td><code>{definition.name}</code></td>
                <td>{definition.source
                  ? <code>{definition.source}</code>
                  : <em>{t("auto-wasm.generated")}</em>}</td>
                <td>{definition.removed
                  ? <em>{t("auto-wasm.removed")}</em>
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
