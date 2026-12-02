import { CircleNotchIcon } from '@phosphor-icons/react';
import s from './Spinner.module.scss';

export function Spinner({
  size = 'regular', label, paused = false, className,
}: {
  size?: 'regular' | 'compact';
  label?: string;
  paused?: boolean;
  className?: string;
}) {
  return (
    <span
      className={[s.spinner, className].filter(Boolean).join(' ')}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-paused={paused || undefined}
    >
      <CircleNotchIcon className={s.icon} size={size === 'compact' ? 20 : 24} aria-hidden="true" />
    </span>
  );
}
