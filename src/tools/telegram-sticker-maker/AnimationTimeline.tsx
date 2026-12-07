import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ArrowsLeftRightIcon, CaretLeftIcon, CaretRightIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon,
  PauseIcon, PlayIcon, RepeatIcon, SkipBackIcon, SkipForwardIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import type { Translate } from '../../i18n/runtime';
import type { FrameStep } from './animation-media';
import type { TimeRange } from './animation-spec';
import { clampTime, seconds } from './animation-time';
import { usePreviewUrl } from './preview';
import s from './TelegramStickerMaker.module.scss';

type Playback = {
  t: Translate;
  playing: boolean;
  loop: boolean;
  toggle: () => void;
  setLoop: (value: boolean) => void;
};

type RangeControl = {
  range: TimeRange;
  duration: number;
  changeRange: (range: TimeRange, live?: boolean) => void;
};

export const rangeText = (range: TimeRange) => seconds(range.start) + ' – ' + seconds(range.end) + ' s';

function TimeForm({ range, duration, changeRange, t, close }: RangeControl & { t: Translate; close: () => void }) {
  const [start, setStart] = useState(seconds(range.start));
  const [end, setEnd] = useState(range.end === duration ? String(duration) : seconds(range.end));
  const next = { start: Number(start), end: Number(end) };
  const valid = !!start.trim() && !!end.trim() && next.start >= 0 && next.end <= duration && next.start < next.end;
  return <form className={s.preciseFields} onSubmit={event => {
    event.preventDefault();
    if (valid) { changeRange(next); close(); }
  }}>
    <TextField label={t('telegram-sticker-maker.rangeStart')} value={start} inputMode="decimal" onChange={setStart} />
    <TextField label={t('telegram-sticker-maker.rangeEnd')} value={end} inputMode="decimal" onChange={setEnd} />
    {!valid && <p role="status" className={s.hint}>{t('telegram-sticker-maker.invalidRange', { end: seconds(duration) })}</p>}
    <Button type="submit" variant="primary" size="sm" disabled={!valid}>{t('telegram-sticker-maker.applyRange')}</Button>
  </form>;
}

export function PreciseRange({ t, label, ...control }: RangeControl & { t: Translate; label: string }) {
  const [open, setOpen] = useState(false);
  const title = t('telegram-sticker-maker.preciseRange');
  return <Popover.Root open={open} onOpenChange={setOpen}>
    <Popover.Trigger render={<Button size="compact" variant="ghost" aria-label={title} title={title} />}>{label}</Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner sideOffset={8} align="end" collisionPadding={12} className={s.colorPositioner}>
        <Popover.Popup className={s.downloadPopup}>
          <Popover.Title className={s.downloadTitle}>{title}</Popover.Title>
          {open && <TimeForm {...control} t={t} close={() => setOpen(false)} />}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

const labels = {
  play: 'telegram-sticker-maker.play', pause: 'telegram-sticker-maker.pause', loop: 'telegram-sticker-maker.loop',
  firstFrame: 'telegram-sticker-maker.firstFrame', lastFrame: 'telegram-sticker-maker.lastFrame',
  previousFrame: 'telegram-sticker-maker.previousFrame', nextFrame: 'telegram-sticker-maker.nextFrame',
  zoomIn: 'telegram-sticker-maker.timelineZoomIn', zoomOut: 'telegram-sticker-maker.timelineZoomOut',
} as const;

function timelineButton(t: Translate, key: keyof typeof labels, Icon: typeof PlayIcon, onClick: () => void, pressed?: boolean) {
  const label = t(labels[key]);
  return <Tooltip content={label}><IconButton size="compact" label={label} variant="ghost" onClick={onClick} aria-pressed={pressed}>
    <Icon size={17} aria-hidden />
  </IconButton></Tooltip>;
}

export function AnimationPlayer({ t, playing, loop, toggle, setLoop, position, duration, seek, source }: Playback & {
  position: number; duration: number; seek: (time: number) => void; source: boolean;
}) {
  const label = t(source ? 'telegram-sticker-maker.sourcePosition' : 'telegram-sticker-maker.outputPosition');
  return <div className={s.animationPlayer} role="group" aria-label={t('telegram-sticker-maker.player')}>
    {playing ? timelineButton(t, 'pause', PauseIcon, toggle) : timelineButton(t, 'play', PlayIcon, toggle)}
    <input className={s.playerProgress} type="range" min={0} max={duration} step="any" value={position}
      aria-label={label} aria-valuetext={`${seconds(position)} s`} onChange={event => seek(event.currentTarget.valueAsNumber)} />
    <span className={s.timeReadout}>{label} {seconds(position)} / {seconds(duration)} s</span>
    {timelineButton(t, 'loop', RepeatIcon, () => setLoop(!loop), loop)}
  </div>;
}

export type TimelineThumb = { index: number; image: Blob };

function Thumb({ frame, count }: { frame: TimelineThumb; count: number }) {
  const url = usePreviewUrl(frame.image);
  return url && <img src={url} alt="" draggable={false} style={{
    insetInlineStart: `${frame.index / count * 100}%`, inlineSize: `${100 / count}%`,
  }} />;
}

type Handle = 'start' | 'end' | 'head' | 'move';
const editStep = .05;

export function AnimationTimeline({ t, range, duration, changeRange, finishRange, startRange, position, bounds, output,
  thumbnails, thumbnailCount, zoom, setZoom, scroll, seek, stepFrame, toggle, playing, loop, setLoop }: Playback & RangeControl & {
  finishRange: () => void; startRange: () => void; position: number; bounds: TimeRange; output?: number; thumbnails: TimelineThumb[];
  thumbnailCount: number; zoom: number; setZoom?: (value: number) => void; scroll: (start: number) => void;
  seek: (time: number) => void; stepFrame?: (step: FrameStep) => void;
}) {
  const lane = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const cursor = useRef(position / duration);
  cursor.current = position / duration;
  const drag = useRef<{ handle: Handle; time: number; value: number; range: TimeRange }>(undefined);
  const [windowStart, setWindowStart] = useState(0);
  const updateWindow = useCallback(() => {
    const view = viewport.current!;
    const track = lane.current!;
    const margin = (view.scrollWidth - track.offsetWidth) / 2;
    const start = Math.min(1 - 1 / zoom, Math.max(0, (view.scrollLeft - margin) / track.offsetWidth));
    setWindowStart(start);
    scroll(start);
  }, [zoom, scroll]);
  useLayoutEffect(() => {
    const view = viewport.current!;
    const track = lane.current!;
    const center = () => {
      const margin = (view.scrollWidth - track.offsetWidth) / 2;
      view.scrollLeft = zoom === 1 ? 0 : margin + cursor.current * track.offsetWidth - view.clientWidth / 2;
      updateWindow();
    };
    center();
    const resize = new ResizeObserver(center);
    resize.observe(view);
    return () => resize.disconnect();
  }, [zoom, updateWindow]);

  const percent = (time: number) => `${time / duration * 100}%`;
  const timeAt = (x: number) => {
    const rect = lane.current!.getBoundingClientRect();
    return clampTime((x - rect.left) / rect.width * duration, { start: 0, end: duration });
  };
  const minLength = Math.min(.001, duration);
  const adjust = (handle: Handle, value: number, limits: TimeRange, live: boolean) => {
    if (handle === 'head') { seek(clampTime(value, bounds)); return; }
    if (handle === 'start') changeRange({ ...limits, start: clampTime(value, { start: 0, end: limits.end - minLength }) }, live);
    if (handle === 'end') changeRange({ ...limits, end: clampTime(value, { start: limits.start + minLength, end: duration }) }, live);
    if (handle === 'move') {
      const start = clampTime(value, { start: 0, end: duration - (limits.end - limits.start) });
      changeRange({ start, end: start + limits.end - limits.start }, live);
    }
  };
  const stop = () => {
    const previous = drag.current;
    if (!previous) return;
    drag.current = undefined;
    if (previous.handle !== 'head') finishRange();
  };
  const handleEvents = (handle: Handle, value: number, limits: TimeRange) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { handle, time: timeAt(event.clientX), value, range };
      if (handle !== 'head') startRange();
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      const current = drag.current;
      if (!current || current.handle !== handle) return;
      const delta = timeAt(event.clientX) - current.time;
      adjust(handle, current.value + delta, current.range, true);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      const step = event.shiftKey ? .5 : editStep;
      const next = { ArrowLeft: value - step, ArrowDown: value - step, ArrowRight: value + step, ArrowUp: value + step,
        Home: limits.start, End: limits.end }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      adjust(handle, next, range, false);
    },
  });
  const handleLabels = { start: 'telegram-sticker-maker.rangeStart', end: 'telegram-sticker-maker.rangeEnd',
    head: 'telegram-sticker-maker.playhead', move: 'telegram-sticker-maker.moveRange' } as const;
  const handle = (kind: Handle, value: number, limits: TimeRange, at = value) =>
    <button type="button" role="slider" className={s.timelineHandle} data-handle={kind}
      style={{ insetInlineStart: percent(at) }} aria-label={t(handleLabels[kind])}
      aria-valuemin={limits.start} aria-valuemax={limits.end} aria-valuenow={value}
      aria-valuetext={kind === 'move' ? rangeText(range) : `${seconds(value)} s`}
      {...handleEvents(kind, value, limits)}>
      {kind === 'move' && <ArrowsLeftRightIcon size={13} aria-hidden />}
    </button>;

  const width = duration / zoom;
  const target = width / 4;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const interval = magnitude * ([1, 2, 5, 10].find(step => target <= step * magnitude * 1.35) ?? 10);
  const left = windowStart * duration;
  const first = Math.ceil(left / interval - 1e-7);
  const last = Math.floor((left + width) / interval + 1e-7);
  const ticks = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => (first + i) * interval);

  return <section className={s.timeline} dir="ltr" aria-label={t('telegram-sticker-maker.timeline')} data-sticker-timeline>
    <div className={s.timelineBar}>
      <div className={s.timelinePlayback}>
        {stepFrame && timelineButton(t, 'firstFrame', SkipBackIcon, () => stepFrame('first'))}
        {stepFrame && timelineButton(t, 'previousFrame', CaretLeftIcon, () => stepFrame('previous'))}
        {playing ? timelineButton(t, 'pause', PauseIcon, toggle) : timelineButton(t, 'play', PlayIcon, toggle)}
        {stepFrame && timelineButton(t, 'nextFrame', CaretRightIcon, () => stepFrame('next'))}
        {stepFrame && timelineButton(t, 'lastFrame', SkipForwardIcon, () => stepFrame('last'))}
        {timelineButton(t, 'loop', RepeatIcon, () => setLoop(!loop), loop)}
      </div>
      <span className={s.timeReadout} data-source-time={position} data-output-time={output}>
        {t('telegram-sticker-maker.sourcePosition')} {seconds(position)} s
        {output !== undefined && ` · ${t('telegram-sticker-maker.outputPosition')} ${seconds(output)} s`}
      </span>
      {setZoom && <div className={s.timelineView}>
        <PreciseRange t={t} range={range} duration={duration} changeRange={changeRange} label={rangeText(range)} />
        {timelineButton(t, 'zoomOut', MagnifyingGlassMinusIcon, () => setZoom(Math.max(1, zoom / 2)))}
        <span className={s.timeReadout}>{zoom}×</span>
        {timelineButton(t, 'zoomIn', MagnifyingGlassPlusIcon, () => setZoom(Math.min(16, zoom * 2)))}
      </div>}
    </div>
    <div ref={viewport} className={s.timelineScroll} onScroll={updateWindow}>
      <div className={s.timelineInner} style={{ width: `${zoom * 100}%` }}>
        <div ref={lane} className={s.timelineLane} data-timeline-track onClick={event => {
          if (!(event.target instanceof Element) || !event.target.closest('button')) seek(timeAt(event.clientX));
        }}>
          {thumbnails.map(frame => <Thumb key={frame.index} count={thumbnailCount} frame={frame} />)}
          <span className={s.timelineShade} style={{ insetInlineEnd: percent(duration - range.start) }} />
          <span className={s.timelineShade} style={{ insetInlineStart: percent(range.end) }} />
          <span className={s.timelineSelection} style={{
            insetInlineStart: percent(range.start), inlineSize: percent(range.end - range.start),
          }} />
          <span className={s.timelineNeedle} style={{ insetInlineStart: percent(position) }} />
          {handle('head', position, bounds)}
          {handle('start', range.start, { start: 0, end: range.end - minLength })}
          {handle('end', range.end, { start: range.start + minLength, end: duration })}
          {range.end - range.start < duration &&
            handle('move', range.start, { start: 0, end: duration - (range.end - range.start) }, (range.start + range.end) / 2)}
        </div>
        <div className={s.timelineTicks} aria-hidden>
          {ticks.map(time => <span key={time} style={{ insetInlineStart: percent(time) }}>{seconds(time)} s</span>)}
        </div>
      </div>
    </div>
  </section>;
}
