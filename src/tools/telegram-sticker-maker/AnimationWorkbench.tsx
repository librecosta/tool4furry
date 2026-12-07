import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimationClient } from './animation-client';
import type { FrameStep } from './animation-media';
import { canEncodeRange, selectedRange } from './animation-spec';
import type { AnimationPreview, AnimationRequest } from './animation.worker';
import { AnimationTimeline } from './AnimationTimeline';
import { StickerCanvas, type StickerPreviewState } from './StickerCanvas';
import { stickerSettings, targetEffects } from './settings';
import { mediaKey, type StickerItem, type StickerSession, type StickerView } from './session';
import { usePreviewUrl } from './preview';
import type { Translate } from '../../i18n/runtime';
import type { CropRect } from '../image-resize-crop/geometry';
import s from './TelegramStickerMaker.module.scss';

export type AnimationView = { position: number; loop: boolean; zoom: number };

function VideoPlayback({ url, time, speed, playing }: { url: string; time: number; speed: number; playing: boolean }) {
  const element = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = element.current!;
    const sync = () => {
      const next = Math.max(0, Math.min(time, video.duration - .001));
      if (Number.isFinite(next) && Math.abs(video.currentTime - next) > (playing ? .12 : .015)) video.currentTime = next;
    };
    sync();
    video.addEventListener('loadedmetadata', sync, { once: true });
    return () => video.removeEventListener('loadedmetadata', sync);
  }, [url, time, playing]);
  useEffect(() => {
    const video = element.current!;
    video.playbackRate = speed;
    if (playing) void video.play().catch(() => {});
    else video.pause();
  }, [url, speed, playing]);
  return <video ref={element} muted playsInline preload="auto" src={url} data-sticker-video />;
}

export function AnimationWorkbench({ item, view, session, advanced, cropping, onCrop, onToggleCrop,
  saved, onPreviewChange, animation, onAnimationChange, t }: {
  item: StickerItem; view: StickerView; session: StickerSession; advanced: boolean; cropping: boolean;
  onCrop: (crop: CropRect) => void; onToggleCrop: () => void; saved?: StickerPreviewState;
  onPreviewChange: (state: StickerPreviewState) => void;
  animation?: AnimationView; onAnimationChange: (state: AnimationView) => void; t: Translate;
}) {
  const media = item.media!;
  const range = useMemo(() => selectedRange(media.duration, item.local.geometry.range), [media.duration, item.local.geometry.range]);
  const fields = useMemo(() => ({ ...view.global, ...item.local.fields }), [view.global, item.local.fields]);
  const { fps, speed, bitrate } = fields;
  const video = { fps, speed, bitrate };
  const composition = useMemo(() => targetEffects(stickerSettings(fields, item.local.geometry, view.target).composition, view.target),
    [fields, item.local.geometry, view.target]);
  const [position, setPosition] = useState(animation?.position ?? range.start);
  const [loop, setLoop] = useState(animation?.loop ?? true);
  const [zoom, setZoom] = useState(animation?.zoom ?? 1);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<StickerPreviewState['mode']>(saved?.mode ?? 'result');
  const [frame, setFrame] = useState<AnimationPreview>();
  const [thumbnails, setThumbnails] = useState<AnimationPreview[]>([]);
  const [windowRange, setWindowRange] = useState({ start: 0, width: 1 });
  const [step, setStep] = useState<{ direction: FrameStep; serial: number }>();
  const boundary = useRef<HTMLDivElement>(null);
  const [client] = useState(() => new AnimationClient());
  const queue = useRef(Promise.resolve());
  const current = useRef(position);
  current.current = position;
  const requestBase = useMemo(() => ({ kind: 'poster' as const, key: mediaKey(item), file: item.file }),
    [item.id, item.revision, item.file]);
  const lifetime = useRef<AbortController>(undefined);
  useEffect(() => {
    const controller = lifetime.current = new AbortController();
    return () => { controller.abort(); client.close(); };
  }, [client]);

  const output = item.output?.format === 'webm' ? item.output : undefined;
  const useComposition = !cropping && (mode === 'compositionPreview' || !output) &&
    item.issue !== 'foreground' && !canEncodeRange(range, video, media.duration);
  const showOriginalFrame = cropping || mode === 'original' || mode === 'compare' || useComposition || !output;
  const edit = useMemo(() => useComposition ? { range, target: view.target, composition } : undefined,
    [useComposition, range, view.target, composition]);
  const playback = useRef({ edit, playing, showOriginalFrame });
  playback.current = { edit, playing, showOriginalFrame };
  const update = (time: number) => { current.current = time; setPosition(time); };
  useEffect(() => {
    onAnimationChange({ position, loop, zoom });
  }, [position, loop, zoom, onAnimationChange]);

  useEffect(() => {
    if (!showOriginalFrame && !step) return;
    let latest = true;
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (!latest || !lifetime.current || lifetime.current.signal.aborted) return;
        const request: Extract<AnimationRequest, { kind: 'poster' }> = { ...requestBase, times: [position], step: step?.direction, edit };
        try {
          const { frames: [next] } = await client.run(request, lifetime.current.signal);
          const samePlayback = playing && playback.current.playing && playback.current.showOriginalFrame &&
            playback.current.edit === edit && !step;
          if ((!latest && !samePlayback) || !next) return;
          setFrame(next);
          if (step) {
            update(next.time);
            setStep(undefined);
          }
        } catch {
          if (latest && edit && lifetime.current && !lifetime.current.signal.aborted) {
            try {
              const { frames: [next] } = await client.run({ ...request, edit: undefined }, lifetime.current.signal);
              if (latest && next) { setFrame(next); if (step) { update(next.time); setStep(undefined); } }
            } catch { if (latest) setStep(undefined); }
          } else if (latest) setStep(undefined);
        }
      });
    }, playing || step ? 0 : 80);
    return () => { latest = false; clearTimeout(timer); };
  }, [client, requestBase, position, edit, showOriginalFrame, playing, step]);

  useEffect(() => {
    if (!advanced) return;
    let latest = true;
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (!latest || !lifetime.current || lifetime.current.signal.aborted) return;
        const start = Math.min(windowRange.start, 1 - 1 / zoom);
        const times = Array.from({ length: 8 }, (_, i) =>
          Math.min(media.duration - .001, media.duration * (start + (i + .5) * Math.min(windowRange.width, 1 / zoom) / 8)));
        try {
          const response = await client.run({ ...requestBase, times, thumb: true }, lifetime.current.signal);
          if (latest) setThumbnails(response.frames);
        } catch { if (latest) setThumbnails([]); }
      });
    }, 170);
    return () => { latest = false; clearTimeout(timer); };
  }, [advanced, client, media.duration, requestBase, windowRange, zoom]);

  useEffect(() => {
    if (current.current < range.start || current.current > range.end) update(range.start);
  }, [range]);

  useEffect(() => {
    if (!playing) return;
    const initial = Math.max(range.start, Math.min(current.current, range.end));
    const start = initial === range.end ? range.start : initial;
    const now = performance.now();
    let request = 0;
    let previous = -100;
    const tick = (stamp: number) => {
      const time = start + (stamp - now) * speed / 1000;
      if (time >= range.end && !loop) {
        update(range.end);
        setPlaying(false);
        return;
      }
      if (stamp - previous > 48) {
        update(range.start + (time - range.start) % (range.end - range.start));
        previous = stamp;
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, range, speed, loop]);

  useEffect(() => {
    const pause = () => { if (document.hidden) setPlaying(false); };
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) setPlaying(false); });
    if (boundary.current) observer.observe(boundary.current);
    document.addEventListener('visibilitychange', pause);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', pause); };
  }, []);

  const poster = usePreviewUrl(media.poster);
  const original = usePreviewUrl(frame?.image) ?? poster;
  const composed = usePreviewUrl(useComposition ? frame?.composed : undefined);
  const encoded = usePreviewUrl(output?.blob);
  const result = encoded && <VideoPlayback url={encoded} time={(position - range.start) / speed} speed={1} playing={playing} />;
  const preview = composed && <img src={composed} alt={t('telegram-sticker-maker.compositionPreview')} draggable={false} />;
  return <div ref={boundary} className={s.animationWorkbench}>
    {original && <StickerCanvas source={{ blob: media.poster, width: media.width, height: media.height }} original={original}
      animated={{ result, composition: preview, size: output ?? (frame?.width && frame.height ? { width: frame.width, height: frame.height } : undefined) }}
      crop={item.local.geometry.crop} cropping={cropping} onCrop={onCrop} onEndCrop={() => session.commitGesture()}
      onToggleCrop={onToggleCrop} saved={saved} advanced={advanced} t={t} onPreviewChange={state => {
        setMode(state.mode); onPreviewChange(state);
      }} />}
    <AnimationTimeline item={item} t={t} session={session} video={video} advanced={advanced} position={position} playing={playing}
      loop={loop} zoom={zoom} setZoom={setZoom} onScroll={(start, width) => setWindowRange({ start, width })} thumbnails={thumbnails}
      windowStart={windowRange.start}
      seek={time => { setPlaying(false); update(time); }} stepFrame={direction => {
        setPlaying(false);
        setStep(previous => ({ direction, serial: (previous?.serial ?? 0) + 1 }));
      }} toggle={() => setPlaying(value => !value)} setLoop={setLoop} />
  </div>;
}
