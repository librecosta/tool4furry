import { useId, useRef, useState, type RefObject } from 'react';
import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import { IconButton } from '../Button';
import s from './date-time.module.scss';

const segments = [
  {
    name: 'ui-date-time.time.hours', increase: 'ui-date-time.time.increaseHours',
    decrease: 'ui-date-time.time.decreaseHours', max: 23, width: 2,
  },
  {
    name: 'ui-date-time.time.minutes', increase: 'ui-date-time.time.increaseMinutes',
    decrease: 'ui-date-time.time.decreaseMinutes', max: 59, width: 2,
  },
  {
    name: 'ui-date-time.time.seconds', increase: 'ui-date-time.time.increaseSeconds',
    decrease: 'ui-date-time.time.decreaseSeconds', max: 59, width: 2,
  },
  {
    name: 'ui-date-time.time.milliseconds', increase: 'ui-date-time.time.increaseMilliseconds',
    decrease: 'ui-date-time.time.decreaseMilliseconds', max: 999, width: 3,
  },
] as const;

function splitTime(value: string, wholeSeconds: boolean) {
  const parts = value.split(/[:.]/);
  if (wholeSeconds) {
    if (parts.length === 2) return [...parts, '00'];
    return parts.length === 3 ? parts : ['00', '00', '00'];
  }
  return parts.length === 4 ? parts : ['00', '00', '00', '000'];
}

function legal(part: string, index: number) {
  const { max, width } = segments[index];
  return /^\d+$/.test(part) && part.length <= width && Number(part) <= max;
}

const pad = (part: string, index: number) => part.padStart(segments[index].width, '0');
const join = (parts: string[]) => parts.length === 3 ? parts.join(':') : parts.slice(0, 3).join(':') + '.' + parts[3];

export function TimePanel({ value, locale, focusRef, commit, close, precision = 'millisecond' }: {
  value: string;
  locale: Locale;
  focusRef: RefObject<HTMLInputElement | null>;
  precision?: 'second' | 'millisecond';
  commit(value: string): void;
  close(): void;
}) {
  const wholeSeconds = precision === 'second';
  const activeSegments = wholeSeconds ? segments.slice(0, 3) : segments;
  const [edit, setEdit] = useState(() => ({ basis: value, parts: splitTime(value, wholeSeconds) }));
  const [attempted, setAttempted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const errorId = useId();
  const t = translator(locale);
  if (edit.basis !== value) setEdit({ basis: value, parts: splitTime(value, wholeSeconds) });

  function setParts(parts: string[]) {
    if (parts.every((part, index) => part.length === segments[index].width && legal(part, index))) {
      const next = join(parts);
      setEdit({ basis: next, parts });
      if (next !== value) commit(next);
      return;
    }
    setEdit({ basis: value, parts });
  }

  function update(index: number, text: string) {
    setParts(edit.parts.map((part, position) => position === index ? text : part));
  }

  function step(index: number, direction: number) {
    const part = edit.parts[index];
    const current = legal(part, index) ? Number(part) : Number(splitTime(value, wholeSeconds)[index]);
    const next = Math.max(0, Math.min(current + direction, segments[index].max));
    update(index, pad(String(next), index));
  }

  function apply() {
    if (!edit.parts.every(legal)) {
      setAttempted(true);
      return;
    }
    // Enter is an explicit commit, including an unedited zero baseline.
    commit(join(edit.parts.map(pad)));
    close();
  }

  const invalidParts = edit.parts.map((part, index) => (part !== '' || attempted) && !legal(part, index));

  return (
    <div ref={panelRef} className={s.timePanel} data-date-time-picker="clock">
      <h4 className={s.timeTitle}>{t('ui-date-time.time.precise')}</h4>
      <div className={s.timeParts} data-whole-seconds={wholeSeconds || undefined}>
        {activeSegments.map(({ name, increase, decrease, max, width }, index) => {
          const label = t(name);
          const part = edit.parts[index];
          const valid = legal(part, index);
          const invalid = invalidParts[index];
          const range = '0'.repeat(width) + '–' + max;
          return (
            <div className={s.timePart} key={name}>
              <div className={s.timeAdjust}>
                <IconButton label={t(increase)}
                  variant="ghost" size="sm" className={s.adjust} tabIndex={-1}
                  disabled={valid && Number(part) === max} onClick={() => step(index, 1)}>
                  <CaretUpIcon size={14} aria-hidden />
                </IconButton>
                <input ref={index === 0 ? focusRef : undefined} type="text" inputMode="numeric"
                  role="spinbutton" aria-label={label} aria-valuemin={0} aria-valuemax={max}
                  aria-valuenow={valid ? Number(part) : undefined}
                  aria-invalid={invalid || undefined} aria-describedby={invalid ? errorId + '-' + index : undefined}
                  className={s.partInput} value={part}
                  onChange={event => update(index, event.target.value)}
                  onBlur={event => {
                    if (valid && part.length < width && panelRef.current?.contains(event.relatedTarget))
                      update(index, pad(part, index));
                  }}
                  onKeyDown={event => {
                    if (event.nativeEvent.isComposing) return;
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      apply();
                    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                      event.preventDefault();
                      step(index, event.key === 'ArrowUp' ? 1 : -1);
                    }
                  }} />
                <IconButton label={t(decrease)}
                  variant="ghost" size="sm" tabIndex={-1} className={s.adjust}
                  disabled={valid && Number(part) === 0} onClick={() => step(index, -1)}>
                  <CaretDownIcon size={14} aria-hidden />
                </IconButton>
              </div>
              <span className={s.partLabel}>{label}</span>
              <span className={s.partRange}>{range}</span>
            </div>
          );
        })}
      </div>
      {activeSegments.map(({ name, max }, index) =>
        invalidParts[index] && (
          <p key={name} id={errorId + '-' + index} role="alert" className={s.error}>
            {t('ui-date-time.time.invalidSegment', { name: t(name), max })}
          </p>
        ))}
    </div>
  );
}
