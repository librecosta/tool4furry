import form from '../../workbench/form-tool-layout.module.scss';
import styles from './qr-option-row.module.scss';

export function QrOptionRow<Value extends string>({ label, value, options, onValueChange, disabled }: {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onValueChange: (value: Value) => void;
  disabled?: boolean;
}) {
  return <div className={styles.field}>
    <span>{label}</span>
    <div className={`${form.segmented} ${styles.options}`} role="group" aria-label={label}>
      {options.map(option => {
        const selected = option.value === value;
        const className = `${form.segment} ${styles.option}${selected ? ` ${form.segmentSelected}` : ''}`;
        return <button key={option.value} type="button" className={className} disabled={disabled}
          aria-pressed={selected} onClick={() => { if (!selected) onValueChange(option.value); }}>
          {option.label}
        </button>;
      })}
    </div>
  </div>;
}
