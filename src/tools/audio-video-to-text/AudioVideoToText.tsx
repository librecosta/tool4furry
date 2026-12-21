import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowsClockwiseIcon, CheckCircleIcon, FileAudioIcon, FileVideoIcon, StopIcon, TrashIcon, WaveformIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button, IconButton } from '../../ui/Button';
import { validateFiles } from '../../ui/file-constraints';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { Spinner } from '../../ui/Spinner';
import { SwitchField } from '../../ui/SwitchField';
import { useToast } from '../../ui/Toast';
import { Tooltip } from '../../ui/Tooltip';
import form from '../../workbench/form-tool-layout.module.scss';
import { MiB } from '../general/bounds';
import { Frame } from '../general/ui';
import { displayTime } from '../media/audio-timing';
import type { ToolProps } from '../types';
import { busy, initial, Session, type View } from './session';
import { Recording } from './Recording';
import { EmptyTranscript } from './Results';
import { visible } from './transcript';
import s from './transcription.module.scss';

const messages = {
  idle: 'audio-video-to-text.ready', reading: 'audio-video-to-text.reading', initializing: 'audio-video-to-text.initializing',
  silent: 'audio-video-to-text.silent', partial: 'audio-video-to-text.partial',
  done: 'audio-video-to-text.done', canceled: 'audio-video-to-text.canceled',
  unreadable: 'audio-video-to-text.unreadable', noAudio: 'audio-video-to-text.noAudio',
  unsupported: 'audio-video-to-text.unsupported', isolation: 'audio-video-to-text.isolation',
  download: 'audio-video-to-text.download', init: 'audio-video-to-text.init',
  decode: 'audio-video-to-text.decode', inference: 'audio-video-to-text.inference',
} as const;

const languages = ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'it', 'nl', 'pl', 'tr', 'id',
  'ar', 'hi', 'vi', 'th', 'uk', 'sv', 'da', 'fi', 'no', 'cs', 'el', 'hu', 'he', 'fa', 'ro', 'ca'];

const accept = 'audio/*,video/*,.mp3,.wav,.flac,.m4a,.aac,.ogg,.opus,.mp4,.m4v,.mov,.mkv,.mka,.webm';

function Source({ locale, file, duration, session, disabled }: {
  locale: Locale; file?: File; duration?: number; session: Session; disabled: boolean;
}) {
  const t = translator(locale);
  const picker = useRef<HTMLInputElement>(null);
  const { notify } = useToast();
  const issues = { type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.selectOneFileAtATime') };

  function receive(files: File[]) {
    if (disabled || !files.length) return;
    if (files.length !== 1) {
      notify({ type: 'error', title: issues.count });
      return;
    }
    const [candidate] = files;
    // Let the media reader identify files when the OS supplies no useful MIME type.
    const unknown = !candidate.type || candidate.type === 'application/octet-stream';
    const { accepted: [media], rejected } = validateFiles(files, { accept: unknown ? undefined : accept });
    if (rejected.length) notify({ type: 'error', title: issues[rejected[0].reason], description: candidate.name });
    else session.open(media);
  }

  if (!file) return <FileDropzone id="transcription-source" accept={accept} accent="lavender"
    label={t('audio-video-to-text.pick')} onFilesReceived={receive} issueMessages={issues} />;

  const Icon = file.type.startsWith('video/') || /\.(mp4|m4v|mov|mkv|webm)$/i.test(file.name) ? FileVideoIcon : FileAudioIcon;
  const size = file.size >= MiB ? (file.size / MiB).toFixed(2) + ' MiB' : (file.size / 1024).toFixed(1) + ' KiB';
  return <div className={s.source} onDragOver={event => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
  }} onDrop={event => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    receive(Array.from(event.dataTransfer.files));
  }}>
    <Icon size={24} aria-hidden />
    <div className={s.info}>
      <Tooltip content={file.name}><strong>{file.name}</strong></Tooltip>
      <small>{duration !== undefined && displayTime(duration) + ' · '}{size}</small>
    </div>
    <input ref={picker} id="transcription-source" type="file" accept={accept} hidden disabled={disabled}
      onChange={event => {
        receive(Array.from(event.currentTarget.files ?? []));
        event.currentTarget.value = '';
      }} />
    <div className={s.actions}>
      <Tooltip content={t('audio-video-to-text.replace')}>
        <IconButton label={t('audio-video-to-text.replace')} size="compact" variant="ghost" disabled={disabled}
          onClick={() => picker.current?.click()}><ArrowsClockwiseIcon size={18} /></IconButton>
      </Tooltip>
      <Tooltip content={t('audio-video-to-text.remove')}>
        <IconButton label={t('audio-video-to-text.remove')} size="compact" variant="ghost" disabled={disabled}
          onClick={() => session.remove()}><TrashIcon size={18} /></IconButton>
      </Tooltip>
    </div>
  </div>;
}

function Status({ locale, view, names }: { locale: Locale; view: View; names: Intl.DisplayNames }) {
  const t = translator(locale);
  const { error, detected, segments, fraction, loaded, total } = view;
  const status = view.inspecting ? 'reading' : view.status;
  if (status === 'error') return <InlineAlert tone="danger" announce="assertive">{t(messages[error!])}</InlineAlert>;
  const recognized = segments.some(segment => visible(segment.raw.text));
  const label = status === 'loading'
    ? t('audio-video-to-text.loading', { loaded: (loaded! / MiB).toFixed(1), total: (total! / MiB).toFixed(1) })
    : status === 'running' ? t('audio-video-to-text.running', { percent: Math.round(fraction * 100) })
    : status === 'done' && !recognized ? t('audio-video-to-text.silent')
    : t(messages[status]);

  return <footer className={s.status}>
    <div role="status" className={s.statusText}>
      {busy(view) && <Spinner size="compact" />}
      {status === 'done' && recognized && <CheckCircleIcon size={18} aria-hidden />}
      {label}
      {!view.inspecting && detected && <span className={s.detected}>{t('audio-video-to-text.detected', { language: names.of(detected) ?? detected })}</span>}
    </div>
    {busy(view) && <Progress density="compact" label={label} showLabel={false} showValue={false}
      value={status === 'loading' ? loaded : status === 'running' ? fraction : null}
      max={status === 'loading' ? total : 1} />}
  </footer>;
}

export default function AudioVideoToText({ locale }: ToolProps) {
  const t = translator(locale);
  const [view, setView] = useState(initial);
  const { notify } = useToast();
  const [session] = useState(() => new Session(setView, (file, error) => {
    notify({ type: 'error', title: t(messages[error]), description: file.name });
  }));
  useEffect(() => () => session.dispose(), [session]);
  const [advanced, setAdvanced] = useState(false);
  const { file, media, trackId, language, status, segments } = view;
  const source = file ?? view.inspecting;
  const track = media?.tracks.find(item => item.id === trackId);
  const names = useMemo(() => new Intl.DisplayNames(locale, { type: 'language' }), [locale]);
  const pending = busy(view);

  return <Frame locale={locale}>
    <ConfirmDialog open={!!view.replacement}
      title={t('audio-video-to-text.replaceTranscript')} description={t('audio-video-to-text.replaceWarning')}
      cancelLabel={t('audio-video-to-text.keepTranscript')} confirmLabel={t('audio-video-to-text.useTranscript')}
      onConfirm={() => session.resolveReplacement(true)}
      onOpenChange={open => { if (!open) session.resolveReplacement(false); }} />
    <div className={s.workspace}>
      <section className={form.settingsPanel} aria-label={t('audio-video-to-text.settings')}>
        <SegmentedControl label={t('ui-workbench.mode')} density="compact" layout="fill" className={s.mode}
          value={advanced} onValueChange={setAdvanced}
          items={[{ value: false, label: t('ui-workbench.quick') }, { value: true, label: t('ui-workbench.advanced') }]} />
        <Source locale={locale} file={source} session={session} disabled={pending}
          duration={track && track.frames / track.sampleRate} />
        {media && media.tracks.length > 1 && <SelectField label={t('audio-video-to-text.track')}
          value={String(trackId)} disabled={pending} onValueChange={value => session.selectTrack(Number(value))}
          options={media.tracks.map(track => ({
            value: String(track.id), label: ['#' + track.id, track.name, track.language !== 'und' && track.language,
              track.codec.toUpperCase(), displayTime(track.frames / track.sampleRate)].filter(Boolean).join(' · '),
          }))} />}
        <SelectField label={t('audio-video-to-text.language')} value={language}
          onValueChange={value => session.configure({ language: value })} disabled={pending}
          options={[{ value: 'auto', label: t('audio-video-to-text.auto') },
            ...languages.map(value => ({ value, label: names.of(value) ?? value }))]} />
        {advanced ? <SwitchField label={t('audio-video-to-text.enhance')} checked={view.enhance}
          disabled={pending} onCheckedChange={enhance => session.configure({ enhance })} />
          : view.enhance && <small className={s.enhanced}>{t('audio-video-to-text.enhanced')}</small>}
        {pending ? <Button onClick={() => session.cancel()}><StopIcon size={18} />{t('ui-workbench.cancel')}</Button>
          : <Button variant="primary" disabled={!media} onClick={() => session.start()}>
            <WaveformIcon size={18} />{t(status === 'idle' || !media ? 'audio-video-to-text.run' : 'audio-video-to-text.again')}
          </Button>}
      </section>
      <section className={s.results} aria-label={t('audio-video-to-text.results')} data-empty={!source || undefined}>
        {file && track ? <Recording key={view.sourceId + '-' + track.id} file={file} track={track} locale={locale}
          segments={segments} edited={view.edited} onEdit={session.edit} advanced={advanced} busy={pending} /> : <EmptyTranscript locale={locale} />}
        {(source || view.error) && <Status locale={locale} view={view} names={names} />}
      </section>
    </div>
  </Frame>;
}
