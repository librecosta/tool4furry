import { translator } from '../../i18n/runtime';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ClipboardTextIcon, CodeIcon, CopyIcon, DownloadSimpleIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { FileDropzone } from '../../ui/FileDropzone';
import { TextField } from '../../ui/TextField';
import form from '../../workbench/form-tool-layout.module.scss';
import type { ToolProps } from '../types';
import { ErrorText, Frame, errorText, saveBlob } from '../general/ui';
import { fail } from '../general/bounds';
import {
  checkTextSize, editCue, formatTime, inspectCues, offsetMilliseconds, parseSubtitles, readSubtitleFile,
  serializeSubtitles, validateExport, validateShift, type ShiftDirection, type SubtitleDocument, type SubtitleFormat,
} from './core';
import { createSubtitleNamer, subtitleMime, subtitleStem } from './delivery';
import CueList, { cueCount, cueTime } from './CueList';
import SubtitleEditor, { type SubtitleDraft } from './SubtitleEditor';
import s from './subtitle.module.scss';

type Origin = { kind: 'sample' | 'paste' } | { kind: 'file'; name: string };
type Mode = 'quick' | 'advanced';
type Workspace = { document: SubtitleDocument; origin: Origin; raw?: string; revision: number };

const formatName = { srt: 'SRT', vtt: 'WebVTT' };
const sampleTimes = [[1000, 3000], [3500, 5500], [6000, 8000]];
function sampleSource() {
  const lines = ['Welcome to Tool4Furry.', 'Preview each subtitle cue here.', 'Choose a format and download your subtitles.'];
  return sampleTimes.map(([start, end], i) =>
    [String(i + 1), formatTime(start, false) + ' --> ' + formatTime(end, false), lines[i]].join('\n'),
  ).join('\n\n') + '\n';
}

function Segments<T extends string>({ label, value, options, onChange, stretch = false }: {
  label: string;
  value: T;
  options: ReadonlyArray<readonly [T, string]>;
  onChange: (value: T) => void;
  stretch?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={[form.segmented, stretch && s.stretch].filter(Boolean).join(' ')}>
      {options.map(([key, text]) => (
        <Button key={key} variant="ghost" aria-pressed={key === value}
          className={[form.segment, key === value && form.segmentSelected].filter(Boolean).join(' ')} onClick={() => onChange(key)}>
          {text}
        </Button>
      ))}
    </div>
  );
}

export default function SubtitleTools({ locale }: ToolProps) {
  const t = translator(locale);
  const [ready, setReady] = useState(false);
  const [work, setWork] = useState<Workspace>(() => {
    const raw = sampleSource();
    return { document: parseSubtitles(raw), origin: { kind: 'sample' }, raw, revision: 0 };
  });
  const [mode, setMode] = useState<Mode>('quick');
  const [format, setFormat] = useState<SubtitleFormat>('vtt');
  const [direction, setDirection] = useState<ShiftDirection>('later');
  const [seconds, setSeconds] = useState('0');
  const [draft, setDraft] = useState<SubtitleDraft>();
  const [editorOpen, setEditorOpen] = useState(false);
  const [reading, setReading] = useState(false);
  const [intakeError, setIntakeError] = useState<string>();
  const [deliveryError, setDeliveryError] = useState<string>();
  const [copied, setCopied] = useState(false);
  const request = useRef(0), feedback = useRef(0);
  const [nameFor] = useState(createSubtitleNamer);
  const workspaceTitle = useId(), outputTitle = useId();

  const { document, origin } = work;
  const facts = useMemo(() => inspectCues(document), [document]);
  const { offset, outputError } = useMemo(() => {
    let offset = 0;
    try {
      const candidate = offsetMilliseconds(seconds, direction);
      validateShift(document, facts, candidate);
      offset = candidate;
      validateExport(document, facts, format, offset);
      return { offset };
    } catch (error) {
      return { offset, outputError: errorText(error, locale) };
    }
  }, [document, facts, seconds, direction, format, locale]);
  const blocked = reading || !!intakeError || !!draft || !!outputError;
  const filename = origin.kind === 'file' ? origin.name : undefined;
  const losses = {
    settings: t("subtitle-tools.positioningSettings"), ids: t("subtitle-tools.cueIdentifiers"),
    header: t("subtitle-tools.headerText"), timedText: t("subtitle-tools.inlineTimestampPlayback"),
  };
  const incompatible = format === 'srt' ? [...facts.losses].map(key => losses[key]) : [];
  const title = origin.kind === 'sample' ? t("subtitle-tools.sampleSubtitles") : filename ?? t("subtitle-tools.pastedSubtitles");
  const range = cueTime(document.cues[facts.first].start + offset) + ' – ' + cueTime(document.cues[facts.last].end + offset);
  const large = document.cues.length > 5000 || (work.raw?.length ?? facts.textUnits) > 1_000_000;

  useEffect(() => {
    setReady(true);
    return () => { request.current++; feedback.current++; };
  }, []);
  useEffect(() => {
    feedback.current++;
    setCopied(false);
    setDeliveryError(undefined);
  }, [document, origin, format, seconds, direction, blocked]);

  const replace = (next: SubtitleDocument, nextOrigin: Origin, raw: string, resetOffset: boolean) => {
    setWork(previous => ({ document: next, origin: nextOrigin, raw, revision: previous.revision + 1 }));
    if (resetOffset) {
      setSeconds('0');
      setDirection('later');
    }
    setIntakeError(undefined);
  };
  const loadSample = () => {
    request.current++;
    setReading(false);
    const raw = sampleSource();
    replace(parseSubtitles(raw), { kind: 'sample' }, raw, true);
  };
  const loadFile = async (files: File[]) => {
    const ticket = ++request.current;
    setReading(true);
    setIntakeError(undefined);
    try {
      if (files.length !== 1) fail("subtitle-tools.importOneSubtitleFileAtATime");
      const file = files[0];
      const raw = await readSubtitleFile(file);
      if (ticket !== request.current) return;
      replace(parseSubtitles(raw), { kind: 'file', name: file.name }, raw, true);
    } catch (error) {
      if (ticket === request.current) setIntakeError(errorText(error, locale));
    } finally {
      if (ticket === request.current) setReading(false);
    }
  };
  const openEditor = (next: SubtitleDraft) => {
    setDraft(next);
    setEditorOpen(true);
  };
  const cancelEditor = () => {
    setEditorOpen(false);
    setDraft(undefined);
  };
  const hideEditor = () => {
    setEditorOpen(false);
    if (!draft?.dirty && !draft?.error) setDraft(undefined);
  };
  const openSource = () => {
    try {
      const value = work.raw ?? serializeSubtitles(document, document.format, 0, facts, true);
      openEditor({ kind: 'source', value, dirty: false });
    } catch (error) {
      setDeliveryError(errorText(error, locale));
    }
  };
  const openCue = (index: number) => {
    const cue = document.cues[index];
    openEditor({ kind: 'cue', index, start: formatTime(cue.start), end: formatTime(cue.end), text: cue.text, dirty: false });
  };
  const applyDraft = () => {
    if (!draft) return;
    try {
      if (draft.kind === 'cue') {
        const original = document.cues[draft.index];
        const updated = editCue(original, draft.index + 1, draft.start, draft.end, draft.text, document.format);
        checkTextSize(facts.textUnits - original.text.length + updated.text.length);
        const preceding = document.cues[draft.index - 1], following = document.cues[draft.index + 1];
        if (document.format === 'vtt' && ((preceding && updated.start < preceding.start) || (following && updated.start > following.start)))
          fail("subtitle-tools.cueWebvttStartTimesMustFollowThe", { value: ((draft.index + 1)) });
        const cues = document.cues.slice();
        cues[draft.index] = updated;
        setWork({ ...work, document: { ...document, cues }, raw: undefined });
      } else {
        const parsed = parseSubtitles(draft.value);
        const pasting = draft.kind === 'paste';
        replace(parsed, pasting ? { kind: 'paste' } : origin, draft.value, pasting);
      }
      cancelEditor();
    } catch (error) {
      setDraft({ ...draft, error: errorText(error, locale) });
    }
  };

  const deliver = async (action: 'copy' | 'download') => {
    if (blocked) return;
    const ticket = ++feedback.current;
    setCopied(false);
    setDeliveryError(undefined);
    try {
      const text = serializeSubtitles(document, format, offset, facts);
      if (action === 'download') {
        saveBlob(new Blob([text], { type: subtitleMime[format] }), nameFor(filename, format));
      } else {
        try { await navigator.clipboard.writeText(text); }
        catch { fail("subtitle-tools.copyFailedYouCanDownloadTheSubtitle"); }
        if (ticket === feedback.current) setCopied(true);
      }
    } catch (error) {
      if (ticket === feedback.current) setDeliveryError(errorText(error, locale));
    }
  };

  return (
    <Frame locale={locale}>
      <section className={s.workspace} data-subtitle-tools aria-labelledby={workspaceTitle} aria-busy={!ready} inert={!ready}>
        <header className={s.workspaceHeader}>
          <div className={s.identity}>
            <h2 id={workspaceTitle}>{t("subtitle-tools.subtitleWorkspace")}</h2>
            <p className={s.meta}>
              <strong data-subtitle-origin>{title}</strong>
              <span>{formatName[document.format]}</span>
              <span>{cueCount(document.cues.length, locale)}</span>
              <span className={s.timing}>{range}</span>
            </p>
          </div>
          <Segments<Mode> label={t("subtitle-tools.workspaceMode")} value={mode} onChange={setMode}
            options={ [['quick', t("subtitle-tools.quick")], ['advanced', t("subtitle-tools.advanced")]] } />
        </header>
        <div className={s.intake}>
          <FileDropzone appearance="compact" accent="lavender" accept=".srt,.vtt"
            label={t("subtitle-tools.importSrtVtt")} disabled={!!draft} onFilesReceived={files => void loadFile(files)}
            issueMessages={{ type: t("subtitle-tools.unsupportedFormat"), size: t("subtitle-tools.fileIsTooLarge"), count: t("subtitle-tools.tooManyFiles") }} />
          <div className={s.intakeActions}>
            <Button variant="ghost" disabled={reading || !!draft} onClick={() => openEditor({ kind: 'paste', value: '', dirty: false })}>
              <ClipboardTextIcon size={17} aria-hidden />{t("subtitle-tools.pasteText")}
            </Button>
            <Button variant="ghost" disabled={!!draft} onClick={loadSample}>{t("subtitle-tools.loadSample")}</Button>
          </div>
        </div>
        {reading && <p role="status" className={s.muted}>{t("subtitle-tools.readingSubtitleFile")}</p>}
        {intakeError && (
          <div className={s.feedback}>
            <ErrorText error={intakeError} />
            <Button variant="ghost" size="sm" onClick={() => setIntakeError(undefined)}>
              {t("subtitle-tools.keepCurrentSubtitles")}
            </Button>
          </div>
        )}
        {draft && !editorOpen && (
          <div className={s.feedback}>
            <p role="status" className={s.muted}>{t("subtitle-tools.youHaveAnUnappliedDraft")}</p>
            <Button variant="ghost" size="sm" onClick={() => setEditorOpen(true)}>{t("subtitle-tools.resumeEditing")}</Button>
            <Button variant="ghost" size="sm" onClick={cancelEditor}>{t("subtitle-tools.discardDraft")}</Button>
          </div>
        )}
        <div className={[form.container, form.expanded, form.columns, form.fileForm, s.columns].join(' ')} data-form-file>
          <div className={form.fileWorkspace} data-form-workspace>
            <CueList key={work.revision} cues={document.cues} offset={offset} locale={locale} editable={mode === 'advanced'}
              disabled={reading || !!intakeError || !!draft} edit={openCue} />
          </div>
          <aside className={form.settingsPanel} aria-labelledby={outputTitle} data-form-settings>
            <h3 className={form.settingsTitle} id={outputTitle}>{t("subtitle-tools.outputSettings")}</h3>
            <div className={s.setting}>
              <span className={s.label}>{t("subtitle-tools.outputFormat")}</span>
              <Segments<SubtitleFormat> label={t("subtitle-tools.outputFormat")} value={format}
                onChange={setFormat} options={ [['srt', 'SRT'], ['vtt', 'WebVTT']] } stretch />
            </div>
            {mode === 'advanced'
              ? <div className={s.timingSettings}>
                <h4>{t("subtitle-tools.overallTimeShift")}</h4>
                <Segments<ShiftDirection> label={t("subtitle-tools.shiftDirection")} value={direction} onChange={setDirection}
                  options={ [['earlier', t("subtitle-tools.earlier")], ['later', t("subtitle-tools.later")]] } stretch />
                <TextField label={t("subtitle-tools.amountSeconds")} value={seconds} onChange={setSeconds} inputMode="decimal" placeholder="0.000" />
              </div>
              : offset !== 0 && <p className={s.muted}>{t("subtitle-tools.timeShiftApplied")} {offset > 0 ? '+' : '−'}{Math.abs(offset) / 1000} s</p>}
            <p className={s.outputTarget}>{subtitleStem(filename)}.{format}</p>
            {incompatible.length > 0 && <p role="status" className={s.warning}>
              {t("subtitle-tools.srtCannotPreserveTheseWebvttDetails")}
              {incompatible.join(t("subtitle-tools.label"))}{t("subtitle-tools.label2")}
            </p>}
            {large && <p className={s.muted}>{t("subtitle-tools.thisIsALargeSubtitleSetPages")}</p>}
            <ErrorText error={outputError ?? deliveryError} />
            <div className={s.delivery}>
              <Button variant="primary" disabled={blocked} onClick={() => void deliver('download')}>
                <DownloadSimpleIcon size={18} aria-hidden />{t("subtitle-tools.download") + formatName[format]}
              </Button>
              <Tooltip content={t("subtitle-tools.copySubtitles")}>
                <IconButton variant="ghost" label={t("subtitle-tools.copySubtitles")} disabled={blocked} onClick={() => void deliver('copy')}>
                  <CopyIcon size={18} aria-hidden />
                </IconButton>
              </Tooltip>
            </div>
            {copied && <span role="status" className={s.muted}>{t("subtitle-tools.subtitlesCopied")}</span>}
            {mode === 'advanced' && (
              <Button variant="ghost" className={s.sourceAction} disabled={reading || !!intakeError || !!draft} onClick={openSource}>
                <CodeIcon size={17} aria-hidden />{t("subtitle-tools.viewEditSource")}
              </Button>
            )}
          </aside>
        </div>
      </section>
      {draft && <SubtitleEditor draft={draft} open={editorOpen} locale={locale} change={setDraft}
        hide={hideEditor} cancel={cancelEditor} apply={applyDraft} />}
    </Frame>
  );
}
