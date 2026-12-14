import { ADTS, FLAC, MATROSKA, MP3, MP4, OGG, QTFF, WAVE, WEBM,
  BlobSource, Input, UnsupportedInputFormatError, type InputAudioTrack } from 'mediabunny';
import { MediaFailure, pcm, type OutputBlock } from '../media/pcm';
import { audioTiming, type AudioInfo } from '../media/audio-timing';
import { gainAt, inputBudget, type CutPlan, type Span } from './core';

export async function readAudio<T>(file: Blob, task: (track: InputAudioTrack) => Promise<T>) {
  if (!file.size || file.size > inputBudget) throw new MediaFailure('inputSize');
  const input = new Input({ source: new BlobSource(file), formats: [WAVE, MP3, FLAC, MP4, QTFF, ADTS, OGG, WEBM, MATROSKA] });
  try {
    const track = await input.getPrimaryAudioTrack();
    if (!track || !await track.canDecode()) throw new MediaFailure('inputFormat');
    return await task(track);
  } catch (error) {
    if (error instanceof UnsupportedInputFormatError) throw new MediaFailure('inputFormat');
    throw error;
  } finally {
    input.dispose();
  }
}

export async function inspect(track: InputAudioTrack): Promise<AudioInfo> {
  const [sampleRate, channels, timing] = await Promise.all([
    track.getSampleRate(), track.getNumberOfChannels(), audioTiming(track),
  ]);
  if (channels !== 1 && channels !== 2) throw new MediaFailure('channels');
  if (!timing || !Number.isInteger(sampleRate) || sampleRate < 8000 || sampleRate > 192000)
    throw new MediaFailure('inputFormat');
  const { origin, end } = timing;
  const frames = Math.round((end - origin) * sampleRate);
  if (!Number.isSafeInteger(frames) || frames < 1) throw new MediaFailure('inputFormat');
  return { sampleRate, channels, frames, origin };
}

export async function* renderPlan(track: InputAudioTrack, info: AudioInfo, plan: CutPlan,
  firstOutput: number, signal: AbortSignal): AsyncGenerator<OutputBlock> {
  for (const span of plan.spans) {
    const start = span.from + Math.max(0, firstOutput - span.output);
    if (start >= span.to) continue;
    yield* renderSpan(track, info, plan, span, start, signal);
  }
}

async function* renderSpan(track: InputAudioTrack, info: AudioInfo, plan: CutPlan, span: Span, start: number,
  signal: AbortSignal): AsyncGenerator<OutputBlock> {
  let next = start;
  for await (const block of pcm(track, info, start, span.to, signal)) {
    if (block.source > next) throw new MediaFailure('decode');
    const skip = Math.max(0, next - block.source);
    if (skip >= block.size) continue;
    const size = block.size - skip;
    const output = span.output + next - span.from;
    const data = block.data.map(channel => channel.subarray(skip));
    if (plan.fadeIn || plan.fadeOut) {
      for (let i = 0; i < size; i++) {
        const gain = gainAt(plan, output + i);
        for (const channel of data) channel[i] *= gain;
      }
    }
    yield { output, size, data };
    next += size;
  }
  if (next !== span.to) throw new MediaFailure('decode');
}
