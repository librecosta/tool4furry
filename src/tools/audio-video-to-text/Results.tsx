import { memo, useCallback, useMemo, useRef, useState } from 'react';
import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { TextAreaField, TextField } from '../../ui/TextField';
import { ErrorText, errorText, saveBlob } from '../general/ui';
import { parseTime } from '../media/audio-timing';
import type { SubtitleFormat } from '../subtitle-tools/core';
import { cue, exportTranscript, mergeNext, originalLines, splitLine, type Line } from './captions';
import { joinText, type Segment, type Track } from './transcript';
import s from './transcription.module.scss';

type Playback = { locale: Locale; track: Track; busy: boolean; play: (start: number, end: number) => void };

const Lines = memo(function Lines({ lines, track, busy, active, play, change, locale }: Playback & {
  lines: Line[]; active: number; change: (lines: Line[]) => void;
}) {
  const t = translator(locale);
  const [editing, setEditing] = useState<number>();
  const [point, setPoint] = useState('');
  const [error, setError] = useState<string>();
  const text = useRef<HTMLTextAreaElement>(null);

  function edit(id?: number) {
    setError(undefined);
    setPoint('');
    setEditing(id);
  }

  function replace(index: number, count: number, ...items: Line[]) {
    const next = lines.slice();
    next.splice(index, count, ...items);
    if (!items.length && next[index]) next[index] = { ...next[index], joinBefore: undefined };
    change(next);
    setError(undefined);
  }

  function split(index: number) {
    const area = text.current!;
    const boundary = area.selectionStart === area.selectionEnd ? area.selectionStart : 0;
    try {
      const id = lines.reduce((min, line) => Math.min(min, line.id), 0) - 1;
      replace(index, 1, ...splitLine(lines[index], index, track, boundary, point, id));
      edit();
    } catch (e) { setError(errorText(e, locale)); }
  }

  function merge(index: number) {
    try {
      replace(index, 2, mergeNext(lines, index, track));
      edit();
    } catch (e) { setError(errorText(e, locale)); }
  }

  function replay(index: number) {
    try {
      const { start, end } = cue(lines[index], index, track);
      setError(undefined);
      play(start / 1000, end / 1000);
    } catch (e) { setError(errorText(e, locale)); }
  }

  return <>
    <ol className={s.scroll} aria-label={t('audio-video-to-text.segments')} tabIndex={0}>
      {lines.map((line, i) => <li key={line.id} className={s.segment} aria-current={active === i ? 'time' : undefined}>
        <div className={s.row}>
          <Button size="sm" className={s.time} variant="ghost" onClick={() => replay(i)}
            aria-label={t('audio-video-to-text.replay', { index: i + 1 })}>
            {line.start} – {line.end}
          </Button>
          {!busy && <Button size="sm" variant="ghost" onClick={() => edit(editing === line.id ? undefined : line.id)}>
            {t(editing === line.id ? 'audio-video-to-text.finish' : 'audio-video-to-text.edit')}
          </Button>}
        </div>
        {editing === line.id ? <>
          <div className={s.fields}>
            <TextField label={t('audio-video-to-text.start')} value={line.start}
              onChange={start => replace(i, 1, { ...line, start })} />
            <TextField label={t('audio-video-to-text.end')} value={line.end}
              onChange={end => replace(i, 1, { ...line, end })} />
          </div>
          <TextAreaField ref={text} label={t('audio-video-to-text.text')} value={line.text} rows={3}
            onChange={value => replace(i, 1, { ...line, text: value })} />
          <div className={s.fields}>
            <TextField label={t('audio-video-to-text.splitTime')} value={point} onChange={setPoint} placeholder="00:00:00.000" />
            <Button onClick={() => split(i)}>{t('audio-video-to-text.split')}</Button>
          </div>
          <div className={s.row}>
            <Button size="sm" disabled={!lines[i + 1]} onClick={() => merge(i)}>{t('audio-video-to-text.merge')}</Button>
            <Button size="sm" variant="danger" onClick={() => { replace(i, 1); edit(); }}>{t('audio-video-to-text.delete')}</Button>
          </div>
        </> : <span className={s.body}>{line.text}</span>}
      </li>)}
    </ol>
    <ErrorText error={error} />
  </>;
});

export function Results({ segments, source, advanced, position, ...playback }: Playback & {
  segments: Segment[]; source: string; advanced: boolean; position: number;
}) {
  const { locale, track, busy } = playback;
  const t = translator(locale);
  const [edited, setEdited] = useState<Line[]>();
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState<string>();
  const lines = useMemo(() => edited ?? originalLines(segments), [edited, segments]);
  const text = useMemo(() => joinText(lines), [lines]);
  const times = useMemo(() => lines.map(line => ({
    start: parseTime(line.start.replace(',', '.')), end: parseTime(line.end.replace(',', '.')),
  })), [lines]);
  const active = times.findIndex(time => position >= time.start && position < time.end);

  function download(format: SubtitleFormat | 'txt') {
    setError(undefined);
    try {
      const { name, blob } = exportTranscript(source, lines, track, format);
      saveBlob(blob, name);
    } catch (e) { setError(errorText(e, locale)); }
  }

  async function copy() {
    setError(undefined);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
    } catch { setError(t('audio-video-to-text.copyFailed')); }
  }

  const change = useCallback((value: Line[]) => {
    setError(undefined);
    setCopied(undefined);
    setEdited(value);
  }, []);

  if (!lines.length && !edited) return null;
  return <>
    <div className={s.row}>
      <Button size="sm" disabled={!text} onClick={copy}>
        {t(copied === text ? 'audio-video-to-text.copied' : 'audio-video-to-text.copy')}
      </Button>
      <Button size="sm" disabled={!text} onClick={() => download('txt')}>{t('audio-video-to-text.save')}</Button>
      {advanced && <>
        <Button size="sm" disabled={!lines.length} onClick={() => download('srt')}>{t('audio-video-to-text.srt')}</Button>
        <Button size="sm" disabled={!lines.length} onClick={() => download('vtt')}>{t('audio-video-to-text.vtt')}</Button>
        {!busy && edited && <Button size="sm" variant="ghost" onClick={() => { setEdited(undefined); setError(undefined); }}>
          {t('audio-video-to-text.restore')}
        </Button>}
      </>}
    </div>
    <ErrorText error={error} />
    {advanced ? <Lines {...playback} lines={lines} active={active} change={change} />
      : <div className={s.scroll + ' ' + s.body} role="region" aria-label={t('audio-video-to-text.full')} tabIndex={0}>{text}</div>}
  </>;
}
