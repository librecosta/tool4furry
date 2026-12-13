import { useState } from 'react';
import type { Translate } from '../../i18n/runtime';
import type { TimeRange } from './animation-spec';
import { seconds } from './animation-time';
import s from './TelegramStickerMaker.module.scss';

function TimeInput({ value, label, submit, clearError }: {
  value: number; label: string; submit: (value: number) => void; clearError: () => void;
}) {
  const display = seconds(value);
  const [draft, setDraft] = useState<string>();
  const text = draft ?? display;
  return <input className={s.inlineTime} aria-label={label} value={text} inputMode="decimal"
    style={{ inlineSize: `${Math.max(2, text.length) + 1}ch` }}
    onFocus={event => { event.currentTarget.select(); clearError(); }}
    onChange={event => { setDraft(event.currentTarget.value); clearError(); }}
    onBlur={() => {
      setDraft(undefined);
      if (draft === undefined || draft === display) return;
      const next = draft.trim().replace(',', '.');
      submit(/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(next) ? Number(next) : NaN);
    }}
    onKeyDown={event => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        event.currentTarget.blur();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setDraft(undefined);
      }
    }} />;
}

export function ClipRangeFields({ range, duration, changeRange, t }: {
  range: TimeRange; duration: number; changeRange: (range: TimeRange) => void; t: Translate;
}) {
  const [invalid, setInvalid] = useState(false);
  const submit = (edge: keyof TimeRange, value: number) => {
    const next = { ...range, [edge]: value };
    if (!Number.isFinite(value) || next.start < 0 || next.end > duration || next.end <= next.start) {
      setInvalid(true);
      return;
    }
    changeRange(next);
  };
  return <div>
    <div className={s.clipRange}>
      <span>{t('telegram-sticker-maker.selectedRange')}</span>
      <div className={s.clipRangeInputs} role="group" aria-label={t('telegram-sticker-maker.selectedRange')} dir="ltr">
        <TimeInput label={t('telegram-sticker-maker.rangeStart')} value={range.start}
          submit={value => submit('start', value)} clearError={() => setInvalid(false)} />
        <span aria-hidden>–</span>
        <TimeInput label={t('telegram-sticker-maker.rangeEnd')} value={range.end}
          submit={value => submit('end', value)} clearError={() => setInvalid(false)} />
        <span aria-hidden>s</span>
      </div>
    </div>
    {invalid && <p className={s.warningStatus} role="status">
      {t('telegram-sticker-maker.invalidRange', { end: seconds(duration) })}
    </p>}
  </div>;
}
