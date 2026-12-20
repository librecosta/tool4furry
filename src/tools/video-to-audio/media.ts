import {
  BlobSource, Conversion, EncodedPacketSink, FLAC, Input, MATROSKA, MP3, MP4, MPEG_TS, OGG, Output, QTFF,
  Quality, UnsupportedInputFormatError, WAVE, WEBM, canEncodeAudio, type InputAudioTrack,
} from 'mediabunny';
import { audioTarget, BlobOutput, containers, prepareEncoder } from '../media/audio-output';
import { supportsAudioWasm } from '../media/wasm';
import { audioTiming } from '../media/audio-timing';
import { formats } from '../media/formats';
import { writeAudioFile } from '../media/audio-file';
import { extractionWindow, inputLimit, type Clip, type Stage, type Capabilities, type Issue, type Media, type NativeOption, type Result, type Spec, type Track } from './core';

export class ExtractionError extends Error {
  constructor(readonly code: Issue) { super(code); }
}

export async function capabilities(): Promise<Capabilities> {
  const native: NativeOption[] = [];
  for (const format of ['m4a', 'ogg'] as const) {
    for (const bitrate of format === 'ogg' ? formats.ogg.bitrates : [128, 192]) {
      for (const rate of format === 'ogg' ? [48000] : [44100, 48000]) {
        for (const channels of [1, 2]) {
          if (await canEncodeAudio(formats[format].codec, {
            bitrate: bitrate * 1000, sampleRate: rate, numberOfChannels: channels,
          }).catch(() => false)) native.push({ format, bitrate, rate, channels });
        }
      }
    }
  }
  return { native, wasm: await supportsAudioWasm() };
}

export async function withVideoAudio<T>(file: File, run: (input: Input, tracks: InputAudioTrack[]) => Promise<T>) {
  if (!file.size || file.size > inputLimit) throw new ExtractionError('inputSize');
  const input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF, WEBM, MATROSKA, MPEG_TS] });
  try {
    if (!(await input.getVideoTracks()).length) throw new ExtractionError('invalid');
    const tracks = await input.getAudioTracks();
    if (!tracks.length) throw new ExtractionError('noTrack');
    return await run(input, tracks);
  } catch (error) {
    if (error instanceof UnsupportedInputFormatError) throw new ExtractionError('unsupported');
    throw error;
  } finally {
    input.dispose();
  }
}

async function describe(track: InputAudioTrack): Promise<Track | undefined> {
  const [time, name, language, codec, rate, channels, decodable] = await Promise.all([
    audioTiming(track, true), track.getName(), track.getLanguageCode(), track.getCodec(),
    track.getSampleRate(), track.getNumberOfChannels(), track.canDecode().catch(() => false),
  ]);
  if (!time || !rate || !channels) return;
  return { id: track.id, name, language, codec, rate, channels, decodable, duration: time.duration };
}

export async function inspect(input: Input, audio: InputAudioTrack[]): Promise<Media> {
  const main = await input.getPrimaryAudioTrack();
  const tracks: Track[] = [];
  for (const track of audio) {
    // A broken stream must not hide other readable tracks in the same file.
    const info = await describe(track).catch(() => undefined);
    if (info) tracks.push(info);
  }
  if (!tracks.length) throw new ExtractionError('invalid');
  return { tracks, primary: tracks.find(t => t.id === main?.id)?.id ?? tracks[0].id };
}

const demuxers = { m4a: MP4, ogg: OGG, mp3: MP3, flac: FLAC, wav: WAVE };

async function verify(blob: Blob, spec: Spec, duration: number, clipped: boolean) {
  const invalid = new ExtractionError('invalidOutput');
  if (!blob.size) throw invalid;
  const input = new Input({ formats: [demuxers[spec.format]], source: new BlobSource(blob) });
  try {
    const [track, extra] = await input.getTracks();
    if (extra || !track?.isAudioTrack() || (await input.getMimeType()).split(';')[0] !== formats[spec.format].mime ||
        await track.getCodec() !== spec.codec || await track.getSampleRate() !== spec.rate ||
        await track.getNumberOfChannels() !== spec.channels) throw invalid;

    const timing = await audioTiming(track);
    const first = await new EncodedPacketSink(track).getFirstPacket({ metadataOnly: true });
    if (!timing || !first) throw invalid;
    // Allow frame padding and container timestamp quantization, not a truncated stream.
    const tolerance = clipped && (spec.format === 'wav' || spec.format === 'flac')
      ? 2 / spec.rate : 2 * first.duration + Math.max(0, -first.timestamp) + 0.002;
    if (Math.abs(timing.duration - duration) > tolerance) throw invalid;
    if (spec.codec === 'mp3' && !spec.original &&
        Math.round(first.byteLength * 8 / first.duration / 1000) !== spec.bitrate) throw invalid;
    return { spec, duration: timing.duration, averageKbps: Math.round(blob.size * 8 / timing.duration / 1000) };
  } catch {
    throw invalid;
  } finally {
    input.dispose();
  }
}

export async function extract(input: Input, audio: InputAudioTrack[],
  { trackId, spec, budget, clip, handle }: {
    trackId: number; spec: Spec; budget: number; clip?: Clip; handle?: FileSystemFileHandle;
  }, signal: AbortSignal, progress: (value: number) => void, stage: (value: Stage) => void): Promise<Result> {
  const track = audio.find(t => t.id === trackId);
  const timing = track && await audioTiming(track);
  if (!track || !timing) throw new ExtractionError('noTrack');
  signal.throwIfAborted();
  const { original, format, codec, rate, channels, bitrate } = spec;
  const trim = extractionWindow(timing.origin, timing.end, await track.getSampleRate(), clip);
  if (!trim || (clip && original)) throw new ExtractionError('clip');
  const duration = trim.end - trim.start;
  const pcmBytes = Math.round(duration * rate) * channels * 2;
  if (!original) {
    if (!await track.canDecode()) throw new ExtractionError('decode');
    if (!handle && format === 'wav' && pcmBytes > budget)
      throw new ExtractionError('outputSize');
    await prepareEncoder(format);
    // Conversion may otherwise retry an unsupported combination at stereo 48 kHz.
    if (!await canEncodeAudio(codec, { sampleRate: rate, numberOfChannels: channels, bitrate: bitrate * 1000 || undefined }))
      throw new ExtractionError('encode');
  }
  signal.throwIfAborted();
  const large = format === 'wav' && pcmBytes + 128 >= 0xffffffff;
  if (handle) {
    await writeAudioFile(handle, signal, write =>
      convert(audioTarget(signal, chunk => write(chunk.position, chunk.data))), () => stage('closing'));
    stage('verifying');
    try {
      const saved = await handle.getFile();
      return { saved, ...await verify(saved, spec, duration, !!clip) };
    } catch {
      // close() has committed the user's file. Verification cannot undo the write.
      throw new ExtractionError('savedInvalid');
    }
  }
  const buffer = new BlobOutput(budget);
  await convert(audioTarget(signal, chunk => buffer.write(chunk)));
  stage('verifying');
  const blob = buffer.finish(formats[format].mime);
  return { blob, ...await verify(blob, spec, duration, !!clip) };

  async function convert(target: ReturnType<typeof audioTarget>) {
    const output = new Output({ format: containers[format](large), target });
    const encoding = original ? {} : {
      codec, sampleRate: rate, numberOfChannels: channels,
      quality: bitrate ? new Quality({ bitrate: bitrate * 1000, bitrateMode: 'constant' }) : undefined,
    };
    let cancel: (() => void) | undefined;
    try {
      const conversion = await Conversion.init({
        input, output, tracks: 'all', tags: {}, showWarnings: false,
        video: { discard: true }, audio: t => t.id === trackId ? encoding : { discard: true },
        copy: original ? { mode: 'forced', shiftTolerance: codec === 'mp3' ? 0.05 : 0 } : false,
        trim: original ? undefined : trim,
      });
      signal.throwIfAborted();
      if (!conversion.isValid || conversion.utilizedTracks.length !== 1 ||
          conversion.utilizedTracks[0].id !== trackId ||
          conversion.discardedTracks.some(d => d.track.id === trackId || d.reason !== 'discarded_by_user'))
        throw new ExtractionError(original ? 'copy' : 'encode');
      let last = -1;
      conversion.onProgress = fraction => {
        const percent = Math.min(99, Math.floor(fraction * 100));
        if (percent > last) progress((last = percent) / 100);
      };
      cancel = () => { void conversion.cancel(); };
      signal.addEventListener('abort', cancel, { once: true });
      await conversion.execute();
      signal.throwIfAborted();
    } finally {
      if (cancel) signal.removeEventListener('abort', cancel);
      if (output.state !== 'finalized' && output.state !== 'canceled') await output.cancel();
    }
  }
}
