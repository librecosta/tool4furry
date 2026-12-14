import type { CSSProperties } from 'react';
import s from './MediaControls.module.scss';

export function SeekBar({ label, position, duration, start = 0, onSeek, className }: {
  label: string; position: number; duration: number; start?: number; className?: string; onSeek: (position: number) => void;
}) {
  const value = Math.min(start + duration, Math.max(start, position));
  return <div className={className ? `${s.seekBar} ${className}` : s.seekBar}
    style={{ '--seek-fill': `${duration > 0 ? (value - start) / duration * 100 : 0}%` } as CSSProperties}>
    <input type="range" min={start} max={start + duration} step="any" value={value} disabled={duration <= 0}
      aria-label={label} aria-valuetext={`${value.toFixed(2)} s`}
      onChange={event => onSeek(event.currentTarget.valueAsNumber)} />
  </div>;
}
