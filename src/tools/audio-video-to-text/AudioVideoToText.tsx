import { useEffect, useMemo, useState } from 'react';
import { translator } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SwitchField } from '../../ui/SwitchField';
import { SelectField } from '../../ui/SelectField';
import form from '../../workbench/form-tool-layout.module.scss';
import { Frame } from '../general/ui';
import { displayTime } from '../media/audio-timing';
import type { ToolProps } from '../types';
import { busy, initial, Session } from './session';
import { Recording } from './Recording';
import { visible } from './transcript';
import s from './transcription.module.scss';

const messages = {
  reading: 'audio-video-to-text.reading', initializing: 'audio-video-to-text.initializing',
  done: 'audio-video-to-text.done', canceled: 'audio-video-to-text.canceled',
  unreadable: 'audio-video-to-text.unreadable', noAudio: 'audio-video-to-text.noAudio',
  unsupported: 'audio-video-to-text.unsupported', isolation: 'audio-video-to-text.isolation',
  download: 'audio-video-to-text.download', init: 'audio-video-to-text.init',
  decode: 'audio-video-to-text.decode', inference: 'audio-video-to-text.inference',
} as const;

const languages = ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'it', 'nl', 'pl', 'tr', 'id',
  'ar', 'hi', 'vi', 'th', 'uk', 'sv', 'da', 'fi', 'no', 'cs', 'el', 'hu', 'he', 'fa', 'ro', 'ca'];

export default function AudioVideoToText({ locale }: ToolProps) {
  const t = translator(locale);
  const [view, setView] = useState(initial);
  const [session] = useState(() => new Session(setView));
  useEffect(() => () => session.dispose(), [session]);
  const [advanced, setAdvanced] = useState(false);
  const { file, media, trackId, language, status, segments, detected, error } = view;
  const track = media?.tracks.find(item => item.id === trackId);
  const recognized = useMemo(() => segments.some(segment => visible(segment.raw.text)), [segments]);
  const names = useMemo(() => new Intl.DisplayNames(locale, { type: 'language' }), [locale]);
  const pending = busy(status);
  const progress = status === 'loading'
    ? t('audio-video-to-text.loading', { loaded: (view.loaded! / 1048576).toFixed(1), total: (view.total! / 1048576).toFixed(1) })
    : status === 'running' ? t('audio-video-to-text.running', { percent: Math.floor(view.fraction * 100) })
    : status === 'done' && !recognized ? t('audio-video-to-text.silent')
    : status === 'idle' || status === 'error' ? '' : t(messages[status]);

  return <Frame locale={locale}>
    <div className={[form.container, form.fileForm, form.columns, form.expanded].join(' ')}>
      <div className={form.fileWorkspace}>
        <FileDropzone id="transcription-source" accept="audio/*,video/*,.mp3,.wav,.flac,.m4a,.mp4,.mov,.mkv,.webm"
          appearance={file ? 'compact' : 'expanded'} disabled={pending}
          label={t(file ? 'audio-video-to-text.replace' : 'audio-video-to-text.pick')}
          onFilesReceived={files => { if (files[0]) session.open(files[0]); }}
          issueMessages={{ type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.tooManyFiles') }} />
        {file && <strong className={s.filename}>{file.name}</strong>}
        {media && media.tracks.length > 1 && <SelectField label={t('audio-video-to-text.track')}
          value={String(trackId)} disabled={pending} onValueChange={value => session.selectTrack(Number(value))}
          options={media.tracks.map(track => ({
            value: String(track.id), label: ['#' + track.id, track.name, track.language !== 'und' && track.language,
              track.codec.toUpperCase(), displayTime(track.frames / track.sampleRate)].filter(Boolean).join(' · '),
          }))} />}
        {progress && <span role="status">{progress}</span>}
        {error && <span role="alert" className={s.error}>{t(messages[error])}</span>}
        {detected && <small>{t('audio-video-to-text.detected', { language: names.of(detected) ?? detected })}</small>}
        {file && track && <Recording key={view.sourceId + '-' + track.id} file={file} track={track} locale={locale}
          segments={segments} advanced={advanced} busy={pending} />}
      </div>
      <section className={form.settingsPanel}>
        <div className={form.settingsHeader}>
          <h2 className={form.settingsTitle}>{t('audio-video-to-text.settings')}</h2>
          <SegmentedControl label={t('audio-video-to-text.mode')} density="compact" value={advanced}
            items={[{ value: false, label: t('audio-video-to-text.quick') }, { value: true, label: t('audio-video-to-text.advanced') }]}
            onValueChange={setAdvanced} />
        </div>
        <SelectField label={t('audio-video-to-text.language')} value={language}
          onValueChange={value => session.configure({ language: value })} disabled={pending}
          options={[{ value: 'auto', label: t('audio-video-to-text.auto') },
            ...languages.map(value => ({ value, label: names.of(value) ?? value }))]} />
        {advanced && <SwitchField label={t('audio-video-to-text.enhance')} checked={view.enhance}
          disabled={pending} onCheckedChange={enhance => session.configure({ enhance })} />}
        {pending ? <Button onClick={() => session.cancel()}>{t('audio-video-to-text.cancel')}</Button>
          : <Button variant="primary" disabled={!media} onClick={() => session.start()}>
            {t(status === 'idle' || !media ? 'audio-video-to-text.run' : 'audio-video-to-text.again')}
          </Button>}
      </section>
    </div>
  </Frame>;
}
