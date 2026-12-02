import { Progress as BaseProgress } from '@base-ui/react/progress';
import { useId } from 'react';
import s from './Progress.module.scss';

export interface ProgressProps {
  label: string;
  value?: number | null;
  max?: number;
  description?: string;
  density?: 'regular' | 'compact';
  showLabel?: boolean;
  showValue?: boolean;
  locale?: string;
  className?: string;
}

export function Progress({
  label, value, max = 100, description, density = 'regular', showLabel = true,
  showValue = true, locale, className,
}: ProgressProps) {
  const descriptionId = useId();
  const measured = value != null && Number.isFinite(value) ? value : null;
  return (
    <div className={[s.level, className].filter(Boolean).join(' ')}>
      <BaseProgress.Root
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        aria-valuetext={undefined}
        value={measured}
        max={max}
        locale={locale}
      >
        {(showLabel || (showValue && measured !== null)) && (
          <div className={s.header}>
            {showLabel && <span>{label}</span>}
            {showValue && measured !== null && <BaseProgress.Value className={s.readout} />}
          </div>
        )}
        <BaseProgress.Track
          className={[s.track, density === 'compact' && s.compact].filter(Boolean).join(' ')}
        >
          <BaseProgress.Indicator className={s.indicator} />
        </BaseProgress.Track>
      </BaseProgress.Root>
      {description && <p className={s.description} id={descriptionId}>{description}</p>}
    </div>
  );
}
