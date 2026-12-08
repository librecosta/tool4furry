import styles from './SliderField.module.scss';
import fieldStyles from './Field.module.scss';
import { Slider } from '@base-ui/react/slider';
import { Field } from '@base-ui/react/field';
import type { ReactNode } from 'react';
import controls from './controls.module.scss';
import { FieldFeedback, useField, type FieldProps } from './Field';

export interface SliderFieldProps extends Omit<FieldProps, 'required'> {
  value: number;
  onValueChange: (value: number) => void;
  onValueCommitted?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  density?: 'regular' | 'compact';
  name?: string;
  valueControl?: ReactNode;
  /** Draw a signed value from the zero point of the track. */
  zeroOrigin?: boolean;
  /** Opt-in supporting accent; the default Slider and feedback colors are unchanged. */
  accent?: 'lavender';
}
export function SliderField({
  value,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  density = 'regular',
  name,
  valueControl,
  zeroOrigin = false,
  accent,
  ...field
}: SliderFieldProps) {
  const ids = useField(field);
  const formatValue = (number: number) => `${zeroOrigin && number > 0 ? '+' : ''}${number}${unit}`;
  const percent = (number: number) => (number - min) * 100 / (max - min);
  return (
    <Field.Root
      invalid={!!field.error}
      disabled={field.disabled}
      className={[controls.field, field.disabled && fieldStyles.disabled].filter(Boolean).join(' ')}
    >
      <Slider.Root
        id={ids.id}
        value={value}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
        min={min}
        max={max}
        step={step}
        name={name}
        disabled={field.disabled}
      >
        <div className={styles.label}>
          <Slider.Label>{field.label}</Slider.Label>
          {valueControl ?? (
            <span aria-hidden="true">
              {formatValue(value)}
            </span>
          )}
        </div>
        <Slider.Control className={styles.control} data-density={density === 'compact' ? density : undefined}>
          <Slider.Track className={[
            styles.track,
            accent === 'lavender' && !field.disabled && styles.lavenderTrack,
          ].filter(Boolean).join(' ')}>
            {zeroOrigin && <span className={styles.zeroMark} style={{ insetInlineStart: `${percent(0)}%` }} aria-hidden />}
            <Slider.Indicator className={[
              styles.indicator,
              accent === 'lavender' && !field.disabled && styles.lavenderIndicator,
            ].filter(Boolean).join(' ')} style={zeroOrigin ? {
              marginInlineStart: `${percent(Math.min(value, 0))}%`, width: `${Math.abs(percent(value) - percent(0))}%`,
            } : undefined} />
            <Slider.Thumb
              aria-describedby={ids.describedBy}
              getAriaValueText={(formatted, value) => zeroOrigin ? formatValue(value) : `${formatted}${unit}`}
              className={[
                styles.thumb,
                accent === 'lavender' && !field.disabled && styles.lavenderThumb,
                !!field.error && controls.invalid,
              ].filter(Boolean).join(' ')}
            />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <FieldFeedback hint={field.hint} error={field.error} ids={ids} />
    </Field.Root>
  );
}
