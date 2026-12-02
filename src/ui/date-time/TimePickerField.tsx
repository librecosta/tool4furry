import { useRef } from 'react';
import { ClockIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { PickerField, type PickerFieldProps } from './PickerField';
import { TimePanel } from './TimePanel';

type TimePickerFieldProps = PickerFieldProps & { precision?: 'second' | 'millisecond' };

export function TimePickerField({ locale, precision = 'millisecond', ...props }: TimePickerFieldProps) {
  const firstFocus = useRef<HTMLInputElement>(null);
  const t = translator(locale);
  const wholeSeconds = precision === 'second';
  const format = wholeSeconds ? 'HH:mm[:ss]' : 'HH:mm:ss.SSS';
  const clock = wholeSeconds ? /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/
    : /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{3}$/;
  return <PickerField
    placeholder={wholeSeconds ? 'HH:mm' : format} autoComplete="off" spellCheck={false} {...props}
    popupLabel={t('ui-date-time.time.choose')} icon={<ClockIcon size={18} aria-hidden />}
    initialFocus={firstFocus} deferTouchFocus
    validate={value => clock.test(value) ? undefined
      : t('ui-date-time.time.invalid', { format })}
    panel={(commit, close) => <TimePanel locale={locale} value={props.value} focusRef={firstFocus} precision={precision}
      commit={commit} close={close} />}
  />;
}
