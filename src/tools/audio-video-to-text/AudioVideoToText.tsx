import { useEffect, useMemo, useState } from 'react';
import { translator } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { SelectField } from '../../ui/SelectField';
import form from '../../workbench/form-tool-layout.module.scss';
import { Frame, saveBlob } from '../general/ui';
import { displayTime } from '../media/audio-timing';
import type { ToolProps } from '../types';
import { initial, Session } from './session';
import { joinText, visible, type Model } from './transcript';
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
const localMandarin = import.meta.env.DEV && import.meta.env.T4F_LOCAL_SHERPAW;

export default function AudioVideoToText({ locale }: ToolProps) {
  const t = translator(locale);
  const [view, setView] = useState(initial);
  const [session] = useState(() => new Session(setView));
  useEffect(() => () => session.dispose(), [session]);
  const { file, media, trackId, model, language, status, segments, detected, partial, error } = view;
  const text = useMemo(() => joinText(segments), [segments]);
  const names = useMemo(() => new Intl.DisplayNames(locale, { type: 'language' }), [locale]);
  const busy = status === 'loading' || status === 'initializing' || status === 'running';
  const progress = status === 'loading'
    ? t('audio-video-to-text.loading', { loaded: (view.loaded! / 1048576).toFixed(1), total: (view.total! / 1048576).toFixed(1) })
    : status === 'running' ? t('audio-video-to-text.running', { percent: Math.floor(view.fraction * 100) })
    : status === 'done' && !text ? t('audio-video-to-text.silent')
    : status === 'idle' || status === 'error' ? '' : t(messages[status]);

  return <Frame locale={locale}>
    <div className={form.container + ' ' + form.columns + ' ' + form.expanded}>
      <div className={form.fileWorkspace}>
        <FileDropzone id="transcription-source" accept="audio/*,video/*,.mp3,.wav,.flac,.m4a,.mp4,.mov,.mkv,.webm"
          appearance={file ? 'compact' : 'expanded'} disabled={busy}
          label={t(file ? 'audio-video-to-text.replace' : 'audio-video-to-text.pick')}
          onFilesReceived={files => { if (files[0]) session.open(files[0]); }}
          issueMessages={{ type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.tooManyFiles') }} />
        {file && <strong className={s.filename}>{file.name}</strong>}
        {media && media.tracks.length > 1 && <SelectField label={t('audio-video-to-text.track')}
          value={String(trackId)} disabled={busy} onValueChange={value => session.choose({ trackId: Number(value) })}
          options={media.tracks.map(track => ({
            value: String(track.id), label: ['#' + track.id, track.name, track.language !== 'und' && track.language,
              track.codec.toUpperCase(), displayTime(track.frames / track.sampleRate)].filter(Boolean).join(' · '),
          }))} />}
        {progress && <span role="status">{progress}</span>}
        {error && <span role="alert" className={s.error}>{t(messages[error])}</span>}
        {language === 'auto' && detected && <small>{t('audio-video-to-text.detected', { language: names.of(detected) ?? detected })}</small>}
        {segments.map(({ raw, start, end }, index) => visible(raw.text) && <div className={s.segment} key={index}>
          {start !== null && <small>{displayTime(start)}{end !== null && ' – ' + displayTime(end)}</small>}
          <span>{raw.text}</span>
        </div>)}
        {partial && <span className={s.partial}>{partial}</span>}
      </div>
      <section className={form.settingsPanel}>
        <h2 className={form.settingsTitle}>{t('audio-video-to-text.settings')}</h2>
        <SelectField label={t('audio-video-to-text.model')} value={model} disabled={busy || status === 'reading'}
          onValueChange={value => session.choose({ model: value as Model })}
          options={[{ value: 'whisper', label: t('audio-video-to-text.whisper') },
            { value: 'zipformer', label: t('audio-video-to-text.zipformer'), disabled: !localMandarin }]} />
        {model === 'whisper' && <SelectField label={t('audio-video-to-text.language')} value={language}
          onValueChange={value => session.choose({ language: value })} disabled={busy || status === 'reading'}
          options={[{ value: 'auto', label: t('audio-video-to-text.auto') },
            ...languages.map(value => ({ value, label: names.of(value) ?? value }))]} />}
        {busy ? <Button onClick={() => session.cancel()}>{t('audio-video-to-text.cancel')}</Button>
          : <Button variant="primary" disabled={!media} onClick={() => session.start()}>
            {t(status === 'idle' ? 'audio-video-to-text.run' : 'audio-video-to-text.again')}
          </Button>}
        {file && text && <Button onClick={() => saveBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }),
          file.name.replace(/\.[^.]+$/, '') + '.txt')}>{t('audio-video-to-text.save')}</Button>}
      </section>
    </div>
  </Frame>;
}
