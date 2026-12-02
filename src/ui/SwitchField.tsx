import { Switch } from '@base-ui/react/switch';
import { FieldFeedback, useField, type FieldProps } from './Field';
import controls from './controls.module.scss';
import fieldStyles from './Field.module.scss';
import styles from './SwitchField.module.scss';

export interface SwitchFieldProps extends FieldProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  name?: string;
}

export function SwitchField({ checked, onCheckedChange, name, ...field }: SwitchFieldProps) {
  const ids = useField(field);
  return (
    <div className={controls.field}>
      <label className={styles.row} htmlFor={ids.id} data-disabled={field.disabled || undefined}>
        <span className={styles.text}>
          <span id={ids.labelId} className={fieldStyles.label}>
            {field.label}
            {field.required && <span aria-hidden="true"> *</span>}
          </span>
          {field.hint && <span id={ids.hintId} className={controls.muted}>{field.hint}</span>}
        </span>
        <Switch.Root
          id={ids.id}
          name={name}
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={field.disabled}
          required={field.required}
          aria-labelledby={ids.labelId}
          aria-describedby={ids.describedBy}
          aria-invalid={!!field.error || undefined}
          className={styles.control}
        >
          <span className={styles.track} aria-hidden="true">
            <Switch.Thumb className={styles.thumb} />
          </span>
        </Switch.Root>
      </label>
      <FieldFeedback error={field.error} ids={ids} />
    </div>
  );
}
