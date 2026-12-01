import type { ReactNode } from 'react';
import styles from './selection.module.scss';

type SegmentValue = string | number | boolean;

export interface SegmentedControlProps<Value extends SegmentValue> {
  label: string;
  value: Value;
  items: readonly { value: Value; label: ReactNode; disabled?: boolean }[];
  onValueChange: (value: Value) => void;
  density?: 'regular' | 'compact';
  disabled?: boolean;
  className?: string;
  itemClassName?: string;
}

export function SegmentedControl<Value extends SegmentValue>({
  label,
  value,
  items,
  onValueChange,
  density = 'regular',
  disabled,
  className,
  itemClassName,
}: SegmentedControlProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      data-density={density}
      className={[styles.group, className].filter(Boolean).join(' ')}
    >
      {items.map((item) => (
        <button
          key={`${typeof item.value}:${item.value}`}
          type="button"
          disabled={disabled || item.disabled}
          aria-pressed={item.value === value}
          className={[styles.item, itemClassName].filter(Boolean).join(' ')}
          onClick={() => onValueChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
