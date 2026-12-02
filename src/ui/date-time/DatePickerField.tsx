import { useRef } from 'react';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { CalendarPanel } from './CalendarPanel';
import { firstDay, inRange, isDay, lastDay } from './calendar';
import { PickerField, type PickerFieldProps } from './PickerField';

export type DatePickerFieldProps = PickerFieldProps & { min?: string; max?: string };

export function DatePickerField({ locale, min = firstDay, max = lastDay, ...props }: DatePickerFieldProps) {
  const firstFocus = useRef<HTMLButtonElement>(null);
  const range = { min, max };
  const t = translator(locale);
  return <PickerField
    placeholder="YYYY-MM-DD" autoComplete="off" spellCheck={false} {...props}
    popupLabel={t('ui-date-time.date.choose')} icon={<CalendarBlankIcon size={18} aria-hidden />}
    initialFocus={firstFocus}
    validate={value => {
      if (!isDay(value)) return t('ui-date-time.date.invalid');
      if (!inRange(value, range)) return t('ui-date-time.date.range', { min, max });
    }}
    panel={(commit, close) => <CalendarPanel locale={locale} value={props.value} range={range}
      focusRef={firstFocus} select={day => { commit(day); close(); }} />}
  />;
}
