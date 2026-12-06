import { Progress as BaseProgress } from '@base-ui/react/progress';
import { useId } from 'react';
import s from './Progress.module.scss';

export interface ProgressProps {
  label: string;
  value?: number | null;
  max?: number;
  /** Each segment's maximum sets its share of the track and total. */
  segments?: readonly { value: number; max: number }[];
  description?: string;
  density?: 'regular' | 'compact';
  showLabel?: boolean;
  showValue?: boolean;
  locale?: string;
  className?: string;
}

export function Progress({
  label, value, max = 100, segments, description, density = 'regular', showLabel = true,
  showValue = true, locale, className,
}: ProgressProps) {
  const descriptionId = useId();
  const parts = segments?.length ? segments.map(part => ({
    max: part.max, value: Math.max(0, Math.min(part.value, part.max)),
  })) : undefined;
  const measured = parts ? parts.reduce((total, part) => total + part.value, 0)
    : value != null && Number.isFinite(value) ? value : null;
  const total = parts ? parts.reduce((sum, part) => sum + part.max, 0) : max;
  const track = [s.track, density === 'compact' && s.compact].filter(Boolean).join(' ');
  return (
    <div className={[s.level, className].filter(Boolean).join(' ')}>
      <BaseProgress.Root
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        aria-valuetext={undefined}
        value={measured}
        max={total}
        locale={locale}
      >
        {(showLabel || (showValue && measured !== null)) && (
          <div className={s.header}>
            {showLabel && <span>{label}</span>}
            {showValue && measured !== null && <BaseProgress.Value className={s.readout} />}
          </div>
        )}
        {parts ? (
          <div className={s.segments} aria-hidden="true">
            {parts.map((part, index) => (
              <div key={index} className={`${track} ${s.segment}`} style={{ flexGrow: part.max }}>
                <div className={s.indicator} style={{ inlineSize: `${part.value / part.max * 100}%` }} />
              </div>
            ))}
          </div>
        ) : (
          <BaseProgress.Track className={track}>
            <BaseProgress.Indicator className={s.indicator} />
          </BaseProgress.Track>
        )}
      </BaseProgress.Root>
      {description && <p className={s.description} id={descriptionId}>{description}</p>}
    </div>
  );
}
