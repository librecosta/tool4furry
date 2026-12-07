import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FrameStep } from './animation-media';
import { canEncodeRange, frameSchedule, outputDuration, selectedRange, type TimeRange, type VideoSettings } from './animation-spec';
import { beforeEnd, clampTime, compareSample, encodedSampleTime, toOutputTime, toSourceTime } from './animation-time';
import type { AnimationPreview, AnimationRequest } from './animation.worker';
import { AnimationPlayer, AnimationTimeline, type TimelineThumb } from './AnimationTimeline';
import { StickerCanvas, type StickerCanvasEditing, type StickerPreviewState } from './StickerCanvas';
import { stickerSettings, targetEffects } from './settings';
import { mediaKey, type StickerItem, type StickerSession, type StickerView } from './session';
import { useAnimationPosters } from './use-animation-posters';
import { usePreviewUrl } from './preview';
import type { Translate } from '../../i18n/runtime';
import s from './TelegramStickerMaker.module.scss';

export type AnimationView = { position: number; loop: boolean; zoom: number };
export type ClipDraft = { range: TimeRange; speed: number; changeRange: (range: TimeRange) => void };

type Picture = {
  original: string;
  result?: string;
  release: () => void;
  frame: AnimationPreview;
  requested: number;
  kind: 'source' | 'composition' | 'pair';
  encoded?: string;
};

async function preparePicture(frame: AnimationPreview) {
  const original = URL.createObjectURL(frame.image);
  const second = frame.pair?.image ?? frame.composed;
  const result = second && URL.createObjectURL(second);
  const urls = result ? [original, result] : [original];
  const release = () => urls.forEach(url => URL.revokeObjectURL(url));
  try {
    await Promise.all(urls.map(url => {
      const image = new Image();
      image.src = url;
      return image.decode();
    }));
    return { original, result, release };
  } catch (error) {
    release();
    throw error;
  }
}

export function AnimationWorkbench({ item, view, session, advanced, editing, draft, suspended, chooseClip,
  saved, onPreviewChange, animation, onAnimationChange, t }: {
  item: StickerItem; view: StickerView; session: StickerSession; advanced: boolean; editing?: StickerCanvasEditing;
  draft?: ClipDraft; suspended?: boolean; chooseClip?: () => void; saved?: StickerPreviewState; onPreviewChange?: (state: StickerPreviewState) => void;
  animation?: AnimationView; onAnimationChange?: (state: AnimationView) => void; t: Translate;
}) {
  const media = item.media!;
  const duration = media.duration;
  const storedRange = item.local.geometry.range;
  const range = useMemo(() => draft?.range ?? selectedRange(duration, storedRange), [draft?.range, duration, storedRange]);
  const { fps, speed: activeSpeed, bitrate } = { ...view.global, ...item.local.fields };
  const speed = draft?.speed ?? activeSpeed;
  const settings = useMemo<VideoSettings>(() => ({ fps, speed, bitrate }), [fps, speed, bitrate]);
  const [mode, setMode] = useState<StickerPreviewState['mode']>(saved?.mode ?? 'result');
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(animation?.loop ?? true);
  const [zoom, setZoom] = useState(advanced ? animation?.zoom ?? 1 : 1);
  const [position, setPosition] = useState(draft ? range.start : animation?.position ?? range.start);
  const [motionTime, setMotionTime] = useState<number>();
  const [step, setStep] = useState<FrameStep>();
  const [trimming, setTrimming] = useState(false);
  const [picture, setPicture] = useState<Picture>();
  const [thumbs, setThumbs] = useState<TimelineThumb[]>([]);
  const [windowStart, setWindowStart] = useState(0);
  const [hidden, setHidden] = useState(false);
  const boundary = useRef<HTMLDivElement>(null);
  const videoElement = useRef<HTMLVideoElement>(null);
  const playbackView = useRef({ position, loop, zoom });
  const epoch = useRef(0);
  const paused = hidden || !!suspended;
  const requests = useAnimationPosters(paused);
  const poster = usePreviewUrl(media.poster);
  const output = !draft && item.output?.format === 'webm' ? item.output : undefined;
  const encoded = usePreviewUrl(output?.blob);
  const limitation = canEncodeRange(range, settings, duration);
  const cropping = editing?.cropping ?? false;
  const sourceMode = !!draft || cropping || mode === 'original' || !!limitation;
  const sourceBounds = useMemo(() => selectedRange(duration), [duration]);
  const bounds = sourceMode ? sourceBounds : range;
  const playbackBounds = draft ? range : bounds;
  const native = !!encoded && !sourceMode && mode === 'result';
  const compose = !sourceMode && !trimming && !output && item.issue !== 'foreground';
  const edit = useMemo(() => {
    if (!compose) return undefined;
    const fields = { ...view.global, ...item.local.fields };
    const composition = stickerSettings(fields, item.local.geometry, view.target).composition;
    return { range, target: view.target, composition: targetEffects(composition, view.target) };
  }, [compose, item.local.fields, item.local.geometry, range, view.global, view.target]);
  const pairedOutput = !sourceMode && mode === 'compare' ? output : undefined;
  const context = useMemo(() => ({ edit, pairedOutput, range, settings, sourceMode, encoded }),
    [edit, pairedOutput, range, settings, sourceMode, encoded]);
  const latestContext = useRef(context);
  latestContext.current = context;
  const requestBase = useMemo(() => ({ kind: 'poster' as const, key: mediaKey(item), file: item.file }),
    [item.id, item.revision, item.file]);

  const update = useCallback((time: number) => {
    playbackView.current.position = time;
    setPosition(time);
  }, []);
  const stop = useCallback(() => {
    ++epoch.current;
    setPlaying(false);
    setMotionTime(undefined);
  }, []);
  const clipDuration = output?.duration ?? outputDuration(range, speed);
  // The transport reads the video clock without rendering the workbench on every frame.
  const readSourceTime = useCallback(() => {
    const video = videoElement.current;
    if (!video || video.seeking || video.readyState < 1) return;
    const time = toSourceTime(video.currentTime, range, speed);
    playbackView.current.position = time;
    return time;
  }, [range, speed]);
  const readOutputTime = useCallback(() => {
    const source = readSourceTime();
    if (source !== undefined) return Math.min(toOutputTime(source, range, speed), clipDuration);
  }, [range, speed, clipDuration, readSourceTime]);

  const seekVideo = (time: number) => {
    const video = videoElement.current;
    if (video && video.readyState >= 1) {
      const length = Math.min(video.duration, outputDuration(range, speed));
      const outputTime = toOutputTime(time, range, speed);
      const sample = compareSample(time, range, settings).output;
      const seekTime = sample === 0 ? outputTime : Math.max(outputTime, encodedSampleTime(sample));
      video.currentTime = beforeEnd(seekTime, { start: 0, end: length });
    }
  };
  const seek = (time: number) => {
    const next = clampTime(time, bounds);
    // A seek control can repeat its last value on release while the preview is still decoding.
    if (!playing && !step && next === playbackView.current.position) return;
    stop();
    setStep(undefined);
    update(next);
    if (native) {
      videoElement.current?.pause();
      seekVideo(next);
    }
  };
  const selectMode = (next: StickerPreviewState['mode']) => {
    if (next === mode) return;
    stop();
    setStep(undefined);
    setMode(next);
    const time = (native ? readSourceTime() : undefined) ?? playbackView.current.position;
    update(clampTime(time, next === 'original' ? sourceBounds : range));
  };
  const toggle = () => {
    if (playing) {
      if (native) update(readSourceTime() ?? playbackView.current.position);
      stop();
      return;
    }
    ++epoch.current;
    setStep(undefined);
    const start = playbackView.current.position >= playbackBounds.end ? playbackBounds.start : clampTime(playbackView.current.position, playbackBounds);
    update(start);
    if (native && start === range.start) seekVideo(start);
    setMotionTime(start);
    setPlaying(true);
  };

  useEffect(() => {
    stop();
    update(clampTime(playbackView.current.position, bounds));
  }, [bounds, cropping, paused, speed, stop, update]);
  useEffect(() => {
    playbackView.current.loop = loop;
    playbackView.current.zoom = zoom;
    onAnimationChange?.(playbackView.current);
  }, [loop, zoom, onAnimationChange]);
  useEffect(() => () => picture?.release(), [picture]);

  useEffect(() => {
    let intersecting = true;
    const visibility = () => setHidden(document.hidden || !intersecting);
    const observer = new IntersectionObserver(([entry]) => { intersecting = entry.isIntersecting; visibility(); });
    if (boundary.current) observer.observe(boundary.current);
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, []);

  // In Result the video owns time. It is only sought on explicit navigation or when mounted.
  useEffect(() => {
    const video = videoElement.current;
    if (!native || !video) return;
    let active = true;
    if (playing && !paused) void video.play().catch(() => { if (active) stop(); });
    else video.pause();
    return () => { active = false; video.pause(); };
  }, [native, encoded, paused, playing, stop]);

  // Original and Compare publish the last completed frame or pair. A slow decoder drops
  // intermediate requests while the clock advances instead of queuing every animation tick.
  useEffect(() => {
    if (!playing || native || paused) return;
    const start = clampTime(playbackView.current.position, playbackBounds);
    const now = performance.now();
    let raf = 0;
    let previous = now;
    const tick = (stamp: number) => {
      const length = playbackBounds.end - playbackBounds.start;
      const time = start + (stamp - now) * speed / 1000;
      if (time >= playbackBounds.end && !loop) { setMotionTime(playbackBounds.end); return; }
      if (stamp - previous >= 64) {
        setMotionTime(playbackBounds.start + (time - playbackBounds.start) % length);
        previous = stamp;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, native, paused, playbackBounds, speed, loop]);

  const requested = playing && !native && motionTime !== undefined ? motionTime : position;
  useEffect(() => {
    if (native || paused) return;
    const token = epoch.current;
    let latest = true;
    const accepts = () => token === epoch.current && latestContext.current === context && (latest || (playing && !step));
    const time = clampTime(requested, bounds);
    const sample = pairedOutput && encoded ? compareSample(time, range, settings) : undefined;
    const config: Extract<AnimationRequest, { kind: 'poster' }> = {
      ...requestBase, times: [sample?.source ?? beforeEnd(time, bounds)], step, edit,
      pair: sample && pairedOutput && encoded ? { key: encoded, blob: pairedOutput.blob, time: sample.output } : undefined,
    };
    requests.picture(async (client, signal) => {
      if (!accepts()) return;
      let frame: AnimationPreview;
      try {
        ({ frames: [frame] } = await client.run(config, signal));
      } catch (error) {
        if (!edit || !accepts() || signal.aborted) throw error;
        ({ frames: [frame] } = await client.run({ ...config, edit: undefined }, signal));
      }
      if (!frame || !accepts() || signal.aborted) return;
      const urls = await preparePicture(frame);
      if (!accepts() || signal.aborted) { urls.release(); return; }
      const kind = frame.pair ? 'pair' : frame.composed ? 'composition' : 'source';
      setPicture({ ...urls, frame, requested: time, kind, encoded });
      if (step) {
        setStep(undefined);
        update(clampTime(frame.time, bounds));
      } else if (playing) update(time);
      if (time === playbackBounds.end && playing && !loop) stop();
    });
    return () => {
      latest = false;
      requests.picture(undefined);
    };
  }, [bounds, context, edit, encoded, loop, native, pairedOutput, paused, playbackBounds.end, playing, range, requested, requestBase, requests, settings, step, stop, update]);

  const showTrack = advanced || !!draft;
  const columns = 8 * zoom;
  const firstThumb = Math.min(columns - 8, Math.floor(windowStart * columns));
  const lastThumb = Math.min(columns, firstThumb + (zoom === 1 ? 8 : 9));
  const thumbnailCache = useRef({ columns, values: new Map<number, TimelineThumb>() });
  useEffect(() => {
    if (!showTrack || paused) return;
    let latest = true;
    if (thumbnailCache.current.columns !== columns) thumbnailCache.current = { columns, values: new Map() };
    const cache = thumbnailCache.current.values;
    for (const index of cache.keys()) if (index < firstThumb || index >= lastThumb) cache.delete(index);
    setThumbs([...cache.values()]);
    const indexes = Array.from({ length: lastThumb - firstThumb }, (_, i) => firstThumb + i).filter(index => !cache.has(index));
    const next = () => {
      const index = indexes.shift();
      if (!latest || index === undefined) return;
      requests.thumbnails(async (client, signal) => {
        if (!latest) return;
        try {
          const { frames: [frame] } = await client.run({ ...requestBase, times: [(index + .5) / columns * duration], thumb: true }, signal);
          if (latest && frame) {
            cache.set(index, { index, image: frame.image });
            setThumbs([...cache.values()]);
          }
        } finally { next(); }
      });
    };
    next();
    return () => { latest = false; requests.thumbnails(undefined); };
  }, [columns, duration, firstThumb, lastThumb, paused, requestBase, requests, showTrack]);

  const changeRange = (next: TimeRange, live?: boolean) => {
    stop();
    if (draft) draft.changeRange(next);
    else session.setRange(item.id, next.start === 0 && next.end === duration ? undefined : next, undefined, live);
  };
  const seekFrame = (direction: FrameStep) => {
    stop();
    if (sourceMode) { setStep(direction); return; }
    const schedule = frameSchedule(outputDuration(range, speed), fps);
    if (!schedule.length) return;
    const slot = Math.min(schedule.length - 1, Math.floor(toOutputTime(playbackView.current.position, range, speed) * fps + 1e-7));
    const index = direction === 'first' ? 0 : direction === 'last' ? schedule.length - 1
      : Math.max(0, Math.min(schedule.length - 1, slot + (direction === 'next' ? 1 : -1)));
    seek(toSourceTime(schedule[index].time, range, speed));
  };

  const now = clampTime(position, bounds);
  const comparison = !sourceMode && mode === 'compare';
  const pair = comparison && picture?.kind === 'pair' && picture.encoded === encoded ? picture : undefined;
  const composition = !sourceMode && !trimming && picture?.kind === 'composition' ? picture : undefined;
  const pairedPicture = pair ?? (comparison ? composition : undefined);
  const original = (comparison ? pairedPicture?.original : picture?.original) ?? poster;
  const result = native && encoded ? <video key={encoded} ref={videoElement} muted playsInline preload="auto" src={encoded}
    loop={loop} data-sticker-video onLoadedMetadata={() => seekVideo(playbackView.current.position)}
    onEnded={() => { update(range.end); stop(); }}
    onError={() => { update(playbackView.current.position); stop(); }} /> : pairedPicture?.result && <img src={pairedPicture.result} alt={t('telegram-sticker-maker.result')} draggable={false} />;
  const preview = composition?.result && <img src={composition.result} alt={t('telegram-sticker-maker.result')} draggable={false} />;
  const previewSize = output || (composition?.frame.width && composition.frame.height
    ? { width: composition.frame.width, height: composition.frame.height } : undefined);
  const waitingForPair = !!pairedOutput && (!pair || (!playing && pair.requested !== now));
  const updating = !sourceMode && (!native && (waitingForPair || !composition && compose) ||
    item.state === 'processing' || item.state === 'queued');
  const positionOutput = toOutputTime(now, range, speed);
  const playback = { t, playing: playing && !paused, loop, toggle, setLoop };

  return <div ref={boundary} className={s.animationWorkbench} data-animation-preview data-requested-time={picture?.requested}
    data-source-frame={picture?.frame.time} data-result-frame={pair?.frame.pair?.time}>
    {original && <StickerCanvas source={{ blob: media.poster, width: media.width, height: media.height }} original={original}
      animated={{ result, composition: preview, size: previewSize, available: !!encoded || !!composition }}
      editing={editing} updating={updating} saved={saved} selectedPreview={sourceMode ? 'original' : mode}
      onSelectPreview={selectMode} sourceOnly={!!draft} t={t}
      onPreviewChange={onPreviewChange && (state => onPreviewChange({ ...state, mode }))} />}
    {showTrack ? <AnimationTimeline {...playback} range={range} duration={duration} changeRange={changeRange}
      startRange={() => {
        if (native) update(readSourceTime() ?? playbackView.current.position);
        stop();
        setTrimming(true);
      }} finishRange={() => { setTrimming(false); if (!draft) session.commitGesture(); }}
      position={now} bounds={bounds} readClock={native ? readSourceTime : undefined}
      thumbnails={thumbs} thumbnailCount={columns} zoom={zoom} setZoom={advanced ? setZoom : undefined}
      scroll={setWindowStart} seek={seek} stepFrame={advanced ? seekFrame : undefined} />
      : <AnimationPlayer {...playback} position={sourceMode ? now : Math.min(positionOutput, clipDuration)}
        duration={sourceMode ? duration : clipDuration} readClock={native ? readOutputTime : undefined}
        seek={time => seek(sourceMode ? time : toSourceTime(time, range, speed))} source={sourceMode} chooseClip={chooseClip} />}
  </div>;
}
