import { useLayoutEffect, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon,
  PauseIcon, PlayIcon, RepeatIcon, ScissorsIcon, SkipBackIcon, SkipForwardIcon } from '@phosphor-icons/react';
import { IconButton } from '../../ui/Button';
import { MediaRangeTimeline } from '../../ui/MediaRangeTimeline';
import { SeekBar } from '../../ui/SeekBar';
import { Tooltip } from '../../ui/Tooltip';
import type { Translate } from '../../i18n/runtime';
import type { FrameStep } from './animation-media';
import type { TimeRange } from './animation-spec';
import { usePreviewUrl } from './preview';
import s from './TelegramStickerMaker.module.scss';

type Playback = {
  t: Translate;
  playing: boolean;
  loop: boolean;
  toggle: () => void;
  setLoop: (value: boolean) => void;
  position: number;
  duration: number;
  seek: (time: number) => void;
  readClock?: () => number | undefined;
};

const labels = {
  play: 'telegram-sticker-maker.play', pause: 'telegram-sticker-maker.pause', loop: 'telegram-sticker-maker.loop',
  firstFrame: 'telegram-sticker-maker.firstFrame', lastFrame: 'telegram-sticker-maker.lastFrame',
  previousFrame: 'telegram-sticker-maker.previousFrame', nextFrame: 'telegram-sticker-maker.nextFrame',
  zoomIn: 'telegram-sticker-maker.timelineZoomIn', zoomOut: 'telegram-sticker-maker.timelineZoomOut',
  clip: 'telegram-sticker-maker.chooseClip',
} as const;

function timelineButton(t: Translate, key: keyof typeof labels, Icon: typeof PlayIcon, onClick: () => void, pressed?: boolean) {
  const label = t(labels[key]);
  return <Tooltip content={label}><IconButton size="compact" label={label} variant="ghost" onClick={onClick}
    aria-pressed={pressed} aria-haspopup={key === 'clip' ? 'dialog' : undefined}>
    <Icon size={17} aria-hidden />
  </IconButton></Tooltip>;
}

function usePlaybackPosition(position: number, readClock: Playback['readClock']) {
  const [sample, setSample] = useState(position);
  useLayoutEffect(() => {
    if (!readClock) return;
    setSample(position);
    let frame: number;
    const tick = () => {
      const time = readClock();
      if (time !== undefined) setSample(time);
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [position, readClock]);
  return readClock ? sample : position;
}

function TimeReadout({ position, duration }: { position: number; duration: number }) {
  const total = duration.toFixed(2);
  return <span className={s.timeReadout} data-media-time={position} dir="ltr">
    <span className={s.currentTime} style={{ minInlineSize: `${total.length}ch` }}>{position.toFixed(2)}</span>
    {' / '}{total} s
  </span>;
}

export function AnimationPlayer({ t, playing, loop, toggle, setLoop, position, duration, seek, readClock, source, chooseClip }: Playback & {
  source: boolean; chooseClip?: () => void;
}) {
  const time = usePlaybackPosition(position, playing ? readClock : undefined);
  return <div className={s.animationPlayer} role="group" aria-label={t('telegram-sticker-maker.player')}>
    {playing ? timelineButton(t, 'pause', PauseIcon, toggle) : timelineButton(t, 'play', PlayIcon, toggle)}
    {timelineButton(t, 'loop', RepeatIcon, () => setLoop(!loop), loop)}
    <SeekBar className={s.playerSeek} label={t(source ? 'telegram-sticker-maker.sourcePosition' : 'telegram-sticker-maker.outputPosition')}
      position={time} duration={duration} onSeek={seek} />
    <TimeReadout position={time} duration={duration} />
    {chooseClip && timelineButton(t, 'clip', ScissorsIcon, chooseClip)}
  </div>;
}

export type TimelineThumb = { index: number; image: Blob };

function Thumb({ frame, count }: { frame: TimelineThumb; count: number }) {
  const url = usePreviewUrl(frame.image);
  return url && <img className={s.timelineThumb} src={url} alt="" draggable={false} style={{
    insetInlineStart: `${frame.index / count * 100}%`, inlineSize: `${100 / count}%`,
  }} />;
}

export function AnimationTimeline({ t, range, duration, changeRange, finishRange, startRange, position, bounds, readClock,
  thumbnails, thumbnailCount, zoom, setZoom, scroll, seek, stepFrame, toggle, playing, loop, setLoop }: Playback & {
  range: TimeRange; bounds: TimeRange; changeRange: (range: TimeRange, live?: boolean) => void;
  finishRange: () => void; startRange: () => void; thumbnails: TimelineThumb[];
  thumbnailCount: number; zoom: number; setZoom?: (value: number) => void; scroll: (start: number) => void;
  stepFrame?: (step: FrameStep) => void;
}) {
  const time = usePlaybackPosition(position, playing ? readClock : undefined);
  return <section className={s.timeline} dir="ltr" data-sticker-timeline>
    <div className={s.timelineBar}>
      <div className={s.timelinePlayback}>
        {stepFrame && timelineButton(t, 'firstFrame', SkipBackIcon, () => stepFrame('first'))}
        {stepFrame && timelineButton(t, 'previousFrame', CaretLeftIcon, () => stepFrame('previous'))}
        {playing ? timelineButton(t, 'pause', PauseIcon, toggle) : timelineButton(t, 'play', PlayIcon, toggle)}
        {stepFrame && timelineButton(t, 'nextFrame', CaretRightIcon, () => stepFrame('next'))}
        {stepFrame && timelineButton(t, 'lastFrame', SkipForwardIcon, () => stepFrame('last'))}
        {timelineButton(t, 'loop', RepeatIcon, () => setLoop(!loop), loop)}
      </div>
      <TimeReadout position={time} duration={duration} />
      {setZoom && <div className={s.timelineView}>
        {timelineButton(t, 'zoomOut', MagnifyingGlassMinusIcon, () => setZoom(Math.max(1, zoom / 2)))}
        <span className={s.timeReadout}>{zoom}×</span>
        {timelineButton(t, 'zoomIn', MagnifyingGlassPlusIcon, () => setZoom(Math.min(16, zoom * 2)))}
      </div>}
    </div>
    <MediaRangeTimeline label={t('telegram-sticker-maker.timeline')} labels={{
      start: t('telegram-sticker-maker.rangeStart'), end: t('telegram-sticker-maker.rangeEnd'),
      head: t('telegram-sticker-maker.playhead'), move: t('telegram-sticker-maker.moveRange'),
    }} range={range} duration={duration} position={time} seekBounds={bounds}
      onSeek={seek} onRangeChange={changeRange} onRangeStart={startRange} onRangeEnd={finishRange} zoom={zoom} onScroll={scroll}>
      {thumbnails.map(frame => <Thumb key={frame.index} count={thumbnailCount} frame={frame} />)}
    </MediaRangeTimeline>
  </section>;
}
