import { memo, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowCounterClockwiseIcon, CaretDownIcon, CheckIcon, CopyIcon, DotsThreeIcon, DownloadSimpleIcon,
  PencilSimpleIcon, ScissorsIcon, TextAlignLeftIcon, TrashIcon, UniteIcon,
} from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import { DropdownMenu, MenuItem } from '../../ui/ActionMenu';
import { Button, IconButton } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import { InlineAlert } from '../../ui/InlineAlert';
import { useToast } from '../../ui/Toast';
import { Tooltip } from '../../ui/Tooltip';
import { TextAreaField, TextField } from '../../ui/TextField';
import { errorText, saveBlob } from '../general/ui';
import { parseTime } from '../media/audio-timing';
import type { SubtitleFormat } from '../subtitle-tools/core';
import { cue, exportTranscript, mergeNext, originalLines, splitLine, type Line } from './captions';
import { joinText, type Segment, type Track } from './transcript';
import s from './transcription.module.scss';

type Playback = { locale: Locale; track: Track; busy: boolean; play: (start: number, end: number) => void };

const Lines = memo(function Lines({ lines, track, busy, active, play, change, setError, locale }: Playback & {
  lines: Line[]; active: number; change: (lines: Line[]) => void; setError: (message?: string) => void;
}) {
  const t = translator(locale);
  const [editing, setEditing] = useState<{ id: number; split: boolean }>();
  const [point, setPoint] = useState('');
  const text = useRef<HTMLTextAreaElement>(null);

  function edit(id?: number, split = false) {
    setError(undefined);
    setPoint('');
    setEditing(id === undefined ? undefined : { id, split });
    if (id !== undefined) requestAnimationFrame(() => {
      text.current?.focus({ preventScroll: true });
      text.current?.scrollIntoView({ block: 'nearest' });
    });
  }

  function replace(index: number, count: number, ...items: Line[]) {
    const next = lines.slice();
    next.splice(index, count, ...items);
    if (!items.length && next[index]) next[index] = { ...next[index], joinBefore: undefined };
    change(next);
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

  return <ol className={s.scroll} aria-label={t('audio-video-to-text.segments')} tabIndex={0}>
    {lines.map((line, i) => {
      const selected = !busy && editing?.id === line.id;
      const splitting = selected && editing.split;
      const editLabel = t(selected ? 'audio-video-to-text.finish' : 'audio-video-to-text.edit');
      return <li key={line.id} className={s.segment} aria-current={active === i ? 'time' : undefined}>
        <Button size="compact" className={s.timestamp} variant="ghost" onClick={() => replay(i)}
          aria-label={t('audio-video-to-text.replay', { index: i + 1 })}>
          <span className={s.times}><span>{line.start}</span><span>{line.end}</span></span>
        </Button>
        {!selected && <span className={s.body}>{line.text}</span>}
        {!busy && <div className={s.actions}>
          <Tooltip content={editLabel}>
            <IconButton size="compact" variant="ghost" label={editLabel}
              onClick={() => edit(selected ? undefined : line.id)}>
              {selected ? <CheckIcon size={18} /> : <PencilSimpleIcon size={18} />}
            </IconButton>
          </Tooltip>
          <DropdownMenu trigger={<IconButton size="compact" variant="ghost" label={t('audio-video-to-text.more')}>
            <DotsThreeIcon weight="bold" size={20} />
          </IconButton>}>
            <MenuItem label={t('audio-video-to-text.splitSegment')} icon={<ScissorsIcon size={17} />}
              onSelect={() => edit(line.id, true)} />
            <MenuItem label={t('audio-video-to-text.merge')} icon={<UniteIcon size={17} />}
              disabled={!lines[i + 1]} onSelect={() => merge(i)} />
            <MenuItem label={t('audio-video-to-text.delete')} icon={<TrashIcon size={17} />} intent="danger"
              onSelect={() => { replace(i, 1); edit(); }} />
          </DropdownMenu>
        </div>}
        {selected && <div className={s.editor}>
          <div className={s.fields}>
            <TextField label={t('audio-video-to-text.start')} value={line.start}
              onChange={start => replace(i, 1, { ...line, start })} />
            <TextField label={t('audio-video-to-text.end')} value={line.end}
              onChange={end => replace(i, 1, { ...line, end })} />
          </div>
          <TextAreaField ref={text} className={s.textField} label={t('audio-video-to-text.text')} value={line.text} rows={2}
            hint={splitting ? t('audio-video-to-text.boundary') : undefined}
            onChange={value => replace(i, 1, { ...line, text: value })} />
          {splitting && <div className={s.fields}>
            <TextField label={t('audio-video-to-text.splitTime')} value={point}
              onChange={setPoint} placeholder="00:00:00.000" />
            <Button onClick={() => split(i)}>{t('audio-video-to-text.split')}</Button>
          </div>}
        </div>}
      </li>;
    })}
  </ol>;
});

function Toolbar({ locale, children }: { locale: Locale; children?: ReactNode }) {
  return <div className={s.toolbar}>
    <h2>{translator(locale)('audio-video-to-text.results')}</h2>
    <div className={s.actions}>{children}</div>
  </div>;
}

export function EmptyTranscript({ locale, children }: { locale: Locale; children?: ReactNode }) {
  return <>
    <Toolbar locale={locale} />
    {children}
    <EmptyState className={s.empty} icon={<TextAlignLeftIcon size={28} />}
      title={translator(locale)('audio-video-to-text.empty')} />
  </>;
}

export function Results({ segments, edited, onEdit, source, advanced, position, children, ...playback }: Playback & {
  edited?: Line[]; onEdit: (lines?: Line[]) => void;
  segments: Segment[]; source: string; advanced: boolean; position: number; children: ReactNode;
}) {
  const { locale, track } = playback;
  const t = translator(locale);
  const { notify } = useToast();
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState<string>();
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
    try {
      await navigator.clipboard.writeText(text);
      notify({ type: 'success', title: t('audio-video-to-text.copied') });
    } catch { notify({ type: 'error', title: t('audio-video-to-text.copyFailed') }); }
  }

  const change = useCallback((value?: Line[]) => {
    setError(undefined);
    onEdit(value);
  }, [onEdit]);

  if (!lines.length && !edited) return <EmptyTranscript locale={locale}>{children}</EmptyTranscript>;
  return <>
    <Toolbar locale={locale}>
      {advanced && !playback.busy && edited && <Tooltip content={t('audio-video-to-text.restore')}>
        <IconButton label={t('audio-video-to-text.restore')} size="compact" variant="ghost"
          onClick={() => { change(); setRevision(value => value + 1); }}>
          <ArrowCounterClockwiseIcon size={18} />
        </IconButton>
      </Tooltip>}
      <Tooltip content={t('audio-video-to-text.copy')}>
        <IconButton label={t('audio-video-to-text.copy')} size="compact" variant="ghost" disabled={!text} onClick={copy}>
          <CopyIcon size={18} />
        </IconButton>
      </Tooltip>
      {advanced ? <DropdownMenu trigger={<Button size="compact" disabled={!lines.length}>
        <DownloadSimpleIcon size={17} />{t('audio-video-to-text.export')}<CaretDownIcon size={14} />
      </Button>}>
        <MenuItem label={t('audio-video-to-text.save')} disabled={!text} onSelect={() => download('txt')} />
        <MenuItem label={t('audio-video-to-text.srt')} onSelect={() => download('srt')} />
        <MenuItem label={t('audio-video-to-text.vtt')} onSelect={() => download('vtt')} />
      </DropdownMenu> : <Button size="compact" disabled={!text} onClick={() => download('txt')}>
        <DownloadSimpleIcon size={17} />{t('audio-video-to-text.save')}
      </Button>}
    </Toolbar>
    {children}
    {error && <InlineAlert tone="danger" announce="assertive">{error}</InlineAlert>}
    {advanced ? <Lines key={playback.busy ? "reading" : revision} {...playback} lines={lines} active={active} change={change} setError={setError} />
      : <div className={s.scroll} role="region" aria-label={t('audio-video-to-text.full')} tabIndex={0}>
        <div className={s.reading}>{text}</div>
      </div>}
  </>;
}
