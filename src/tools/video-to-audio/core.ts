import type { AudioCodec } from 'mediabunny';
import { MiB } from '../general/bounds';
import { flacRates, formats, mp3Rates, type Format } from '../media/formats';
import type { Preset } from '../processing-state';

export const inputLimit = 2048 * MiB;
export const choices = ['original', 'mp3', 'wav', 'flac', 'm4a', 'ogg'] as const;
export type Choice = typeof choices[number];
export type Settings = { format: Choice; bitrate: number; rate: number; channels: number | 'downmix' };
export type Track = {
  id: number; name: string | null; language: string; codec: AudioCodec | null;
  rate: number; channels: number; duration: number; decodable: boolean;
};
export type Media = { tracks: Track[]; primary: number };
export type Spec = {
  format: Format; original: boolean; codec: AudioCodec; rate: number; channels: number; bitrate: number;
};
export type Clip = { start: number; end: number };
export type Result = { spec: Spec; duration: number; averageKbps: number } &
  ({ blob: Blob; saved?: never } | { saved: File; blob?: never });
export type Stage = 'closing' | 'verifying';

// Clip coordinates are local to the selected audio track. Round each edge independently.
export function extractionWindow(origin: number, end: number, rate: number, clip?: Clip) {
  if (!clip) return { start: origin, end };
  const start = Math.round(clip.start * rate);
  const stop = Math.round(clip.end * rate);
  const frames = Math.round((end - origin) * rate);
  if (!(start >= 0 && stop > start && stop <= frames)) return;
  return { start: origin + start / rate, end: stop === frames ? end : origin + stop / rate };
}
export type NativeOption = { format: 'ogg' | 'm4a'; bitrate: number; rate: number; channels: number };
export type Capabilities = { wasm: boolean; native: NativeOption[] };
export type Issue = 'inputSize' | 'invalid' | 'noTrack' | 'unsupported' | 'copy' | 'decode' | 'channels'
  | 'clip' | 'write' | 'savedInvalid' | 'encode' | 'outputSize' | 'invalidOutput' | 'worker';

export const lossy = (f: Choice) => f === 'mp3' || f === 'm4a' || f === 'ogg';
export function recommended(format: Choice, high = false): Preset<Settings> {
  const bitrate = format === 'mp3' ? (high ? 320 : 192) : lossy(format) ? (high ? 192 : 128) : 0;
  return { id: format, version: 1, settings: { format, bitrate, rate: 0, channels: 0 } };
}
export function sameSettings(a: Settings, b: Settings) {
  return a.format === b.format && a.bitrate === b.bitrate && a.rate === b.rate && a.channels === b.channels;
}

const originals: Partial<Record<AudioCodec, Format>> = {
  aac: 'm4a', mp3: 'mp3', opus: 'ogg', vorbis: 'ogg', flac: 'flac', 'pcm-s16': 'wav',
};

export function bitrates(format: Choice, caps: Capabilities): number[] {
  if (format === 'mp3') return caps.wasm ? [...formats.mp3.bitrates] : [];
  return [...new Set(caps.native.filter(o => o.format === format).map(o => o.bitrate))];
}

export function ratesFor({ format, bitrate }: Settings, channels: number, caps: Capabilities): number[] {
  if (format === 'original') return [];
  if (format === 'wav') return flacRates;
  if (format === 'flac') return caps.wasm && channels <= 8 ? flacRates : [];
  if (channels > 2) return [];
  if (format === 'mp3') {
    if (!caps.wasm || !bitrates(format, caps).includes(bitrate)) return [];
    return mp3Rates(bitrate);
  }
  return caps.native.filter(o => o.format === format && o.bitrate === bitrate && o.channels === channels)
    .map(o => o.rate);
}

export function targetChannels(input: number, setting: Settings['channels']) {
  return setting === 'downmix' ? Math.min(2, input) : setting || input;
}

export function plan(track: Track, settings: Settings, caps: Capabilities): Spec | Issue {
  const { format, bitrate } = settings;
  if (format === 'original') {
    const container = track.codec && originals[track.codec];
    if (!container || !track.codec) return 'copy';
    return { original: true, format: container, codec: track.codec, rate: track.rate, channels: track.channels, bitrate: 0 };
  }
  if (!track.decodable || !track.codec) return 'decode';
  const channels = targetChannels(track.channels, settings.channels);
  if ((lossy(format) && channels > 2) || channels > 8 ||
      (channels !== track.channels && ![1, 2, 4, 6].includes(track.channels))) return 'channels';
  const rates = ratesFor(settings, channels, caps);
  const keep = format === 'wav' || rates.includes(track.rate);
  const rate = settings.rate || (keep ? track.rate : [48000, 44100, ...rates].find(r => rates.includes(r)));
  if (!rate || (!rates.includes(rate) && !(format === 'wav' && rate === track.rate))) return 'encode';
  return { original: false, format, codec: formats[format].codec, rate, channels, bitrate };
}

export function samePlan(a: Spec | Issue, b: Spec | Issue) {
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  return sameSettings(a, b) && a.original === b.original && a.codec === b.codec;
}

export function outputName(source: string, suffix: string, format: Format, used: Set<string>) {
  const base = (source.replace(/\.[^.]*$/, '') + suffix).replace(/[\x00-\x1f\x7f/\\<>:"|?*]/g, '_').trim() || 'audio';
  // Leave space for a collision suffix and extension within the shared ZIP name limit.
  const { read } = new TextEncoder().encodeInto(base, new Uint8Array(160));
  const stem = base.slice(0, read);
  let name = stem + '.' + format;
  for (let i = 2; used.has(name.toLowerCase()); i++) name = `${stem} (${i}).${format}`;
  used.add(name.toLowerCase());
  return name;
}
