import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { PointerEvent } from 'react';
import s from './ComparisonDivider.module.scss';

type Size = { width: number; height: number };
type Frame = Size & { left: number; top: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Render directly inside the positioned viewport whose CSS-pixel geometry is supplied. */
export function ComparisonDivider({ label, beforeLabel, afterLabel, frame, viewport, value, onChange }: {
  label: string;
  beforeLabel: string;
  afterLabel: string;
  frame: Frame;
  viewport: Size;
  value: number;
  onChange: (percent: number) => void;
}) {
  const { left, top, width, height } = frame;
  const split = left + width * value / 100;
  const visible = {
    left: Math.max(left, 0), top: Math.max(top, 0),
    right: Math.min(left + width, viewport.width), bottom: Math.min(top + height, viewport.height),
  };
  const lineX = clamp(split, visible.left, visible.right);
  const handleX = clamp(lineX, 22, Math.max(22, viewport.width - 22));
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const stage = event.currentTarget.parentElement!.getBoundingClientRect();
    const fraction = (event.clientX - stage.left - left) / width;
    onChange(clamp(Math.round(fraction * 100), 0, 100));
  };

  return <>
    <div aria-hidden className={s.compareLine}
      style={{ left: lineX, top: visible.top, height: Math.max(0, visible.bottom - visible.top) }} />
    <div role="slider" tabIndex={0} data-compare-divider aria-label={label}
      aria-orientation="horizontal" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}
      className={s.compareDrag} style={{ left: handleX, top: visible.top, height: Math.max(0, visible.bottom - visible.top) }}
      onPointerDown={event => {
        event.stopPropagation();
        if (event.button !== 0 || !event.isPrimary) return;
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        event.stopPropagation();
        if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
      }}
      onPointerUp={event => { event.stopPropagation(); }}
      onKeyDown={event => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const step = event.shiftKey ? 10 : 2;
        let next: number;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = value - step;
        else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = value + step;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = 100;
        else return;
        event.preventDefault();
        onChange(clamp(next, 0, 100));
      }}>
      <span className={s.compareHandle} aria-hidden>
        <CaretLeftIcon size={13} weight="bold" />
        <CaretRightIcon size={13} weight="bold" />
      </span>
    </div>
    {lineX - visible.left > 70 && <span className={s.compareLabel} aria-hidden
      style={{ left: visible.left + 8, top: visible.top + 8 }}>{beforeLabel}</span>}
    {visible.right - lineX > 70 && <span className={s.compareLabel} aria-hidden
      style={{ right: viewport.width - visible.right + 8, top: visible.top + 8 }}>{afterLabel}</span>}
  </>;
}
