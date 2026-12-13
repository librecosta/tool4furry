import type { CSSProperties } from 'react';
import s from './MediaControls.module.scss';

export function SeekBar({ label, position, duration, onSeek, className }: {
  label: string; position: number; duration: number; className?: string; onSeek: (position: number) => void;
}) {
  const value = Math.min(duration, Math.max(0, position));
  return <div className={className ? `${s.seekBar} ${className}` : s.seekBar}
    style={{ '--seek-fill': `${duration > 0 ? value / duration * 100 : 0}%` } as CSSProperties}>
    <input type="range" min={0} max={duration} step="any" value={value} disabled={duration <= 0}
      aria-label={label} aria-valuetext={`${value.toFixed(2)} s`}
      onChange={event => onSeek(event.currentTarget.valueAsNumber)} />
  </div>;
}
