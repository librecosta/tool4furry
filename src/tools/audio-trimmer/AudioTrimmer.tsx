import { translator } from '../../i18n/runtime';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  DownloadSimpleIcon, MinusIcon, PauseIcon, PlayIcon, PlusIcon,
  RepeatIcon, SquareIcon, WaveformIcon,
} from '@phosphor-icons/react';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Button, IconButton } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import type { ToolProps } from '../types';
import { ErrorText, Frame, Picker, saveBlob } from '../general/ui';
import {
  audioAccept, estimatedBytes, filenameFor, inputBudget,
  makePlan, outputAt, sourceAt, type Encoding, type Mode,
} from './core';
import { displayTime, parseTime } from '../media/audio-timing';
import type { AudioError } from '../media/pcm';
import type { AudioTaskResults } from './protocol';
import { audioTask, AudioTaskError } from './task';
import { Audition } from '../media/audition';
import { Waveform } from './Waveform';
import { pickAudioFile, savePicker, writeAudioFile } from '../media/audio-file';
import { formats, blobBudget, type Format } from '../media/formats';
import { notice, mp3Source } from '../media/audio-licenses';
import s from './audio.module.scss';

const errors = {
  inputSize: "audio-trimmer.chooseANonEmptyAudioFileUp" as const,
  inputFormat: "audio-trimmer.noAudioTrackCouldBeDecodedTry" as const,
  channels: "audio-trimmer.chooseMonoOrStereoAudio" as const,
  decode: "audio-trimmer.couldNotReadTheAudioSegmentThe" as const,
  encode: "audio-trimmer.couldNotEncodeThisFormatTryWav" as const,
  outputSize: "audio-trimmer.theExportExceedsThe256MibIn" as const,
  write: "audio-trimmer.couldNotWriteTheSelectedFileCheck" as const,
  playback: "audio-trimmer.couldNotPlayThisSegmentTrySeeking" as const,
};

const sizeText = (bytes: number) => bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(2) + ' MiB'
  : (bytes / 1024).toFixed(1) + ' KiB';
const zoomSteps = [1, 2, 4, 8, 16, 32, 64, 128];
const formatKeys = Object.keys(formats) as Format[];
type Loaded = AudioTaskResults['analyze'] & { file: File };

export default function AudioTrimmer({ locale }: ToolProps) {
  const t = translator(locale);
  const [audio, setAudio] = useState<Loaded>();
  const [loading, setLoading] = useState<string>();
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [noticeText, setNoticeText] = useState('');
  const [readError, setReadError] = useState<string>();
  const [error, setError] = useState<AudioError>();
  const [mode, setMode] = useState<Mode>('keep');
  const [startText, setStart] = useState(''), [endText, setEnd] = useState('');
  const [fadeIn, setFadeIn] = useState('0'), [fadeOut, setFadeOut] = useState('0');
  const [format, setFormat] = useState<Format>('mp3'), [quality, setQuality] = useState(192);
  const [zoom, setZoom] = useState(0), [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false), [loop, setLoop] = useState(false), [volume, setVolume] = useState(0.8);
  const loadingJob = useRef<AbortController | undefined>(undefined);
  const exportJob = useRef<AbortController | undefined>(undefined);
  const playerRef = useRef<Audition | null>(null);
  const positionRef = useRef(0);
  const replace = useRef<HTMLInputElement>(null);
  const rangeErrorId = useId();
  const player = playerRef.current ??= new Audition();

  useEffect(() => () => {
    loadingJob.current?.abort();
    exportJob.current?.abort();
    player.dispose();
  }, [player]);

  const info = audio?.info;
  const duration = info ? info.frames / info.sampleRate : 0;
  const start = startText === displayTime(duration) ? duration : parseTime(startText);
  const end = endText === displayTime(duration) ? duration : parseTime(endText);
  const selection = useRef({ start: 0, end: 0 });
  if (start >= 0 && end > start && end <= duration) selection.current = { start, end };
  const planned = useMemo(() => info && makePlan(info, mode, start, end,
    parseTime(fadeIn), parseTime(fadeOut)), [info, mode, start, end, fadeIn, fadeOut]);
  const plan = planned?.plan;
  const planError = planned?.error === 'range' ? t("audio-trimmer.enterAValidStartAndEndAs")
    : planned?.error === 'empty' ? t("audio-trimmer.leaveAtLeastOneSampleOutsideThe")
    : planned?.error === 'fade' ? t("audio-trimmer.theCombinedFadesMustFitWithinThe") : undefined;
  const rate = audio?.capabilities[format]?.[quality];
  const encoding: Encoding | undefined = rate === undefined ? undefined : { format, bitrate: quality, sampleRate: rate };
  const estimate = info && plan && encoding ? estimatedBytes(plan, info, encoding) : undefined;
  const directSave = savePicker();
  const large = estimate !== undefined && estimate > blobBudget;

  function move(seconds: number) {
    positionRef.current = seconds;
    setPosition(seconds);
  }

  function pause() {
    player.stop();
    setPlaying(false);
  }

  function stop() {
    pause();
    move(info && plan ? sourceAt(plan, 0) / info.sampleRate : 0);
  }

  function cancelExport() {
    const job = exportJob.current;
    exportJob.current = undefined;
    job?.abort();
    setExporting(false);
  }

  function edit(update: () => void) {
    pause();
    cancelExport();
    setError(undefined);
    setNoticeText('');
    setReadError(undefined);
    update();
  }

  async function load(file: File) {
    edit(() => {});
    loadingJob.current?.abort();
    loadingJob.current = undefined;
    function reject(code: AudioError) {
      const reason = t(errors[code]);
      setReadError(audio ? t('general.replacementFailed', { reason }) : reason);
    }
    if (!file.size || file.size > inputBudget) {
      setLoading(undefined);
      reject('inputSize');
      return;
    }
    setLoading(file.name);
    setProgress(0);
    const job = loadingJob.current = new AbortController();
    try {
      const result = await audioTask({ type: 'analyze', file }, job.signal, {
        progress: value => { if (!job.signal.aborted) setProgress(value); },
      });
      if (job.signal.aborted) return;
      player.dispose();
      setAudio({ file, ...result });
      const seconds = result.info.frames / result.info.sampleRate;
      selection.current = { start: 0, end: seconds };
      move(0);
      setStart(displayTime(0));
      setEnd(displayTime(seconds));
      setFadeIn('0');
      setFadeOut('0');
      setMode('keep');
      setZoom(0);
      setFormat(result.capabilities.mp3 ? 'mp3' : 'wav');
      setQuality(result.capabilities.mp3 ? 192 : 0);
    } catch (failure) {
      if (!job.signal.aborted) reject(failure instanceof AudioTaskError ? failure.code : 'inputFormat');
    } finally {
      if (loadingJob.current === job) {
        loadingJob.current = undefined;
        setLoading(undefined);
      }
    }
  }

  function play(at = positionRef.current, looping = loop) {
    if (loadingJob.current || !audio || !info || !plan) return;
    const offset = outputAt(plan, Math.round(at * info.sampleRate));
    const from = offset === plan.frames ? 0 : offset;
    move(sourceAt(plan, from) / info.sampleRate);
    setPlaying(true);
    setError(undefined);
    void player.play(info, plan.frames, (signal, samples) =>
      audioTask({ type: 'play', file: audio.file, info, plan, from, loop: looping }, signal, { samples }),
      frame => move(sourceAt(plan, frame) / info.sampleRate),
      () => setPlaying(false), () => { setPlaying(false); setError('playback'); });
  }

  function seek(seconds: number) {
    if (playing) play(seconds);
    else move(seconds);
  }

  async function deliver() {
    if (loadingJob.current || !audio || !info || !plan || !encoding || (large && !directSave)) return;
    setReadError(undefined);
    const name = filenameFor(audio.file.name, format);
    cancelExport();
    setError(undefined);
    setNoticeText('');
    setProgress(0);
    setExporting(true);
    const job = exportJob.current = new AbortController();
    try {
      if (large) {
        const handle = await pickAudioFile(name, format);
        await writeAudioFile(handle, job.signal, async write => {
          await audioTask({ type: 'export', file: audio.file, info, plan, encoding, stream: true },
            job.signal, { progress: setProgress, write });
        });
      } else {
        const result = await audioTask({ type: 'export', file: audio.file, info, plan, encoding, stream: false },
          job.signal, { progress: setProgress });
        job.signal.throwIfAborted();
        if (!result?.size) throw new AudioTaskError('encode');
        saveBlob(result, name);
      }
      if (!job.signal.aborted) setNoticeText(t("audio-trimmer.audioExported"));
    } catch (failure) {
      if (!job.signal.aborted && !(failure instanceof DOMException && failure.name === 'AbortError'))
        setError(failure instanceof AudioTaskError ? failure.code : large ? 'write' : 'encode');
    } finally {
      if (exportJob.current === job) {
        exportJob.current = undefined;
        setExporting(false);
      }
    }
  }

  const qualityOptions = Object.keys(audio?.capabilities[format] ?? {})
    .filter(value => Number(value) !== 0)
    .map(value => ({ value, label: value + ' kbps' }));

  return <Frame locale={locale}>
    <div className={s.workspace} data-audio-trimmer>
      {!audio && !loading && <Picker locale={locale} multiple={false} accept={audioAccept} onFiles={files => void load(files[0])} />}
      {loading && <div className={s.loading} role="status">
        <span>{t("audio-trimmer.readingAudio")} · {loading}</span>
        <progress value={progress} max={1} aria-label={t("audio-trimmer.buildingWaveform")} />
        <Button size="sm" variant="ghost" onClick={() => {
          loadingJob.current?.abort();
          loadingJob.current = undefined;
          setLoading(undefined);
        }}>{t("audio-trimmer.cancel")}</Button>
      </div>}
      {audio && info && <>
        <div className={s.file}>
          <span className={s.fileIcon}><WaveformIcon size={25} weight="bold" aria-hidden /></span>
          <div className={s.fileText}>
            <strong title={audio.file.name}>{audio.file.name}</strong>
            <span>{displayTime(duration)} · {info.sampleRate / 1000} kHz · {info.channels === 2 ? t("audio-trimmer.stereo") : t("audio-trimmer.mono")} · {sizeText(audio.file.size)}</span>
          </div>
          <input hidden ref={replace} type="file" accept={audioAccept} aria-label={t("audio-trimmer.replaceAudio")} onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void load(file);
          }} />
          <Button size="sm" className={s.replace} onClick={() => replace.current?.click()}>{t("audio-trimmer.replaceFile")}</Button>
        </div>
        <ErrorText error={readError} />
        <section inert={!!loading} className={s.timeline} aria-label={t("audio-trimmer.audioTimeline")}>
          <div className={s.timelineHead}>
            <SegmentedControl label={t("audio-trimmer.trimMode")} value={mode}
              items={[{ value: 'keep', label: t("audio-trimmer.keepSelection") },
                { value: 'remove', label: t("audio-trimmer.removeSelection") }]}
              onValueChange={next => edit(() => setMode(next))} buttonFeedback />
            <div className={s.zoom}>
              <IconButton size="sm" variant="ghost" label={t("audio-trimmer.zoomOut")} disabled={!zoom}
                onClick={() => setZoom(zoom - 1)}><MinusIcon aria-hidden /></IconButton>
              <input type="range" min={0} max={zoomSteps.length - 1} value={zoom} onChange={e => setZoom(+e.target.value)}
                aria-label={t("audio-trimmer.waveformZoom")} aria-valuetext={zoomSteps[zoom] + '×'} />
              <IconButton size="sm" variant="ghost" label={t("audio-trimmer.zoomIn")} disabled={zoom === zoomSteps.length - 1}
                onClick={() => setZoom(zoom + 1)}><PlusIcon aria-hidden /></IconButton>
              {!!zoom && <Button size="sm" variant="ghost" onClick={() => setZoom(0)}>{t("audio-trimmer.fit")}</Button>}
            </div>
          </div>
          <Waveform file={audio.file} info={info} overview={audio.peaks} zoom={zoomSteps[zoom]}
            start={selection.current.start} end={selection.current.end} mode={mode} position={position}
            label={t("audio-trimmer.waveformPlayhead")} onSeek={seek} onError={() => setError('decode')}
            onSelect={(from, to) => edit(() => { setStart(displayTime(from)); setEnd(displayTime(to)); })} />
          <div className={s.transport}>
            <div className={s.transportControls}>
              <Tooltip content={playing ? t("audio-trimmer.pause") : t("audio-trimmer.play")}>
                <IconButton variant="primary" className={s.play} label={playing ? t("audio-trimmer.pause") : t("audio-trimmer.play")}
                  disabled={!plan} onClick={() => playing ? pause() : play()}>
                  {playing ? <PauseIcon weight="fill" aria-hidden /> : <PlayIcon weight="fill" aria-hidden />}
                </IconButton>
              </Tooltip>
              <Tooltip content={t("audio-trimmer.stop")}>
                <IconButton size="sm" variant="ghost" label={t("audio-trimmer.stop")} onClick={stop}>
                  <SquareIcon weight="fill" aria-hidden />
                </IconButton>
              </Tooltip>
              <Tooltip content={t("audio-trimmer.loopPreview")}>
                <IconButton size="sm" variant="ghost" label={t("audio-trimmer.loopPreview")} aria-pressed={loop} onClick={() => {
                  setLoop(!loop);
                  if (playing) play(positionRef.current, !loop);
                }}><RepeatIcon size={18} aria-hidden /></IconButton>
              </Tooltip>
              <span className={s.clock}>{displayTime(position)} <span>/ {displayTime(duration)}</span></span>
            </div>
            <div className={s.transportMeta}>
              <label className={s.volume}><span>{t("audio-trimmer.volume")}</span>
                <input type="range" min={0} max={1} step={0.01} value={volume}
                  onChange={event => { setVolume(+event.target.value); player.setVolume(+event.target.value); }} /></label>
              <div className={s.length}><span>{t("audio-trimmer.outputDuration")}</span>
                <strong data-output-duration>{plan ? displayTime(plan.frames / info.sampleRate) : '—'}</strong></div>
            </div>
          </div>
        </section>
        <div inert={!!loading} className={s.settings}>
          <section className={s.panel} aria-labelledby="audio-cut-title">
            <h2 id="audio-cut-title">{t("audio-trimmer.trimSettings")}</h2>
            <div className={s.fields}>
              <TextField label={t("audio-trimmer.start")} className={s.time} value={startText} placeholder="00:00.000"
                aria-describedby={planError ? rangeErrorId : undefined} onChange={value => edit(() => setStart(value))} />
              <TextField label={t("audio-trimmer.end")} className={s.time} value={endText} placeholder="00:00.000"
                aria-describedby={planError ? rangeErrorId : undefined} onChange={value => edit(() => setEnd(value))} />
              <TextField label={t("audio-trimmer.fadeInS")} className={s.time} value={fadeIn} inputMode="decimal"
                onChange={value => edit(() => setFadeIn(value))} />
              <TextField label={t("audio-trimmer.fadeOutS")} className={s.time} value={fadeOut} inputMode="decimal"
                onChange={value => edit(() => setFadeOut(value))} />
            </div>
            {planError && <p id={rangeErrorId} role="alert" className={s.error}>{planError}</p>}
          </section>
          <section className={s.panel} aria-labelledby="audio-export-title">
            <h2 id="audio-export-title">{t("audio-trimmer.exportAudio")}</h2>
            <div className={s.fields}>
              <SelectField label={t("audio-trimmer.format")} appearance="quiet" value={format} disabled={exporting}
                options={formatKeys.map(value => ({ value, label: value.toUpperCase(), disabled: !audio.capabilities[value] }))}
                onValueChange={value => edit(() => {
                  const next = value as Format;
                  const preferred = formats[next].defaultRate;
                  setQuality(audio.capabilities[next]?.[preferred] ? preferred : Number(Object.keys(audio.capabilities[next] ?? {})[0]));
                  setFormat(next);
                })} />
              {qualityOptions.length ? <SelectField label={t("audio-trimmer.bitrate")} appearance="quiet" disabled={exporting}
                value={String(quality)} options={qualityOptions} onValueChange={value => edit(() => setQuality(Number(value)))} />
                : <div className={s.encoding}><span>{t("audio-trimmer.encoding")}</span>
                  <strong>{format === 'wav' ? 'PCM16' : 'FLAC · 24-bit'}</strong></div>}
            </div>
            <p className={s.estimate}>{t("audio-trimmer.estimatedSize")} · {estimate === undefined ? '—' : sizeText(estimate)}</p>
            {rate !== undefined && rate !== info.sampleRate &&
              <p className={s.estimate}>{t("audio-trimmer.compatibleSampleRate")} · {rate / 1000} kHz</p>}
            {large && !directSave && <p className={s.error}>{t(errors.outputSize)}</p>}
            {exporting ? <div className={s.exporting} role="status">
              <progress value={progress} max={1} aria-label={t("audio-trimmer.exportProgress")} />
              <span>{Math.round(progress * 100)}%</span>
              <Button size="sm" variant="ghost" onClick={() => { cancelExport(); setNoticeText(t("audio-trimmer.exportCanceled")); }}>{t("audio-trimmer.cancel")}</Button>
            </div> : <Button className={s.export} variant="primary" disabled={!plan || !encoding || (large && !directSave)}
              onClick={() => void deliver()}><DownloadSimpleIcon size={19} aria-hidden />{t("audio-trimmer.exportAudio")}</Button>}
          </section>
        </div>
      </>}
      <ErrorText error={error ? t(errors[error]) : !audio ? readError : undefined} />
      {noticeText && <p className={s.estimate} role="status">{noticeText}</p>}
      <div className={s.legal}>
        <a className={s.license} href={notice} target="_blank" rel="noreferrer">{t("audio-trimmer.audioComponentLicenses")}</a>
        <a className={s.license} href={mp3Source} download="mp3-encoder-rebuild.tar.gz">{t("audio-trimmer.mp3SourceAndRebuildKit")}</a>
      </div>
    </div>
  </Frame>;
}
