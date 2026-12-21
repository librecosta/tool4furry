import { useEffect, useRef, useState } from 'react';
import { ArrowCounterClockwiseIcon, DownloadSimpleIcon, MusicNotesIcon, XIcon } from '@phosphor-icons/react';
import { translator, type Translate } from '../../i18n/runtime';
import { Button, IconButton, type ButtonProps } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { FileTaskList, type FileTaskItem, type FileTaskStatus } from '../../ui/FileTaskList';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { Tooltip } from '../../ui/Tooltip';
import WorkbenchShell from '../../workbench/WorkbenchShell';
import form from '../../workbench/form-tool-layout.module.scss';
import { saveBlob } from '../general/ui';
import zipNotice from '../general/fflate.NOTICE.txt?url';
import { packZip, ZipFailure } from '../image-converter/zip';
import { savePicker } from '../media/audio-file';
import { displayTime } from '../media/audio-timing';
import { AudioPreview, type Overview, type Preview } from './AudioPreview';
import { mp3Source, notice } from '../media/audio-licenses';
import type { ToolProps } from '../types';
import { outputName, plan, type Issue, type Spec, type Track } from './core';
import { channelText, rateText, SettingsPanel } from './Settings';
import { activeClip, Session, type View } from './session';
import s from './video.module.scss';

const accept = '.mp4,.m4v,.mov,.mkv,.webm,.ts,.mts,.m2ts,video/mp4,video/quicktime,video/webm,video/x-matroska,video/mp2t';
const errors = {
  clip: 'video-to-audio.clipError', write: 'video-to-audio.write', savedInvalid: 'video-to-audio.savedInvalid',
  inputSize: 'video-to-audio.inputSize', invalid: 'video-to-audio.invalid', unsupported: 'video-to-audio.unsupported',
  noTrack: 'video-to-audio.noTrack', copy: 'video-to-audio.copy', decode: 'video-to-audio.decode',
  channels: 'video-to-audio.incompatible', encode: 'video-to-audio.encode', outputSize: 'video-to-audio.outputSize',
  invalidOutput: 'video-to-audio.invalidOutput', worker: 'video-to-audio.worker',
} as const satisfies Record<Issue, string>;
const statuses = {
  validating: 'video-to-audio.load', idle: 'video-to-audio.idle', processing: 'video-to-audio.processing',
  queued: 'video-to-audio.queued', ready: 'video-to-audio.ready', stale: 'video-to-audio.stale', error: 'video-to-audio.error',
} as const satisfies Record<FileTaskStatus, string>;

const size = (bytes: number) => bytes >= 1024 ** 2 ? (bytes / 1024 ** 2).toFixed(2) + ' MiB' : (bytes / 1024).toFixed(1) + ' KiB';
function durationText(seconds: number) {
  const whole = Math.round(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function outputFormat({ format, codec }: Spec) {
  if (format === 'ogg') return codec === 'vorbis' ? 'OGG / Vorbis' : 'OGG / Opus';
  if (format === 'm4a') return 'M4A / AAC';
  if (format === 'wav') return 'WAV / PCM 16-bit';
  return format.toUpperCase();
}

function list(view: View, session: Session, suffix: string, t: Translate, open: (preview: Preview) => void) {
  const direct = !!savePicker();
  const busy = view.running || view.tasks.some(task => task.status === 'validating');
  const used = new Set<string>();
  const entries: { name: string; blob: Blob }[] = [];
  let pending = false;
  const items = view.tasks.map((task): FileTaskItem => {
    const { file, result, track, media, id, status, progress, stage } = task;
    const clip = activeClip(task, view.controls.settings.format);
    const working = status === 'processing' || status === 'queued';
    const target = track && plan(track, view.controls.settings, view.caps!);
    const issue = task.error ?? (typeof target === 'string' ? target : undefined);
    const spec = result?.spec ?? (typeof target === 'string' ? undefined : target);
    const name = spec && outputName(file.name, suffix, spec.format, used);
    const displayName = result && name ? result.saved?.name ?? name : file.name;
    const actions: FileTaskItem['actions'][number][] = [];
    if (track?.decodable) actions.push({
      kind: 'listen', label: t(view.controls.settings.format === 'original' ? 'video-to-audio.listen' : 'video-to-audio.edit'),
      disabled: view.running, onClick: event => open({ id, track, trigger: event.currentTarget }),
    });
    if (clip && track) actions.push({ kind: 'restore', label: t('video-to-audio.full'), disabled: working,
      onClick: () => session.setClip(id, track.id) });
    if (name && result?.blob) {
      const blob = result.blob;
      entries.push({ name, blob });
      actions.push({ kind: 'download', label: t('video-to-audio.download', { name }), onClick: () => saveBlob(blob, name) });
    } else if (spec && !result) pending = true;
    if (direct && !result && name && !working && !task.saveAs) actions.push({
      kind: 'save', label: t('video-to-audio.save'), disabled: busy, onClick: () => session.run(id, name),
    });
    if (working && !stage) actions.push({
      kind: 'cancel', label: t('video-to-audio.stopItem'), onClick: () => session.cancel(id),
    });
    if (task.error || task.canceled) actions.push({ kind: 'retry', label: t('video-to-audio.retry', { name: file.name }),
      disabled: busy, onClick: () => session.run(id, task.saveAs && direct ? name : undefined) });
    actions.push({ kind: 'remove', disabled: !!stage, label: t('video-to-audio.remove', { name: displayName }), onClick: () => session.remove(id) });

    const picker = media && track && media.tracks.length > 1 && <SelectField appearance="quiet"
      disabled={!!stage} label={t('video-to-audio.track')} value={String(track.id)}
      options={media.tracks.map(a => ({
        value: String(a.id), label: [`#${a.id}`, a.name, a.language !== 'und' && a.language, a.codec?.toUpperCase(),
          channelText(t, a.channels), a.id === media.primary && t('video-to-audio.main')].filter(Boolean).join(' · '),
      }))} onValueChange={value => session.select(id, Number(value))} />;
    const details = (picker || issue) && <div className={s.details}>
      {picker}
      {issue && <span role="alert" className={s.error}>{t(issue === 'outputSize' && direct
        ? 'video-to-audio.directBudget' : errors[issue])}</span>}
    </div>;

    const codec = track?.codec?.toUpperCase() ?? t('video-to-audio.unknown');
    const source = [size(file.size), track && durationText(track.duration), track && codec,
      track && rateText(track.rate), track && channelText(t, track.channels)].filter(Boolean).join(' · ');
    const change = (from: string, to: string) => result || from === to ? to : from + ' → ' + to;
    const summary = spec && track ? [
      !result && size(file.size),
      clip ? displayTime(clip.start) + ' – ' + displayTime(clip.end) : durationText(result?.duration ?? track.duration),
      spec.original ? outputFormat(spec) : change(codec, outputFormat(spec)),
      change(rateText(track.rate), rateText(spec.rate)),
      change(channelText(t, track.channels), channelText(t, spec.channels)),
      spec.bitrate > 0 && (spec.format === 'mp3' ? spec.bitrate + ' kbps' : t('video-to-audio.target', { rate: spec.bitrate })),
      result && size((result.saved ?? result.blob).size),
    ].filter(Boolean).join(' · ') : source;
    const average = result && spec?.bitrate && spec.format !== 'mp3'
      ? t('video-to-audio.average', { rate: result.averageKbps }) : undefined;
    return { id, name: displayName,
      metadata: <span title={[file.name, source, average].filter(Boolean).join('\n')}>{summary}</span>,
      details, progress, actions, status: issue ? 'error' : status,
      statusLabel: task.canceled ? t('video-to-audio.canceled') : result?.saved ? t('video-to-audio.saved')
        : stage ? t(stage === 'closing' ? 'video-to-audio.closing' : 'video-to-audio.verifying')
        : issue && !task.error ? t('video-to-audio.unavailable') :
        t(statuses[status]) + (status === 'processing' ? ` ${Math.round((progress ?? 0) * 100)}%` : '') };
  });
  return { items, entries, pending };
}

export default function VideoToAudio({ locale }: ToolProps) {
  const t = translator(locale);
  const [view, setView] = useState<View>();
  const [session, setSession] = useState<Session>();
  const [suffix, setSuffix] = useState('');
  const [preview, open] = useState<Preview>();
  const [cache] = useState(() => new WeakMap<Track, Overview>());
  const [packing, setPacking] = useState(false);
  const [zipError, setZipError] = useState<string>();
  const zipJob = useRef<AbortController>(undefined);
  useEffect(() => {
    const current = new Session(setView);
    setSession(current);
    void current.start();
    return () => current.dispose();
  }, []);
  useEffect(() => {
    setZipError(undefined);
    return () => zipJob.current?.abort();
  }, [view?.tasks, suffix]);

  const hasFiles = !!view?.tasks.length;
  const label = t('video-to-audio.settings');
  const batch = session && view && list(view, session, suffix, t, open);
  const focused = preview && view?.tasks.find(task => task.id === preview.id && task.track === preview.track);
  const finishing = view?.tasks.some(task => !!task.stage);
  const inspecting = view?.tasks.some(task => task.status === 'validating');
  const count = batch?.entries.length ?? 0;
  const downloadLabel = count > 1 ? t('video-to-audio.zip', { count }) : t('video-to-audio.downloadAudio');
  const runLabel = t(view?.running ? 'video-to-audio.cancel' : 'video-to-audio.extract');
  const runIcon = view?.running ? <XIcon size={20} /> : <MusicNotesIcon size={20} />;
  const runProps = {
    variant: view?.running ? 'danger' : 'primary',
    disabled: !view?.running && (!batch?.pending || inspecting || packing),
    onClick: () => view?.running ? session?.cancel() : session?.run(),
  } satisfies ButtonProps;
  const downloadProps = {
    loading: packing, disabled: !count || view?.running || inspecting, onClick: downloadResults,
  };

  async function downloadResults() {
    if (!batch || !count) return;
    if (count === 1) {
      const [entry] = batch.entries;
      saveBlob(entry.blob, entry.name);
      return;
    }
    const job = zipJob.current = new AbortController();
    setPacking(true);
    setZipError(undefined);
    try {
      const blob = await packZip(batch.entries, job.signal);
      if (!job.signal.aborted) saveBlob(blob, 'audio.zip');
    } catch (e) {
      if (!job.signal.aborted) setZipError(e instanceof ZipFailure && e.code === 'budget'
        ? t('video-to-audio.zipLimit') : t('video-to-audio.zipError'));
    } finally {
      setPacking(false);
      zipJob.current = undefined;
    }
  }
  return <WorkbenchShell mode="form" formWidth="wide" labels={{
    parameters: label, close: t('general.close'), showParameters: label, hideParameters: label,
    showTools: label, hideTools: label, main: label, toolbar: label,
  }}>
    <link rel="license" href={notice} />
    <link rel="related" type="application/gzip" href={mp3Source} />
    <link rel="license" href={zipNotice} />
    <div className={[form.container, form.columns, form.expanded].join(' ')}>
      <section className={hasFiles ? form.fileWorkspace : [form.fileWorkspace, s.empty].join(' ')} aria-label={t('video-to-audio.files')}>
        <FileDropzone id="video-source" multiple accept={accept} appearance={hasFiles ? 'compact' : 'expanded'}
          label={hasFiles ? t('video-to-audio.add') : t('video-to-audio.pick')}
          hint={hasFiles ? undefined : t('video-to-audio.hint')} disabled={!session || !!view?.failed}
          issueMessages={{ type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.tooManyFiles') }}
          onFilesReceived={files => session?.add(files)} />
        {hasFiles && batch && <FileTaskList label={t('video-to-audio.files')} items={batch.items} />}
      </section>
      <section className={form.settingsPanel} aria-label={label} inert={finishing}>
        <div className={form.settingsHeader}>
          <h2 className={form.settingsTitle}>{label}</h2>
          <SegmentedControl label={t('video-to-audio.mode')} density="compact"
            value={view?.controls.mode ?? 'quick'} disabled={!view?.caps}
            items={[{ value: 'quick', label: t('video-to-audio.quick') }, { value: 'advanced', label: t('video-to-audio.advanced') }]}
            onValueChange={mode => session?.mode(mode)} />
        </div>
        {view?.failed && <>
          <p role="alert" className={s.error}>{t('video-to-audio.worker')}</p>
          <Button onClick={() => session?.start()}>{t('video-to-audio.retryLoad')}</Button>
        </>}
        {view?.caps && session && <SettingsPanel t={t} view={view} session={session} suffix={suffix} setSuffix={setSuffix} />}
        {view?.controls.mode === 'advanced' && session ? <div className={form.actions}>
          <Tooltip content={t('general.resetSettings')}>
            <IconButton label={t('general.resetSettings')} className={form.action}
              onClick={() => { setSuffix(''); session.restoreSettings(); }}>
              <ArrowCounterClockwiseIcon size={20} />
            </IconButton>
          </Tooltip>
          <Tooltip content={runLabel}>
            <IconButton label={runLabel} className={form.action} {...runProps}>{runIcon}</IconButton>
          </Tooltip>
          <Tooltip content={downloadLabel}>
            <IconButton label={downloadLabel} className={form.action} {...downloadProps}>
              <DownloadSimpleIcon size={20} />
            </IconButton>
          </Tooltip>
        </div> : <>
          <Button {...runProps}>{runIcon}{runLabel}</Button>
          {count > 1 && <Button {...downloadProps}><DownloadSimpleIcon size={18} />{downloadLabel}</Button>}
        </>}
        {zipError && <p className={s.error} role="alert">{zipError}</p>}
      </section>
    </div>
    {preview && focused && session && view && <AudioPreview key={preview.id} current={preview} file={focused.file}
      cache={cache} track={preview.track} clip={activeClip(focused, view.controls.settings.format)} t={t} close={() => open(undefined)}
      editable={view.controls.settings.format !== 'original'}
      apply={clip => { session.setClip(preview.id, preview.track.id, clip); open(undefined); }} />}
  </WorkbenchShell>;
}
