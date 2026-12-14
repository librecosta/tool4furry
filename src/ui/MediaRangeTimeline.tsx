import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import s from './MediaControls.module.scss';

type Range = { start: number; end: number };
type Handle = 'start' | 'end' | 'head' | 'move';
type Gesture = { pointer: number; handle: Handle | 'seek'; x: number; time: number; value: number; range: Range; moved: boolean };

const clamp = (value: number, { start, end }: Range) => Math.min(end, Math.max(start, value));
const seconds = (time: number) => time.toFixed(3).replace(/\.?0+$/, '');

export function MediaRangeTimeline({ label, labels, range, duration, position, seekBounds = { start: 0, end: duration },
  onSeek, onRangeChange, onRangeStart, onRangeEnd, zoom = 1, onScroll, children }: {
  label: string; labels: Record<Handle, string>; range: Range; duration: number; position: number; seekBounds?: Range;
  onSeek: (position: number) => void; onRangeChange?: (range: Range, live?: boolean) => void;
  onRangeStart?: () => void; onRangeEnd?: () => void; zoom?: number; onScroll?: (start: number) => void;
  children?: ReactNode;
}) {
  const lane = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const cursor = useRef(position);
  cursor.current = position;
  const gesture = useRef<Gesture>(undefined);
  const [windowStart, setWindowStart] = useState(0);

  useLayoutEffect(() => {
    const view = viewport.current!;
    const track = lane.current!;
    const report = () => {
      const origin = track.offsetLeft;
      const start = Math.min(1 - 1 / zoom, Math.max(0, (view.scrollLeft - origin) / track.offsetWidth));
      setWindowStart(start);
      onScroll?.(start);
    };
    const center = () => {
      view.scrollLeft = zoom === 1 ? 0 : track.offsetLeft + cursor.current / duration * track.offsetWidth - view.clientWidth / 2;
      report();
    };
    view.addEventListener('scroll', report);
    const resize = new ResizeObserver(center);
    resize.observe(view);
    center();
    return () => {
      view.removeEventListener('scroll', report);
      resize.disconnect();
    };
  }, [duration, zoom, onScroll]);

  const percent = (time: number) => `${time / duration * 100}%`;
  const timeAt = (x: number) => {
    const rect = lane.current!.getBoundingClientRect();
    return (x - rect.left) / rect.width * duration;
  };
  const span = range.end - range.start;
  const minimum = Math.min(.001, span);
  const limits = {
    start: { start: 0, end: range.end - minimum },
    end: { start: range.start + minimum, end: duration },
    head: seekBounds,
    move: { start: 0, end: Math.max(0, duration - span) },
  };
  const values = { start: range.start, end: range.end, head: position, move: range.start };

  const change = (handle: Exclude<Handle, 'head'>, value: number, initial: Range): Range => {
    const length = initial.end - initial.start;
    const minSpan = Math.min(.001, length);
    if (handle === 'start') return { ...initial, start: clamp(value, { start: 0, end: initial.end - minSpan }) };
    if (handle === 'end') return { ...initial, end: clamp(value, { start: initial.start + minSpan, end: duration }) };
    const start = clamp(value, { start: 0, end: duration - length });
    return { start, end: Math.min(duration, start + length) };
  };

  const start = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || gesture.current) return;
    const control = (event.target as HTMLElement).closest<HTMLElement>('[data-media-handle]');
    const handle = (control?.dataset.mediaHandle ?? 'seek') as Gesture['handle'];
    if (control && event.pointerType === 'mouse') control.focus({ preventScroll: true });
    gesture.current = {
      pointer: event.pointerId, handle, x: event.clientX, time: timeAt(event.clientX),
      value: handle === 'seek' ? 0 : values[handle], range, moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const active = gesture.current;
    if (!active || active.pointer !== event.pointerId || active.handle === 'seek') return;
    if (!active.moved && Math.abs(event.clientX - active.x) < (active.handle === 'move' ? 5 : 1)) return;
    const { handle } = active;
    const value = active.value + timeAt(event.clientX) - active.time;
    if (handle === 'head') {
      active.moved = true;
      onSeek(clamp(value, seekBounds));
      return;
    }
    const next = change(handle, value, active.range);
    if (!active.moved) {
      if (next.start === active.range.start && next.end === active.range.end) return;
      active.moved = true;
      onRangeStart?.();
    }
    if (next.start !== range.start || next.end !== range.end) onRangeChange?.(next, true);
  };
  const finish = (event: PointerEvent<HTMLDivElement>, released: boolean) => {
    const active = gesture.current;
    if (!active || active.pointer !== event.pointerId) return;
    if (released) move(event);
    gesture.current = undefined;
    if (active.moved && active.handle !== 'head') onRangeEnd?.();
    else if (released && !active.moved && (active.handle === 'move' || active.handle === 'seek') &&
      Math.abs(event.clientX - active.x) < 5) onSeek(clamp(timeAt(event.clientX), seekBounds));
  };
  const key = (event: KeyboardEvent<HTMLElement>, handle: Handle) => {
    const value = values[handle];
    const step = event.shiftKey ? .5 : .05;
    const bounds = limits[handle];
    const next = { ArrowLeft: value - step, ArrowDown: value - step, ArrowRight: value + step, ArrowUp: value + step,
      Home: bounds.start, End: bounds.end }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    if (handle === 'head') onSeek(clamp(next, bounds));
    else {
      const selected = change(handle, next, range);
      if (selected.start !== range.start || selected.end !== range.end) onRangeChange?.(selected);
    }
  };
  const controlProps = (handle: Handle) => ({
    role: 'slider', 'data-media-handle': handle, 'aria-label': labels[handle],
    'aria-valuemin': limits[handle].start, 'aria-valuemax': limits[handle].end, 'aria-valuenow': values[handle],
    'aria-valuetext': handle === 'move' ? `${seconds(range.start)} – ${seconds(range.end)} s` : `${seconds(values[handle])} s`,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => key(event, handle),
  });

  const width = duration / zoom;
  const target = width / 4;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const interval = magnitude * ([1, 2, 5, 10].find(step => target <= step * magnitude * 1.35) ?? 10);
  const left = windowStart * duration;
  const first = Math.ceil(left / interval - 1e-7);
  const last = Math.floor((left + width) / interval + 1e-7);
  const ticks = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => (first + i) * interval);

  return <div ref={viewport} className={s.timelineScroll} dir="ltr" role="group" aria-label={label}>
    <div className={s.timelineInner} style={{ width: `${zoom * 100}%` }}>
      <div ref={lane} className={s.timelineLane} data-media-timeline-track
        onPointerDown={start} onPointerMove={move} onPointerUp={event => finish(event, true)}
        onPointerCancel={event => finish(event, false)} onLostPointerCapture={event => finish(event, false)}>
        <div className={s.timelineFrames} aria-hidden>{children}</div>
        <span className={s.timelineShade} style={{ insetInlineEnd: percent(duration - range.start) }} />
        <span className={s.timelineShade} style={{ insetInlineStart: percent(range.end) }} />
        <div className={s.timelineSelection} style={{ insetInlineStart: percent(range.start), inlineSize: percent(span),
          pointerEvents: onRangeChange ? undefined : 'none' }}
          tabIndex={onRangeChange && span < duration ? 0 : undefined} {...(onRangeChange && controlProps('move'))} />
        {(onRangeChange ? ['head', 'start', 'end'] as const : ['head'] as const).map(handle =>
          <button key={handle} type="button" className={s.timelineHandle}
            style={{ insetInlineStart: percent(values[handle]) }} {...controlProps(handle)}>
            {handle === 'head' && <span className={s.timelineNeedle} aria-hidden />}
          </button>)}
      </div>
      <div className={s.timelineTicks} aria-hidden>
        {ticks.map(time => <span key={time} style={{ insetInlineStart: percent(time) }}>{seconds(time)} s</span>)}
      </div>
    </div>
  </div>;
}
