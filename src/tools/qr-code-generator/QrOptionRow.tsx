import { SegmentedControl } from '../../ui/SegmentedControl';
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
    <SegmentedControl label={label} value={value} items={options} disabled={disabled}
      className={styles.options} itemClassName={styles.option}
      onValueChange={next => { if (next !== value) onValueChange(next); }} />
  </div>;
}
