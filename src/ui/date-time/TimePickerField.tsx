import { useRef } from 'react';
import { ClockIcon } from '@phosphor-icons/react';
import { PickerField, type PickerFieldProps } from './PickerField';
import { TimePanel } from './TimePanel';

type TimePickerFieldProps = PickerFieldProps & { precision?: 'second' | 'millisecond' };

export function TimePickerField({ locale, precision = 'millisecond', ...props }: TimePickerFieldProps) {
  const firstFocus = useRef<HTMLInputElement>(null);
  const zh = locale === 'zh';
  const wholeSeconds = precision === 'second';
  const format = wholeSeconds ? 'HH:mm[:ss]' : 'HH:mm:ss.SSS';
  const clock = wholeSeconds ? /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/
    : /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{3}$/;
  return <PickerField
    placeholder={wholeSeconds ? 'HH:mm' : format} autoComplete="off" spellCheck={false} {...props}
    popupLabel={zh ? '选择时间' : 'Choose time'} icon={<ClockIcon size={18} aria-hidden />}
    initialFocus={firstFocus} deferTouchFocus
    validate={value => clock.test(value) ? undefined
      : zh ? `请输入有效的 24 小时时间（${format}）。` : `Enter a valid 24-hour time (${format}).`}
    panel={(commit, close) => <TimePanel locale={locale} value={props.value} focusRef={firstFocus} precision={precision}
      commit={commit} close={close} />}
  />;
}
