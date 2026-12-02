import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { FieldFeedback, useField, type FieldProps } from './Field';
import controls from './controls.module.scss';
import fieldStyles from './Field.module.scss';
import styles from './RadioGroupField.module.scss';

export interface RadioGroupOption<Value extends string = string> {
  value: Value;
  label: string;
  hint?: string;
  disabled?: boolean;
}

export interface RadioGroupFieldProps<Value extends string = string> extends FieldProps {
  value: Value | null;
  onValueChange: (value: Value) => void;
  options: readonly RadioGroupOption<Value>[];
  orientation?: 'horizontal' | 'vertical';
  name?: string;
}

export function RadioGroupField<Value extends string>({
  value,
  onValueChange,
  options,
  orientation = 'vertical',
  name,
  ...field
}: RadioGroupFieldProps<Value>) {
  const ids = useField(field);
  return (
    <div className={controls.field}>
      <span id={ids.labelId} className={fieldStyles.label}>
        {field.label}
        {field.required && <span aria-hidden="true"> *</span>}
      </span>
      <RadioGroup<Value | null>
        id={ids.id}
        name={name}
        value={value}
        onValueChange={next => { if (next !== null) onValueChange(next); }}
        disabled={field.disabled}
        required={field.required}
        aria-labelledby={ids.labelId}
        aria-describedby={ids.describedBy}
        aria-invalid={!!field.error || undefined}
        aria-orientation={orientation}
        className={styles.group}
      >
        {options.map((option, index) => {
          const labelId = `${ids.id}-option-${index}`;
          const hintId = `${labelId}-hint`;
          return (
            <Radio.Root
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              aria-labelledby={labelId}
              aria-describedby={option.hint ? hintId : undefined}
              className={styles.option}
            >
              <span className={styles.mark} aria-hidden="true">
                <Radio.Indicator className={styles.dot} />
              </span>
              <span className={styles.text}>
                <span id={labelId}>{option.label}</span>
                {option.hint && <span id={hintId} className={controls.muted}>{option.hint}</span>}
              </span>
            </Radio.Root>
          );
        })}
      </RadioGroup>
      <FieldFeedback hint={field.hint} error={field.error} ids={ids} />
    </div>
  );
}
