import type { ReactNode } from 'react';
import { Button } from './Button';
import styles from './selection.module.scss';

type SegmentValue = string | number | boolean;

export interface SegmentedControlProps<Value extends SegmentValue> {
  label: string;
  value: Value;
  items: readonly { value: Value; label: ReactNode; disabled?: boolean }[];
  onValueChange: (value: Value) => void;
  density?: 'regular' | 'compact';
  layout?: 'fit' | 'fill';
  disabled?: boolean;
  /** Keep shared Button press feedback, including its block padding. */
  buttonFeedback?: boolean;
  /** Supply the group's and items' visual styles in the caller. */
  unstyled?: boolean;
  className?: string;
  itemClassName?: string;
}

export function SegmentedControl<Value extends SegmentValue>({
  label,
  value,
  items,
  onValueChange,
  density = 'regular',
  layout = 'fit',
  disabled,
  buttonFeedback = false,
  unstyled = false,
  className,
  itemClassName,
}: SegmentedControlProps<Value>) {
  const fill = !unstyled && layout === 'fill';
  const itemClasses = [!unstyled && styles.item, !unstyled && buttonFeedback && styles.buttonFeedback, itemClassName]
    .filter(Boolean).join(' ');

  return (
    <div
      role="group"
      aria-label={label}
      data-density={density}
      className={[!unstyled && styles.group, fill && styles.fill, className].filter(Boolean).join(' ')}
    >
      {items.map((item) => {
        const key = `${typeof item.value}:${item.value}`;
        const props = {
          type: 'button' as const,
          disabled: disabled || item.disabled,
          'aria-pressed': item.value === value,
          className: itemClasses,
          onClick: () => onValueChange(item.value),
        };
        return buttonFeedback
          ? <Button {...props} key={key} size="sm" variant="ghost">{item.label}</Button>
          : <button {...props} key={key}>{item.label}</button>;
      })}
    </div>
  );
}
