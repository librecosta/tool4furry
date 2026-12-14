import { useEffect, useRef, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { PauseIcon, PlayIcon, XIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import motion from '../../styles/motion.module.scss';
import { Button, IconButton } from '../../ui/Button';
import controls from '../../ui/controls.module.scss';
import { MediaRangeTimeline } from '../../ui/MediaRangeTimeline';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { TextField } from '../../ui/TextField';
import { useBlobUrl } from '../general/ui';
import { Audition } from '../media/audition';
import { displayTime, parseTime, type AudioInfo } from '../media/audio-timing';
import { drawPeaks } from '../media/draw-peaks';
import type { Peaks } from '../media/pcm';
import { extractionWindow, type Clip, type Result, type Track } from './core';
import { preview } from './task';
import s from './video.module.scss';

export type Preview = {
  id: string; track: Track; result?: Result; name: string; trigger: HTMLElement;
};
export type Overview = { info: AudioInfo; peaks: Peaks };
type SourceProps = {
  file: File; track: Track; clip?: Clip; editable: boolean; t: Translate;
  apply: (clip?: Clip) => void;
};

function Wave({ peaks }: { peaks: Peaks }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const paint = () => {
      const dpr = window.devicePixelRatio;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      drawPeaks(canvas.getContext('2d')!, peaks.to, peaks, canvas.clientWidth, dpr);
    };
    const resize = new ResizeObserver(paint);
    const appearance = new MutationObserver(paint);
    resize.observe(canvas);
    appearance.observe(document.documentElement, { attributes: true, attributeFilter: ['data-appearance'] });
    return () => { resize.disconnect(); appearance.disconnect(); };
  }, [peaks]);
  return <canvas ref={ref} className={s.wave} />;
}

function Player({ info, peaks, file, track, clip, editable, apply, t }: SourceProps & {
  info: AudioInfo; peaks?: Peaks;
}) {
  const [player] = useState(() => new Audition());
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [position, setPosition] = useState(clip?.start ?? 0);
  const [partial, setPartial] = useState(!!clip);
  const duration = info.frames / info.sampleRate;
  const [begin, setBegin] = useState(displayTime(clip?.start ?? 0));
  const [finish, setFinish] = useState(displayTime(clip?.end ?? duration));
  const start = partial ? parseTime(begin) : 0;
  const end = partial && finish !== displayTime(duration) ? parseTime(finish) : duration;
  const valid = extractionWindow(0, duration, info.sampleRate, { start, end });
  const range = valid ?? { start: 0, end: duration };
  const cursor = Math.max(range.start, Math.min(position, range.end));

  useEffect(() => () => player.dispose(), [player]);

  function pause() {
    player.stop();
    setPlaying(false);
  }

  function play() {
    const from = Math.round((cursor >= range.end ? range.start : cursor) * info.sampleRate);
    const to = Math.round(range.end * info.sampleRate);
    setPosition(from / info.sampleRate);
    setFailed(false);
    setPlaying(true);
    void player.play(info, to, (signal, samples) =>
      preview({ type: 'play', file, track, info, from, to }, signal, { samples }),
    frame => setPosition(frame / info.sampleRate), () => setPlaying(false), () => {
      setPlaying(false);
      setFailed(true);
    });
  }

  function change(next: Clip) {
    pause();
    setPartial(true);
    setBegin(displayTime(next.start));
    setFinish(displayTime(next.end));
    setPosition(next.start);
  }

  return <>
    {editable && <SegmentedControl label={t('video-to-audio.span')} value={partial} items={[
      { value: false, label: t('video-to-audio.full') }, { value: true, label: t('video-to-audio.excerpt') },
    ]} onValueChange={value => { pause(); setPartial(value); setPosition(0); }} />}
    <MediaRangeTimeline label={t('video-to-audio.timeline')} labels={{
      start: t('video-to-audio.start'), end: t('video-to-audio.end'),
      head: t('video-to-audio.playhead'), move: t('video-to-audio.move'),
    }} range={range} duration={duration} position={cursor} seekBounds={range}
      onSeek={value => { pause(); setPosition(value); }} onRangeChange={editable ? change : undefined}>
      {peaks && <Wave peaks={peaks} />}
    </MediaRangeTimeline>
    <div className={s.actions}>
      <Button disabled={!valid} onClick={playing ? pause : play}>
        {playing ? <PauseIcon /> : <PlayIcon />}{t(playing ? 'video-to-audio.pause' : 'video-to-audio.play')}
      </Button>
      <span>{displayTime(cursor)} / {displayTime(duration)}</span>
      {partial && valid && <span>{t('video-to-audio.length')} {displayTime(range.end - range.start)}</span>}
    </div>
    {failed && <p role="alert" className={s.error}>{t('video-to-audio.playFailed')}</p>}
    {editable && partial && <div className={s.times}>
      <TextField label={t('video-to-audio.start')} value={begin}
        onChange={v => { pause(); setBegin(v); setPosition(0); }} />
      <TextField label={t('video-to-audio.end')} value={finish}
        onChange={v => { pause(); setFinish(v); setPosition(0); }} />
    </div>}
    {!valid && <p role="alert" className={s.error}>{t('video-to-audio.clipError')}</p>}
    {editable && <Button variant="primary" disabled={!valid}
      onClick={() => apply(range.start === 0 && range.end === duration ? undefined : range)}>
      {t('video-to-audio.apply')}
    </Button>}
  </>;
}

function Source(props: SourceProps & { cache: WeakMap<Track, Overview> }) {
  const { cache, file, track, t } = props;
  const [info, setInfo] = useState(() => cache.get(track)?.info);
  const [peaks, setPeaks] = useState(() => cache.get(track)?.peaks);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (cache.has(track)) return;
    const job = new AbortController();
    let timing: AudioInfo;
    void preview({ type: 'overview', file, track }, job.signal, {
      progress: setProgress,
      timing: value => { timing = value; setInfo(value); },
    }).then(result => {
      if (job.signal.aborted) return;
      cache.set(track, { info: timing, peaks: result });
      setPeaks(result);
    }, () => { if (!job.signal.aborted) setFailed(true); });
    return () => job.abort();
  }, [file, track, cache]);

  return <>
    {info && <Player {...props} info={info} peaks={peaks} />}
    {failed ? <p role="alert" className={s.error}>{t('video-to-audio.waveFailed')}</p>
      : !peaks && <Progress density="compact" label={t('video-to-audio.wave')} value={Math.round(progress * 100)} />}
  </>;
}

function Output({ result, t }: { result: Result; t: Translate }) {
  const url = useBlobUrl(result.saved ?? result.blob);
  const ref = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const audio = ref.current!;
    return () => { audio.pause(); audio.removeAttribute('src'); audio.load(); };
  }, []);
  return <>
    <audio controls preload="metadata" ref={ref} src={url} onError={() => setFailed(true)} />
    {failed && <p className={s.error} role="alert">{t('video-to-audio.outputFailed')}</p>}
  </>;
}

export function AudioPreview({ current, close, cache, ...props }: SourceProps & {
  current: Preview; close: () => void; cache: WeakMap<Track, Overview>;
}) {
  const { result, name, trigger } = current;
  const { t, editable } = props;
  return <Dialog.Root open onOpenChange={value => { if (!value) close(); }}>
    <Dialog.Portal>
      <Dialog.Backdrop className={s.backdrop + ' ' + motion.backdrop} />
      <Dialog.Popup className={s.dialog + ' ' + motion.dialog} finalFocus={() => trigger}>
        <div className={s.header}>
          <Dialog.Title>{t(result ? 'video-to-audio.result' : editable ? 'video-to-audio.edit' : 'video-to-audio.listen')}</Dialog.Title>
          <Dialog.Close render={<IconButton label={t('general.close')} variant="ghost" className={controls.dialogClose}>
            <XIcon size={20} />
          </IconButton>} />
        </div>
        <Dialog.Description className={s.note}>{name}</Dialog.Description>
        {result ? <Output result={result} t={t} /> : <Source {...props} cache={cache} />}
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}
