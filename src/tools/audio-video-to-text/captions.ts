import { fail } from '../general/bounds';
import { editCue, formatTime, parseTime, serializeSubtitles, subtitleLimits, type SubtitleFormat } from '../subtitle-tools/core';
import { subtitleMime, subtitleStem } from '../subtitle-tools/delivery';
import { rate } from './samples';
import { joinText, visible, type Segment, type Track } from './transcript';

// Keep incomplete time fields as entered. A failed edit must never export the previous time.
export type Line = { id: number; start: string; end: string; text: string; joinBefore?: string };

export function originalLines(segments: Segment[]): Line[] {
  return segments.flatMap(({ start, end, raw }, i) => visible(raw.text) ? [{
    id: i + 1, start: formatTime(Math.round(start * 1000)), end: formatTime(Math.round(end * 1000)), text: raw.text,
  }] : []);
}

export function trackBounds(track: Track) {
  const start = track.startSample / rate;
  return { start, end: start + track.frames / track.sampleRate };
}

export function cue(line: Line, index: number, track: Track) {
  const base = { uiId: line.id, id: '', text: '', settings: '', start: 0, end: 0 };
  const value = editCue(base, index + 1, line.start, line.end, line.text, 'srt');
  const range = trackBounds(track);
  if (value.start < Math.round(range.start * 1000) || value.end > Math.round(range.end * 1000))
    fail('audio-video-to-text.outside', { index: index + 1 });
  return value;
}

export function splitLine(line: Line, index: number, track: Track, boundary: number, time: string, id: number) {
  const current = cue(line, index, track);
  if (!time.trim()) fail('audio-video-to-text.splitTimeError');
  const point = parseTime(time.trim().replace(',', '.'), true, index + 1);
  if (point <= current.start || point >= current.end) fail('audio-video-to-text.splitTimeError');
  const left = line.text.slice(0, boundary), right = line.text.slice(boundary);
  if (!left.trim() || !right.trim() || /[\uD800-\uDBFF]$/.test(left)) fail('audio-video-to-text.splitTextError');
  // Preserve the user's exact word boundary when rejoining the split text.
  const joinBefore = left.slice(left.trimEnd().length) + right.slice(0, right.length - right.trimStart().length);
  const timestamp = formatTime(point);
  return [
    { ...line, end: timestamp, text: left.trimEnd() },
    { ...line, id, joinBefore, start: timestamp, text: right.trimStart() },
  ];
}

export function mergeNext(lines: Line[], index: number, track: Track) {
  const first = cue(lines[index], index, track);
  const next = cue(lines[index + 1], index + 1, track);
  if (next.start < first.start) fail('audio-video-to-text.order', { index: index + 2 });
  return { ...lines[index], end: formatTime(Math.max(first.end, next.end)), text: joinText([lines[index], lines[index + 1]]) };
}

export function exportTranscript(source: string, lines: Line[], track: Track, format: SubtitleFormat | 'txt') {
  const name = subtitleStem(source.replace(/\.[^.]+$/, '')) + '.' + format;
  if (format === 'txt') return { name, blob: new Blob([joinText(lines)], { type: 'text/plain;charset=utf-8' }) };
  if (lines.length > subtitleLimits.cues) fail('subtitle-tools.theFileExceedsThe100000Cue');
  const cues = lines.map((line, i) => cue(line, i, track));
  for (let i = 1; i < cues.length; i++) {
    if (cues[i].start < cues[i - 1].start) fail('audio-video-to-text.order', { index: i + 1 });
  }
  const data = serializeSubtitles({ format: 'srt', cues, header: '' }, format);
  const blob = new Blob([data], { type: subtitleMime[format] });
  if (blob.size > subtitleLimits.bytes) fail('subtitle-tools.theSubtitleFileExceedsThe32Mib');
  return { name, blob };
}
