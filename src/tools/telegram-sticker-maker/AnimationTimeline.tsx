import { useRef, useState, type PointerEvent } from 'react';
import { Slider } from '@base-ui/react/slider';
import { CaretLeftIcon, CaretRightIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon,
  PauseIcon, PlayIcon, RepeatIcon, SkipBackIcon, SkipForwardIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import type { Translate } from '../../i18n/runtime';
import type { FrameStep } from './animation-media';
import { canEncodeRange, outputDuration, selectedRange, type TimeRange, type VideoSettings } from './animation-spec';
import type { AnimationPreview } from './animation.worker';
import type { StickerItem, StickerSession } from './session';
import { usePreviewUrl } from './preview';
import s from './TelegramStickerMaker.module.scss';

const seconds = (time: number) => time.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function RangeEditor({ item, session, video, t, quick }: {
  item: StickerItem; session: StickerSession; video: VideoSettings; t: Translate; quick?: boolean;
}) {
  const duration = item.media!.duration;
  const range = selectedRange(duration, item.local.geometry.range);
  const suggestion = { start: range.start, end: Math.min(range.end, range.start + 3 * video.speed) };
  const [start, setStart] = useState<string>();
  const [end, setEnd] = useState<string>();
  const [speed, setSpeed] = useState<string>();
  const next = { start: start === undefined ? (quick ? suggestion.start : range.start) : Number(start),
    end: end === undefined ? (quick ? suggestion.end : range.end) : Number(end) };
  const nextSpeed = speed === undefined ? video.speed : Number(speed);
  const validSpeed = nextSpeed >= .25 && nextSpeed <= 4;
  const validRange = !canEncodeRange(next, { ...video, speed: nextSpeed }, duration);
  const commit = () => {
    if (quick ? !validSpeed || !validRange : next.start < 0 || next.end > duration + 1e-8 || !(next.start < next.end)) return;
    session.setRange(item.id, next.end === duration && next.start === 0 ? undefined : next, quick ? nextSpeed : undefined);
    setStart(undefined);
    setEnd(undefined);
    setSpeed(undefined);
  };
  return <form className={s.timeFields} onSubmit={event => { event.preventDefault(); commit(); }}>
    <TextField label={t('telegram-sticker-maker.rangeStart')} inputMode="decimal" value={start ?? seconds(next.start)} onChange={setStart}
      onBlur={quick ? undefined : commit} />
    <TextField label={t('telegram-sticker-maker.rangeEnd')} inputMode="decimal" value={end ?? seconds(next.end)} onChange={setEnd}
      onBlur={quick ? undefined : commit} />
    {quick && <>
      <TextField label={t('telegram-sticker-maker.speed')} inputMode="decimal" value={speed ?? String(video.speed)}
        onChange={value => {
          setSpeed(value);
          if (start === undefined && end === undefined) {
            const parsed = Number(value);
            if (Number.isFinite(parsed) && parsed >= .25 && parsed <= 4)
              setEnd(Number(duration <= parsed * 3 ? duration : Math.min(duration, range.start + parsed * 3)).toString());
          }
        }} />
      <Button type="submit" size="sm" variant="primary" disabled={!validSpeed || !validRange}>
        {t('telegram-sticker-maker.useRange')}
      </Button>
      <Button size="sm" onClick={() => { setStart('0'); setEnd(String(duration)); }}>
        {t('telegram-sticker-maker.fullLength')}
      </Button>
    </>}
    <span className={s.timeReadout}>{t('telegram-sticker-maker.outputDuration', { seconds: seconds(outputDuration(next, nextSpeed)) })}</span>
  </form>;
}

function Thumb({ frame }: { frame: AnimationPreview }) {
  const url = usePreviewUrl(frame.image);
  return url && <img src={url} alt="" draggable={false} />;
}

export function AnimationTimeline({ item, t, video, session, advanced, position, playing, loop, thumbnails,
  seek, stepFrame, toggle, setLoop, setZoom, zoom, onScroll, windowStart }: {
  item: StickerItem; t: Translate; video: VideoSettings; session: StickerSession; advanced: boolean;
  position: number; playing: boolean; loop: boolean; thumbnails: AnimationPreview[];
  seek: (time: number) => void; stepFrame: (step: FrameStep) => void; toggle: () => void; setLoop: (loop: boolean) => void;
  setZoom: (zoom: number) => void; zoom: number; onScroll: (left: number, width: number) => void; windowStart: number;
}) {
  const duration = item.media!.duration;
  const range = selectedRange(duration, item.local.geometry.range);
  const length = range.end - range.start;
  const playheadPosition = clamp(position, 0, duration);
  const drag = useRef<{ width: number; x: number; range: TimeRange }>(undefined);
  const moveRange = (delta: number, previous: TimeRange, live: boolean) => {
    const distance = previous.end - previous.start;
    const start = clamp(previous.start + delta, 0, duration - distance);
    session.setRange(item.id, { start, end: start + distance }, undefined, live);
  };
  const moveStart = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    const { width } = event.currentTarget.parentElement!.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { width, x: event.clientX, range };
  };
  const moveEnd = () => { if (drag.current) { drag.current = undefined; session.commitGesture(); } };
  const labels = {
    play: 'telegram-sticker-maker.play', pause: 'telegram-sticker-maker.pause', loop: 'telegram-sticker-maker.loop',
    firstFrame: 'telegram-sticker-maker.firstFrame', lastFrame: 'telegram-sticker-maker.lastFrame',
    previousFrame: 'telegram-sticker-maker.previousFrame', nextFrame: 'telegram-sticker-maker.nextFrame',
    zoomIn: 'telegram-sticker-maker.timelineZoomIn', zoomOut: 'telegram-sticker-maker.timelineZoomOut',
  } as const;
  const icon = (key: keyof typeof labels,
    Icon: typeof PlayIcon, onClick: () => void, pressed?: boolean) => {
    const label = t(labels[key]);
    return <Tooltip content={label}><IconButton size="compact" label={label} variant="ghost" onClick={onClick} aria-pressed={pressed}>
      <Icon size={17} aria-hidden />
    </IconButton></Tooltip>;
  };
  return <section className={s.timeline} aria-label={t('telegram-sticker-maker.timeline')} data-sticker-timeline data-advanced={advanced || undefined}>
    <div className={s.collectionBar}>
      <div className={s.actionRow}>
        {advanced && icon('firstFrame', SkipBackIcon, () => stepFrame('first'))}
        {advanced && icon('previousFrame', CaretLeftIcon, () => stepFrame('previous'))}
        {playing ? icon('pause', PauseIcon, toggle) : icon('play', PlayIcon, toggle)}
        {advanced && icon('nextFrame', CaretRightIcon, () => stepFrame('next'))}
        {advanced && icon('lastFrame', SkipForwardIcon, () => stepFrame('last'))}
        {icon('loop', RepeatIcon, () => setLoop(!loop), loop)}
        <span className={s.timeReadout}>{seconds(playheadPosition)} / {seconds(duration)} s</span>
      </div>
      {advanced && <div className={s.actionRow}>
        {icon('zoomOut', MagnifyingGlassMinusIcon, () => setZoom(Math.max(1, zoom / 2)))}
        <span className={s.timeReadout}>{zoom}×</span>
        {icon('zoomIn', MagnifyingGlassPlusIcon, () => setZoom(Math.min(16, zoom * 2)))}
      </div>}
    </div>
    <div className={s.timelineScroll} onScroll={event => {
      const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget;
      onScroll(scrollLeft / scrollWidth, clientWidth / scrollWidth);
    }}>
      <div className={s.timelineInner} style={{ width: (advanced ? zoom : 1) * 100 + '%' }}>
        {advanced && <div className={s.strip}>
          <div className={s.thumbnailWindow} style={{
            marginInlineStart: Math.min(windowStart, 1 - 1 / zoom) * 100 + '%', width: 100 / zoom + '%',
          }}>{thumbnails.map((frame, i) => <Thumb key={i} frame={frame} />)}</div>
        </div>}
        {advanced && <Slider.Root value={[range.start, range.end]} min={0} max={duration}
          step={.001} minStepsBetweenValues={0} onValueChange={([start, end]) => {
            if (end > start) session.setRange(item.id, { start, end }, undefined, true);
          }} onValueCommitted={() => session.commitGesture()}>
          <Slider.Control className={s.trimControl}>
            <Slider.Track className={s.trimTrack}>
              <Slider.Indicator className={s.trimFill} />
              <button type="button" aria-label={t('telegram-sticker-maker.moveRange')} className={s.rangeMove}
                style={{ left: range.start / duration * 100 + '%', width: length / duration * 100 + '%' }}
                onPointerDown={moveStart} onPointerMove={event => {
                  if (drag.current) moveRange((event.clientX - drag.current.x) / drag.current.width * duration, drag.current.range, true);
                }} onPointerUp={moveEnd} onPointerCancel={moveEnd} onLostPointerCapture={moveEnd} onKeyDown={event => {
                  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
                  event.preventDefault();
                  moveRange((event.key === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? .5 : .05), range, false);
                }} />
              <Slider.Thumb index={0} aria-label={t('telegram-sticker-maker.rangeStart')} className={s.trimThumb} />
              <Slider.Thumb index={1} aria-label={t('telegram-sticker-maker.rangeEnd')} className={s.trimThumb} />
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>}
        <input className={s.playhead} type="range" min={0} max={duration} step={.001} value={playheadPosition}
          aria-label={t('telegram-sticker-maker.playhead')} onChange={event => seek(event.currentTarget.valueAsNumber)} />
      </div>
    </div>
    {advanced && <RangeEditor item={item} session={session} video={video} t={t} />}
  </section>;
}
