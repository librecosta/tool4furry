import { MiB } from '../general/bounds';

export const blobBudget = 256 * MiB;
export const flacRates = [8000, 16000, 22050, 24000, 32000, 44100, 48000, 88200, 96000, 176400, 192000];
// LAME silently caps high-bitrate requests at lower sample rates.
export const mp3Rates = (bitrate: number) => bitrate === 128
  ? [16000, 22050, 24000, 32000, 44100, 48000] : [32000, 44100, 48000];

export const formats = {
  mp3: { codec: 'mp3', mime: 'audio/mpeg', bitrates: [128, 192, 256, 320], defaultRate: 192 },
  wav: { codec: 'pcm-s16', mime: 'audio/wav', bitrates: [], defaultRate: 0 },
  flac: { codec: 'flac', mime: 'audio/flac', bitrates: [], defaultRate: 0 },
  m4a: { codec: 'aac', mime: 'audio/mp4', bitrates: [128, 192, 256], defaultRate: 192 },
  ogg: { codec: 'opus', mime: 'audio/ogg', bitrates: [96, 128, 192], defaultRate: 128 },
} as const;
export type Format = keyof typeof formats;
