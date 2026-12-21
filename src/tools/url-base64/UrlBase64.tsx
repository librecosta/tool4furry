import { SegmentedControl } from '../../ui/SegmentedControl';
import { translator } from '../../i18n/runtime';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowsLeftRightIcon, CheckCircleIcon, CopyIcon, DownloadSimpleIcon, TrashIcon, WarningCircleIcon,
} from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { TextEditor } from '../../ui/text-editor/TextEditor';
import { TextEditorPane } from '../../ui/text-editor/TextEditorPane';
import { TextWorkbench } from '../../ui/text-editor/TextWorkbench';
import { Frame, saveBlob } from '../general/ui';
import type { ToolProps } from '../types';
import {
  codecSample, type Base64Variant, type CodecDirection, type CodecFamily, type CodecRequest,
  type Conversion, type UrlVariant,
} from './core';
import { codecMime, createCodecNamer } from './delivery';
import { codecIssue } from './messages';
import { backgroundThreshold, runCodec } from './processing';
import s from './codec.module.scss';

const initialInput = { text: codecSample({ family: 'url', direction: 'encode', variant: 'component' }), sample: true };
type Mode = 'quick' | 'advanced';
type Processed = { request: CodecRequest; result: Conversion };

function EditorAction({ label, icon, onClick, disabled }: {
  label: string; icon: ReactNode; onClick(): void; disabled: boolean;
}) {
  return (
    <Tooltip content={label}>
      <IconButton label={label} variant="ghost" size="sm" className={s.icon} disabled={disabled} onClick={onClick}>
        {icon}
      </IconButton>
    </Tooltip>
  );
}

export default function UrlBase64({ locale }: ToolProps) {
  const t = translator(locale);
  const [input, setInput] = useState(initialInput);
  const [mode, setMode] = useState<Mode>('quick');
  const [family, setFamily] = useState<CodecFamily>('url');
  const [direction, setDirection] = useState<CodecDirection>('encode');
  const [urlVariant, setUrlVariant] = useState<UrlVariant>('component');
  const [alphabet, setAlphabet] = useState<Base64Variant>('standard');
  const [padding, setPadding] = useState({ standard: true, url: false });
  const [processed, setProcessed] = useState<Processed>();
  const [feedback, setFeedback] = useState<{ request: CodecRequest; message: string }>();
  const [nameFor] = useState(createCodecNamer);
  const copyRequest = useRef(0);
  const title = useId();

  const advanced = mode === 'advanced';
  const activeUrl = family === 'url' ? urlVariant : 'component';
  const activeAlphabet = family === 'base64' ? alphabet : 'standard';
  const activePadding = family !== 'base64' || direction === 'decode' || padding[activeAlphabet];
  const changes = family === 'url'
    ? urlVariant === 'component' ? '' : t(urlVariant === 'form' ? 'url-base64.formValue' : 'url-base64.fullUrl')
    : [
        alphabet === 'url' && 'Base64URL',
        direction === 'encode' && (alphabet === 'url' || !activePadding) &&
          t(activePadding ? 'url-base64.padWith' : 'url-base64.omitPadding'),
      ].filter(Boolean).join(' · ');

  const request = useMemo<CodecRequest>(() => ({
    input: input.text,
    options: family === 'url'
      ? { family, direction, variant: activeUrl }
      : { family, direction, variant: activeAlphabet, padding: activePadding },
  }), [input.text, family, direction, activeUrl, activeAlphabet, activePadding]);
  const result = processed?.request === request ? processed.result : undefined;
  const output = result && 'output' in result ? result.output : '';
  const issue = result && 'issue' in result ? result.issue : undefined;
  const busy = Boolean(input.text && !result);
  const canDeliver = output.length > 0;

  useEffect(() => {
    setProcessed(undefined);
    setFeedback(undefined);
    if (!request.input) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void runCodec(request, controller.signal).then(result => {
        if (!controller.signal.aborted) setProcessed({ request, result });
      }, () => {
        if (!controller.signal.aborted) setProcessed({ request, result: { issue: 'worker' } });
      });
    }, request.input.length >= backgroundThreshold ? 120 : 0);
    return () => {
      copyRequest.current++;
      clearTimeout(timer);
      controller.abort();
    };
  }, [request]);

  const copy = async () => {
    if (!canDeliver) return;
    const id = ++copyRequest.current;
    let message;
    try {
      await navigator.clipboard.writeText(output);
      message = t("url-base64.copied");
    } catch {
      message = t("url-base64.copyFailedSelectAndCopyTheResult");
    }
    if (id === copyRequest.current) setFeedback({ request, message });
  };

  const download = () => {
    if (canDeliver) saveBlob(new Blob([output], { type: codecMime }), nameFor(request.options));
  };

  const swap = () => {
    if (!canDeliver) return;
    setInput({ text: output, sample: false });
    setDirection(direction === 'encode' ? 'decode' : 'encode');
  };

  const loadSample = () => {
    const options = request.options;
    // Decoding accepts either padding style. The sample follows the saved encoder preference.
    const sampleOptions = options.family === 'base64'
      ? { ...options, padding: padding[options.variant] }
      : options;
    setInput({ text: codecSample(sampleOptions), sample: true });
  };

  const inputLabel = t("url-base64.input");
  const resultLabel = t("url-base64.result");
  const clearLabel = t("url-base64.clearInput");
  const swapLabel = t("url-base64.swapReverse");
  const status = issue ? codecIssue(locale, issue)
    : busy ? t("url-base64.processing")
    : canDeliver ? t("url-base64.converted")
    : result ? t("url-base64.noOutput") : '';
  const count = result?.characters;
  const formattedCount = count?.toLocaleString(locale);

  return (
    <Frame locale={locale}>
      <section className={s.codecWorkspace} aria-labelledby={title} data-url-base64>
        <TextWorkbench toolbar={
          <div className={s.codecToolbar}>
            <header className={s.heading}>
              <div>
                <h2 id={title}>{t("url-base64.textCodecWorkspace")}</h2>
                <p className={s.source}>{input.sample ? t("url-base64.sampleText") : t("url-base64.yourText")} · UTF-8</p>
              </div>
              <SegmentedControl<Mode> label={t("url-base64.workspaceMode")} value={mode} onValueChange={setMode}
                items={[{ value: 'quick', label: t("url-base64.quick") }, { value: 'advanced', label: t("url-base64.advanced") }]} className={s.segments} buttonFeedback />
            </header>
            <div className={s.operations}>
              <SegmentedControl<CodecFamily> label={t("url-base64.codecFamily")} value={family} onValueChange={setFamily}
                items={[{ value: 'url', label: 'URL' }, { value: 'base64', label: 'Base64' }]} className={s.segments} buttonFeedback />
              <Button variant="ghost" className={s.sample} onClick={loadSample}>
                {t("url-base64.loadSample")}
              </Button>
              <div className={s.direction}>
                <SegmentedControl<CodecDirection> label={t("url-base64.direction")} value={direction} onValueChange={setDirection}
                  items={[{ value: 'encode', label: t("url-base64.encode") }, { value: 'decode', label: t("url-base64.decode") }]} className={s.segments} buttonFeedback />
              </div>
            </div>
            {(advanced || changes) && (
              <div className={s.options}>
                {!advanced ? <span>{changes}</span> : family === 'url' ? (
                  <SegmentedControl<UrlVariant> label={t("url-base64.urlType")} value={urlVariant} onValueChange={setUrlVariant}
                    items={[
                      { value: 'component', label: t("url-base64.urlComponent") },
                      { value: 'full', label: t("url-base64.fullUrl") },
                      { value: 'form', label: t("url-base64.formValue") },
                    ]}
                    className={s.segments} buttonFeedback />
                ) : (
                  <>
                    <SegmentedControl<Base64Variant> label={t("url-base64.base64Alphabet")} value={alphabet} onValueChange={setAlphabet}
                      items={[{ value: 'standard', label: t("url-base64.standardBase64") }, { value: 'url', label: 'Base64URL' }]} className={s.segments} buttonFeedback />
                    {direction === 'encode' && (
                      <SegmentedControl<'pad' | 'omit'> label={t("url-base64.base64Padding")}
                        value={padding[alphabet] ? 'pad' : 'omit'}
                        onValueChange={value => setPadding(previous => ({ ...previous, [alphabet]: value === 'pad' }))}
                        items={[{ value: 'pad', label: t("url-base64.padWith") }, { value: 'omit', label: t("url-base64.omitPadding") }]} className={s.segments} buttonFeedback />
                    )}
                  </>
                )}
                {changes && <Button variant="ghost" size="sm" onClick={() => {
                  if (family === 'url') setUrlVariant('component');
                  else { setAlphabet('standard'); setPadding({ standard: true, url: false }); }
                }}>{t('general.resetSettings')}</Button>}
              </div>
            )}
          </div>
        }>
          <TextEditorPane title={inputLabel}
            actions={<EditorAction label={clearLabel} icon={<TrashIcon size={18} aria-hidden="true" />}
              onClick={() => setInput({ text: '', sample: false })} disabled={!input.text} />}
            status={count !== undefined && <span className={s.count}>
              {t(count === 1 ? "url-base64.formattedCharacter" : "url-base64.formattedCharacters", { formattedCount })}
            </span>}
          >
            <TextEditor ariaLabel={inputLabel} value={input.text} className={s.editor}
              onChange={text => setInput({ text, sample: false })} lineNumbers={false} lineWrapping={false}
              preserveCarriageReturns placeholder={t("url-base64.typeOrPasteTextHere")} />
          </TextEditorPane>
          <TextEditorPane title={resultLabel} busy={busy}
            actions={
              <>
                <EditorAction label={t("url-base64.copyResult")} icon={<CopyIcon size={18} aria-hidden="true" />}
                  onClick={() => void copy()} disabled={!canDeliver} />
                <EditorAction label={t("url-base64.downloadTxt")} icon={<DownloadSimpleIcon size={18} aria-hidden="true" />}
                  onClick={download} disabled={!canDeliver} />
              </>
            }
            status={
              <div className={s.codecResultStatus}>
                <div className={s.resultMessage}>
                  <span className={s.status} data-state={issue ? 'error' : canDeliver ? 'success' : undefined} role="status">
                    {issue ? <WarningCircleIcon size={16} aria-hidden="true" />
                      : canDeliver && <CheckCircleIcon size={16} aria-hidden="true" />}
                    {status}
                  </span>
                  {feedback?.request === request && <span role="status">{feedback.message}</span>}
                </div>
                <Button variant="ghost" size="sm" className={s.swap} disabled={!canDeliver} onClick={swap}>
                  <ArrowsLeftRightIcon size={17} aria-hidden="true" />
                  {swapLabel}
                </Button>
              </div>
            }
          >
            <TextEditor ariaLabel={resultLabel} value={output} className={s.editor} readOnly lineNumbers={false} lineWrapping={false}
              preserveCarriageReturns placeholder={t("url-base64.convertedTextAppearsHere")} />
          </TextEditorPane>
        </TextWorkbench>
      </section>
    </Frame>
  );
}
