import { ADTS, BlobSource, FLAC, Input, MATROSKA, MP3, MP4, OGG, QTFF, WAVE, WEBM, type InputAudioTrack } from 'mediabunny';
import { audioTiming } from '../media/audio-timing';
import { pcm, type OutputBlock } from '../media/pcm';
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

async function selectedTrack(input: Input, info: Track) {
  const track = (await input.getAudioTracks()).find(item => item.id === info.id);
  if (!track) throw new Error('Missing selected track');
  return track;
}

export async function* decode(input: Input, info: Track, signal: AbortSignal) {
  yield* resample(pcm(await selectedTrack(input, info), info, 0, info.frames, signal), info.sampleRate);
}

// Audition the original track at its native rate. Match the transcription clock
// across packet gaps and overlaps, without applying the speech-only gain.
export async function playAudio(file: File, info: Track, from: number, to: number, signal: AbortSignal,
  samples: (block: OutputBlock) => Promise<void>) {
  signal.throwIfAborted();
  const input = openInput(file);
  const dispose = () => input.dispose();
  signal.addEventListener('abort', dispose, { once: true });
  try {
    const track = await selectedTrack(input, info);
    let frame = from;
    for await (const block of pcm(track, info, from, to, signal)) {
      while (frame < block.source) {
        const size = Math.min(block.source - frame, 4096);
        const silence = new Float32Array(size);
        await samples({ output: frame, size, data: Array(info.channels).fill(silence) });
        frame += size;
      }
      const skip = frame - block.source;
      if (skip >= block.size) continue;
      await samples({ output: frame, size: block.size - skip, data: block.data.map(ch => ch.subarray(skip)) });
      frame = block.source + block.size;
    }
    if (frame === from) throw new Error('No playable samples');
  } finally {
    signal.removeEventListener('abort', dispose);
    if (!signal.aborted) dispose();
  }
}
