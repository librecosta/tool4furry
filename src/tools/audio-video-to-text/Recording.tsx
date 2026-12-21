import { useCallback, useEffect, useState } from 'react';
import { PauseIcon, PlayIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { translator } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { Tooltip } from '../../ui/Tooltip';
import { SeekBar } from '../../ui/SeekBar';
import { playbackTime } from '../media/audio-timing';
import { Audition } from '../media/audition';
import { trackBounds, type Line } from './captions';
import { EmptyTranscript, Results } from './Results';
import type { Segment, Track } from './transcript';
import s from './transcription.module.scss';

export function Recording({ file, track, locale, segments, edited, onEdit, advanced, busy }: {
  edited?: Line[]; onEdit: (lines?: Line[]) => void;
  file: File; track: Track; locale: Locale; segments: Segment[]; advanced: boolean; busy: boolean;
}) {
  const t = translator(locale);
  const [player] = useState(() => new Audition());
  useEffect(() => () => player.dispose(), [player]);
  const { start, end } = trackBounds(track);
  const [position, setPosition] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const play = useCallback((begin: number, until: number) => {
    const frame = (time: number) => Math.max(0, Math.min(track.frames, Math.round((time - start) * track.sampleRate)));
    const from = frame(begin), to = frame(until);
    setFailed(false);
    setPlaying(true);
    setPosition(start + from / track.sampleRate);
    void player.play(track, to, async (signal, samples) => {
      const { playAudio } = await import('./media');
      await playAudio(file, track, from, to, signal, samples);
    }, current => setPosition(start + current / track.sampleRate), () => setPlaying(false), () => {
      setPlaying(false);
      setFailed(true);
    });
  }, [file, player, track, start]);

  function toggle() {
    if (playing) {
      player.stop();
      setPlaying(false);
    } else play(position >= end ? start : position, end);
  }

  const label = t(playing ? 'audio-video-to-text.pause' : 'audio-video-to-text.play');
  const controls = <>
    <div className={s.player}>
      <Tooltip content={label}>
        <IconButton label={label} size="compact" variant="primary" onClick={toggle}>
          {playing ? <PauseIcon weight="fill" size={16} /> : <PlayIcon weight="fill" size={16} />}
        </IconButton>
      </Tooltip>
      <SeekBar label={t('audio-video-to-text.position')} start={start} position={position} duration={end - start}
        onSeek={time => {
          if (playing && time < end) play(time, end);
          else { player.stop(); setPlaying(false); setPosition(time); }
        }} />
      <span className={s.time}>{playbackTime(position, end)}</span>
    </div>
    {failed && <InlineAlert tone="danger" announce="assertive">{t('audio-video-to-text.playFailed')}</InlineAlert>}
  </>;

  if (!segments.length) return <EmptyTranscript locale={locale}>{controls}</EmptyTranscript>;
  return <Results segments={segments} edited={edited} onEdit={onEdit} track={track} source={file.name} locale={locale}
    advanced={advanced} busy={busy} position={position} play={play}>{controls}</Results>;
}
