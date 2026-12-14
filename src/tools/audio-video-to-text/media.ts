import { ADTS, BlobSource, FLAC, Input, MATROSKA, MP3, MP4, OGG, QTFF, WAVE, WEBM, type InputAudioTrack } from 'mediabunny';
import { audioTiming } from '../media/audio-timing';
import { pcm } from '../media/pcm';
import { rate, resample } from './samples';
import type { Media, Track } from './transcript';

export function openInput(file: File) {
  return new Input({ source: new BlobSource(file), formats: [WAVE, MP3, FLAC, MP4, QTFF, ADTS, OGG, WEBM, MATROSKA] });
}

async function inspectTrack(track: InputAudioTrack, zero: number): Promise<Track | undefined> {
  const [time, codec, channels, sampleRate, name, language] = await Promise.all([
    audioTiming(track), track.getCodec(), track.getNumberOfChannels(), track.getSampleRate(),
    track.getName(), track.getLanguageCode(),
  ]);
  if (!time || !codec || !await track.canDecode()) return;
  if (channels !== 1 && channels !== 2) {
    // Six channels alone are ambiguous. Accept standard FLAC 5.1 or AAC-LC
    // with an explicit 5.1 AudioSpecificConfig, never infer a WAV speaker mask.
    if (channels !== 6) return;
    if (codec === 'aac') {
      const config = await track.getDecoderConfig();
      const asc = config?.description;
      if (!asc) return;
      const bytes = ArrayBuffer.isView(asc)
        ? new Uint8Array(asc.buffer, asc.byteOffset, asc.byteLength) : new Uint8Array(asc);
      if (bytes[0] >> 3 !== 2 || ((bytes[1] >> 3) & 15) !== 6) return;
    } else if (codec !== 'flac') return;
  }
  const origin = Math.max(zero, time.origin);
  const frames = Math.round((time.end - origin) * sampleRate);
  if (!Number.isSafeInteger(frames) || frames <= 0) return;
  return { id: track.id, name, language, codec, channels, sampleRate, origin, frames,
    startSample: Math.round((origin - zero) * rate) };
}

export async function inspect(input: Input): Promise<Media | 'noAudio' | 'unsupported'> {
  const tracks = await input.getAudioTracks();
  if (!tracks.length) return 'noAudio';
  // Negative timestamps are decoder preroll. A video starting before the
  // selected track contributes to the playback clock without decoding frames.
  const zero = Math.max(0, await input.getFirstTimestamp([...tracks, ...await input.getVideoTracks()]));
  const main = await input.getPrimaryAudioTrack();
  const readable: Track[] = [];
  for (const track of tracks) {
    const info = await inspectTrack(track, zero).catch(() => undefined);
    if (info) readable.push(info);
  }
  if (!readable.length) return 'unsupported';
  return { tracks: readable, primary: readable.find(t => t.id === main?.id)?.id ?? readable[0].id };
}

export async function* decode(input: Input, info: Track, signal: AbortSignal) {
  const track = (await input.getAudioTracks()).find(item => item.id === info.id);
  if (!track) throw new Error('Missing selected track');
  yield* resample(pcm(track, info, 0, info.frames, signal), info.sampleRate);
}
