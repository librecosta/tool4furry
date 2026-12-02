import { Meter as BaseMeter } from '@base-ui/react/meter';
import { useId } from 'react';
import level from './Progress.module.scss';
import s from './Meter.module.scss';

export interface MeterProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  description?: string;
  tone?: 'normal' | 'positive' | 'warning' | 'danger';
  locale?: string;
  format?: Intl.NumberFormatOptions;
  className?: string;
}

export function Meter({
  label, value, min = 0, max = 100, description, tone = 'normal', locale, format, className,
}: MeterProps) {
  const descriptionId = useId();
  return (
    <div className={[level.level, className].filter(Boolean).join(' ')}>
      <BaseMeter.Root
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        value={value}
        min={min}
        max={max}
        locale={locale}
        format={format}
        className={tone === 'normal' ? undefined : s[tone]}
      >
        <div className={level.header}>
          <span>{label}</span>
          <BaseMeter.Value className={level.readout} />
        </div>
        <BaseMeter.Track className={level.track}>
          <BaseMeter.Indicator className={level.indicator} />
        </BaseMeter.Track>
      </BaseMeter.Root>
      {description && <p className={level.description} id={descriptionId}>{description}</p>}
    </div>
  );
}
