import { translate } from '../../i18n/runtime';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CopyIcon, DownloadSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import type { ToolProps } from '../types';
import { CheckboxField } from '../../ui/CheckboxField';
import { Button, IconButton } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Tooltip } from '../../ui/Tooltip';
import { TextEditor } from '../../ui/text-editor/TextEditor';
import { TextEditorPane } from '../../ui/text-editor/TextEditorPane';
import { TextWorkbench } from '../../ui/text-editor/TextWorkbench';
import { ErrorText, Frame, errorText, saveBlob } from '../general/ui';
import {
  cleanText,
  textStats,
  defaults,
  cleanedDownloadName,
  type CleanOptions,
} from './core';
import s from './cleaner.module.scss';

type Result = {
  input: string;
  options: Readonly<CleanOptions>;
  output: string;
  before: ReturnType<typeof textStats>;
  after: ReturnType<typeof textStats>;
  error?: string;
};
export default function TextCleaner({ locale }: ToolProps) {
  const [input, setInput] = useState(''),
    [advanced, setAdvanced] = useState(false);
  const [options, setOptions] = useState<CleanOptions>(defaults);
  const changes = [
    options.trimStart && translate(locale, 'text-cleaner.trimLeadingWhitespace'),
    !options.trimEnd && translate(locale, 'text-cleaner.keepTrailing'),
    options.blankLines !== defaults.blankLines && translate(locale, 'text-cleaner.blankLines') + ' – ' +
      translate(locale, options.blankLines === 'keep' ? 'text-cleaner.keep' : 'text-cleaner.remove'),
    options.lineEnding === 'crlf' && 'CRLF',
  ].filter(Boolean).join(' · ');
  const [result, setResult] = useState<Result>(() => ({
    input: '',
    options: defaults,
    output: '',
    before: textStats(''),
    after: textStats(''),
  }));
  const [message, setMessage] = useState('');
  const feedback = useRef(0);
  const current = result.input === input && result.options === options;
  const enabled = current && !!result.output && !result.error;
  useEffect(() => {
    feedback.current++;
    setMessage('');
    const timer = setTimeout(
      () => {
        try {
          const output = cleanText(input, options);
          setResult({
            input,
            options,
            output,
            before: textStats(input),
            after: textStats(output),
          });
        } catch (error) {
          setResult({
            input,
            options,
            output: '',
            before: textStats(''),
            after: textStats(''),
            error: errorText(error, locale),
          });
        }
      },
      input.length > 100_000 ? 120 : 0,
    );
    return () => {
      clearTimeout(timer);
      feedback.current++;
    };
  }, [input, options, locale]);
  const update = <K extends keyof CleanOptions>(
    key: K,
    value: CleanOptions[K],
  ) => setOptions((previous) => ({ ...previous, [key]: value }));
  const stats = (value: ReturnType<typeof textStats>) =>
    value.characters
      ? translate(locale, "text-cleaner.charactersLines", { value: (value.characters.toLocaleString(locale)), value2: (value.lines.toLocaleString(locale)) })
      : '';
  const copy = async () => {
    if (!enabled) return;
    const token = ++feedback.current;
    try {
      await navigator.clipboard.writeText(result.output);
      if (token === feedback.current)
        setMessage(translate(locale, "text-cleaner.copied"));
    } catch {
      if (token === feedback.current)
        setMessage(
          translate(locale, "text-cleaner.copyFailedSelectAndCopyTheResult"),
        );
    }
  };
  const action = (
    label: string,
    icon: ReactNode,
    onClick: () => void,
    disabled: boolean,
  ) => (
    <Tooltip content={label}>
      <IconButton
        label={label}
        variant="ghost"
        size="sm"
        className={s.icon}
        disabled={disabled}
        onClick={onClick}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
  return (
    <Frame locale={locale}>
      <div data-text-cleaner>
        <TextWorkbench
          toolbar={
            <div className={s.toolbar}>
              <SegmentedControl
                label={translate(locale, "text-cleaner.cleaningMode")}
                value={advanced}
                items={[
                  { value: false, label: translate(locale, "text-cleaner.quick") },
                  { value: true, label: translate(locale, "text-cleaner.advanced") },
                ]}
                onValueChange={setAdvanced}
                buttonFeedback
              />
              {!advanced && changes && <span>{changes}</span>}
              {changes && (
                <Button variant="ghost" size="sm" onClick={() => setOptions(defaults)}>
                  {translate(locale, 'general.resetSettings')}
                </Button>
              )}
              {advanced && (
                <div className={s.rules}>
                  <fieldset className={s.group}>
                    <legend>{translate(locale, "text-cleaner.whitespace")}</legend>
                    <CheckboxField
                      label={translate(locale, "text-cleaner.trimTrailingWhitespace")}
                      checked={options.trimEnd}
                      onCheckedChange={(value) => update('trimEnd', value)}
                    />
                    <CheckboxField
                      label={translate(locale, "text-cleaner.trimLeadingWhitespace")}
                      checked={options.trimStart}
                      onCheckedChange={(value) => update('trimStart', value)}
                    />
                  </fieldset>
                  <fieldset className={s.group}>
                    <legend>{translate(locale, "text-cleaner.blankLines")}</legend>
                    {(['keep', 'collapse', 'remove'] as const).map(
                      (value, index) => (
                        <label key={value} className={s.radio}>
                          <input
                            type="radio"
                            name="cleaner-blank-lines"
                            value={value}
                            checked={options.blankLines === value}
                            onChange={() => update('blankLines', value)}
                          />
                          <span>
                            {translate(locale, (["text-cleaner.keep", "text-cleaner.collapseConsecutive", "text-cleaner.remove"] as const)[index])}
                          </span>
                        </label>
                      ),
                    )}
                  </fieldset>
                  <fieldset className={s.group}>
                    <legend>{translate(locale, "text-cleaner.lineEndings")}</legend>
                    {(['lf', 'crlf'] as const).map((value) => (
                      <label key={value} className={s.radio}>
                        <input
                          type="radio"
                          name="cleaner-line-ending"
                          value={value}
                          checked={options.lineEnding === value}
                          onChange={() => update('lineEnding', value)}
                        />
                        <span>{value.toUpperCase()}</span>
                      </label>
                    ))}
                  </fieldset>
                </div>
              )}
            </div>
          }
        >
          <TextEditorPane
            title={translate(locale, "text-cleaner.originalText")}
            actions={action(
              translate(locale, "text-cleaner.clearText"),
              <TrashIcon size={18} aria-hidden="true" />,
              () => setInput(''),
              !input,
            )}
            status={input && current ? stats(result.before) : ''}
          >
            <TextEditor
              ariaLabel={translate(locale, "text-cleaner.originalText")}
              value={input}
              onChange={setInput}
              placeholder={translate(locale, "text-cleaner.typeOrPasteTextHere")}
            />
          </TextEditorPane>
          <TextEditorPane
            title={translate(locale, "text-cleaner.cleanedText")}
            busy={!current}
            actions={
              <>
                {action(
                  translate(locale, "text-cleaner.copyResult"),
                  <CopyIcon size={18} aria-hidden="true" />,
                  () => void copy(),
                  !enabled,
                )}
                {action(
                  translate(locale, "text-cleaner.downloadTxt"),
                  <DownloadSimpleIcon size={18} aria-hidden="true" />,
                  () => {
                    if (enabled)
                      saveBlob(
                        new Blob([result.output], {
                          type: 'text/plain;charset=utf-8',
                        }),
                        cleanedDownloadName(),
                      );
                  },
                  !enabled,
                )}
              </>
            }
            status={
              !current && input
                ? translate(locale, "text-cleaner.updating")
                : input
                  ? stats(result.after)
                  : ''
            }
          >
            <TextEditor
              ariaLabel={translate(locale, "text-cleaner.cleanedText")}
              value={input ? result.output : ''}
              readOnly
              placeholder={translate(locale, "text-cleaner.cleanedTextAppearsHere")}
            />
          </TextEditorPane>
        </TextWorkbench>
        <ErrorText error={current ? result.error : undefined} />
        {!!message && (
          <p role="status" className={s.feedback}>
            {message}
          </p>
        )}
      </div>
    </Frame>
  );
}
