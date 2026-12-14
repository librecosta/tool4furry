import type { InputAudioTrack } from 'mediabunny';

// Track duration APIs report the end timestamp on the container timeline.
export async function audioTiming(track: InputAudioTrack, metadataFirst = false) {
  const first = await track.getFirstTimestampOrNull();
  if (first === null) return;
  const origin = Math.max(0, first);
  const estimate = metadataFirst ? await track.getDurationFromMetadata() : null;
  const end = estimate !== null && Number.isFinite(estimate) && estimate > origin
    ? estimate : await track.computeDuration();
  if (Number.isFinite(end) && end > origin) return { origin, end, duration: end - origin };
}

export type AudioInfo = {
  frames: number;
  sampleRate: number;
  channels: number;
  origin: number;
};

export function parseTime(text: string) {
  const parts = text.trim().split(':');
  const seconds = parts.pop() ?? '';
  if (!/^\d+(?:\.\d{1,3})?$/.test(seconds) || parts.length > 2) return NaN;
  const tail = Number(seconds);
  if (parts.length === 0) return tail;
  if (tail >= 60 || !parts.every(part => /^\d+$/.test(part))) return NaN;
  const minutes = Number(parts.pop());
  if (parts.length && minutes >= 60) return NaN;
  return (Number(parts[0] ?? 0) * 60 + minutes) * 60 + tail;
}

export function displayTime(seconds: number) {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor(ms / 60_000) % 60;
  const pad = (value: number, places = 2) => String(value).padStart(places, '0');
  return (hours ? pad(hours) + ':' : '') + pad(minutes) + ':' +
    pad(Math.floor(ms / 1000) % 60) + '.' + pad(ms % 1000, 3);
}

export function playbackTime(position: number, end: number) {
  const total = displayTime(end);
  return displayTime(position).padStart(total.length) + ' / ' + total;
}
