import { useEffect, useRef, useState } from 'react';
import { DownloadSimpleIcon, MusicNotesIcon, XIcon } from '@phosphor-icons/react';
import { translator, type Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { FileTaskList, type FileTaskItem, type FileTaskStatus } from '../../ui/FileTaskList';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import WorkbenchShell from '../../workbench/WorkbenchShell';
import form from '../../workbench/form-tool-layout.module.scss';
import { saveBlob } from '../general/ui';
import zipNotice from '../general/fflate.NOTICE.txt?url';
import { packZip, ZipFailure } from '../image-converter/zip';
import { savePicker } from '../media/audio-file';
import { displayTime } from '../media/audio-timing';
import { blobBudget } from '../media/formats';
import { AudioPreview, type Overview, type Preview } from './AudioPreview';
import { mp3Source, notice } from '../media/audio-licenses';
import type { ToolProps } from '../types';
import { outputName, plan, type Issue, type Spec, type Track } from './core';
import { channelText, rateText, SettingsPanel } from './Settings';
import { Session, type View } from './session';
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
function describe(t: Translate, track: Track) {
  const time = Math.floor(track.duration / 60) + ':' + String(Math.floor(track.duration % 60)).padStart(2, '0');
  return [time, track.codec?.toUpperCase() ?? t('video-to-audio.unknown'), rateText(track.rate),
    channelText(t, track.channels)].join(' · ');
}

function outputFormat({ format, codec }: Spec) {
  if (format === 'ogg') return codec === 'vorbis' ? 'OGG / Vorbis' : 'OGG / Opus';
  if (format === 'm4a') return 'M4A / AAC';
  if (format === 'wav') return 'WAV / PCM 16-bit';
  return format.toUpperCase();
}

function list(view: View, session: Session, suffix: string, t: Translate, open: (preview: Preview) => void) {
  const editable = view.controls.mode === 'advanced' && view.controls.settings.format !== 'original';
  const direct = !!savePicker();
  const remaining = blobBudget - view.tasks.reduce((size, task) => size + (task.result?.blob?.size ?? 0), 0);
  const busy = view.running || view.tasks.some(task => task.status === 'validating');
  const used = new Set<string>();
  const entries: { name: string; blob: Blob }[] = [];
  let pending = false;
  const items = view.tasks.map((task): FileTaskItem => {
    const { file, result, track, media, id, status, progress, clip, stage } = task;
    const working = status === 'processing' || status === 'queued';
    const target = track && plan(track, view.controls.settings, view.caps!);
    const issue = task.error ?? (typeof target === 'string' ? target : undefined);
    const spec = result?.spec ?? (typeof target === 'string' ? undefined : target);
    const name = spec && outputName(file.name, suffix, spec.format, used);
    const actions: FileTaskItem['actions'][number][] = [];
    if (name && result?.blob) {
      const blob = result.blob;
      entries.push({ name, blob });
      actions.push({ kind: 'download', label: t('video-to-audio.download', { name }), onClick: () => saveBlob(blob, name) });
    } else if (spec && !result) pending = true;
    if (task.error || task.canceled) actions.push({ kind: 'retry', label: t('video-to-audio.retry', { name: file.name }),
      disabled: busy, onClick: () => session.run(id, task.saveAs && direct ? name : undefined) });
    actions.push({ kind: 'remove', disabled: !!stage, label: t('video-to-audio.remove', { name: file.name }), onClick: () => session.remove(id) });

    const picker = media && track && media.tracks.length > 1 && <SelectField appearance="quiet"
      disabled={!!stage} label={t('video-to-audio.track')} value={String(track.id)}
      options={media.tracks.map(a => ({
        value: String(a.id), label: [`#${a.id}`, a.name, a.language !== 'und' && a.language, a.codec?.toUpperCase(),
          channelText(t, a.channels), a.id === media.primary && t('video-to-audio.main')].filter(Boolean).join(' · '),
      }))} onValueChange={value => session.select(id, Number(value))} />;
    const seconds = clip ? clip.end - clip.start : track?.duration;
    const large = !result && seconds !== undefined && spec?.format === 'wav' && seconds * spec.rate * spec.channels * 2 > remaining;
    const details = (picker || issue || spec) && <div className={s.details}>
      {picker}
      {clip && <div className={s.actions}>
        <span>{t('video-to-audio.span')} · {displayTime(clip.start)} – {displayTime(clip.end)}</span>
        <Button size="compact" variant="ghost" disabled={working} onClick={() => session.setClip(id, track!.id)}>
          {t('video-to-audio.full')}
        </Button>
      </div>}
      {issue ? <span role="alert" className={s.error}>{t(issue === 'outputSize' && direct
        ? 'video-to-audio.directBudget' : errors[issue])}</span> : spec && <div className={s.output}>
        {result && <strong>{result.saved?.name ?? name}</strong>}
        <span>{[
          spec.original ? t('video-to-audio.original') : result && t('video-to-audio.converted'),
          outputFormat(spec), rateText(spec.rate), channelText(t, spec.channels),
          spec.bitrate > 0 && (spec.format === 'mp3' ? spec.bitrate + ' kbps'
            : t('video-to-audio.target', { rate: spec.bitrate })),
          result && spec.bitrate > 0 && spec.format !== 'mp3' && t('video-to-audio.average', { rate: result.averageKbps }),
          result && size((result.saved ?? result.blob).size),
        ].filter(Boolean).join(' · ')}</span>
      </div>}
      {large && !issue && !working && direct && <p className={s.note}>{t('video-to-audio.large')}</p>}
      <div className={s.actions}>
        {track?.decodable && <Button size="compact" disabled={view.running}
          onClick={e => open({ id, track, name: file.name, trigger: e.currentTarget })}>
          {t(editable ? 'video-to-audio.edit' : 'video-to-audio.listen')}
        </Button>}
        {result && track && <Button size="compact"
          onClick={e => open({ id, track, name: result.saved?.name ?? name!, result, trigger: e.currentTarget })}>
          {t('video-to-audio.result')}
        </Button>}
        {direct && !result && name && !working && <Button size="compact" disabled={busy}
          onClick={() => session.run(id, name)}>{t('video-to-audio.save')}</Button>}
        {working && !stage && <Button size="compact" onClick={() => session.cancel(id)}>
          {t('video-to-audio.stopItem')}
        </Button>}
      </div>
    </div>;
    return { id, name: file.name, metadata: size(file.size) + (track ? ' · ' + describe(t, track) : ''),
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
  const focused = preview && view?.tasks.find(task => task.id === preview.id && task.track === preview.track
    && (!preview.result || task.result === preview.result));
  const finishing = view?.tasks.some(task => !!task.stage);
  const inspecting = view?.tasks.some(task => task.status === 'validating');
  async function downloadZip() {
    if (!batch) return;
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
        {view?.running
          ? <Button variant="danger" onClick={() => session?.cancel()}><XIcon size={18} />{t('video-to-audio.cancel')}</Button>
          : <Button variant="primary" disabled={!batch?.pending || inspecting || packing} onClick={() => session?.run()}>
            <MusicNotesIcon size={18} />{t('video-to-audio.extract')}
          </Button>}
        {batch && batch.entries.length > 1 && <Button loading={packing} disabled={view?.running || inspecting}
          onClick={downloadZip}><DownloadSimpleIcon size={18} />{t('video-to-audio.zip', { count: batch.entries.length })}</Button>}
        {zipError && <p className={s.error} role="alert">{zipError}</p>}
        <p className={s.note}>{t('video-to-audio.budget')}</p>
        <div className={s.licenses}>
          <a href={notice} target="_blank" rel="noreferrer">{t('video-to-audio.notice')}</a>
          <a href={mp3Source} download="mp3-encoder-rebuild.tar.gz">{t('video-to-audio.rebuild')}</a>
          <a href={zipNotice} target="_blank" rel="noreferrer">fflate</a>
        </div>
      </section>
    </div>
    {preview && focused && session && view && <AudioPreview key={preview.id} current={preview} file={focused.file}
      cache={cache} track={preview.track} clip={focused.clip} t={t} close={() => open(undefined)}
      editable={view.controls.mode === 'advanced' && view.controls.settings.format !== 'original'}
      apply={clip => { session.setClip(preview.id, preview.track.id, clip); open(undefined); }} />}
  </WorkbenchShell>;
}
