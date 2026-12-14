import { AudioSampleSink, type InputAudioTrack } from 'mediabunny';
import type { AudioInfo } from './audio-timing';

export type Peaks = {
  from: number;
  to: number;
  min: Float32Array<ArrayBuffer>;
  max: Float32Array<ArrayBuffer>;
};
export type AudioError = 'inputSize' | 'inputFormat' | 'channels' | 'decode' | 'encode' | 'outputSize' | 'write' | 'playback';

export class MediaFailure extends Error {
  constructor(readonly code: AudioError) { super(code); }
}

type Samples = {
  source: number;
  size: number;
  data: Float32Array<ArrayBuffer>[];
};

// Request one extra frame before the edit to cover decoder timestamp quantization.
export async function* pcm(track: InputAudioTrack, info: AudioInfo, from: number, to: number, signal: AbortSignal) {
  const sink = new AudioSampleSink(track);
  const presentation = (frame: number) => info.origin + frame / info.sampleRate;
  for await (const sample of sink.samples(presentation(Math.max(0, from - 1)), presentation(to))) {
    let result: Samples | undefined;
    try {
      signal.throwIfAborted();
      if (sample.sampleRate !== info.sampleRate || sample.numberOfChannels !== info.channels)
        throw new MediaFailure('decode');
      const at = Math.round((sample.timestamp - info.origin) * info.sampleRate);
      const start = Math.max(at, from);
      const end = Math.min(at + sample.numberOfFrames, to);
      if (start >= end) continue;
      const size = end - start;
      const data = Array.from({ length: info.channels }, (_, planeIndex) => {
        const plane = new Float32Array(size);
        sample.copyTo(plane, { planeIndex, frameOffset: start - at, frameCount: size, format: 'f32-planar' });
        return plane;
      });
      result = { source: start, size, data };
    } finally {
      sample.close();
    }
    if (result) yield result;
  }
}

export async function analyzePeaks(track: InputAudioTrack, info: AudioInfo, from: number, to: number, bins: number,
  signal: AbortSignal, progress?: (ratio: number) => void): Promise<Peaks & { decodedEnd: number }> {
  const count = Math.min(bins, to - from);
  const min = new Float32Array(count).fill(Infinity);
  const max = new Float32Array(count).fill(-Infinity);
  const scale = count / (to - from);
  let decodedEnd = from, reported = -1;
  for await (const block of pcm(track, info, from, to, signal)) {
    for (let i = 0; i < block.size; i++) {
      const bin = Math.min(count - 1, Math.floor((block.source + i - from) * scale));
      for (const channel of block.data) {
        min[bin] = Math.min(min[bin], channel[i]);
        max[bin] = Math.max(max[bin], channel[i]);
      }
    }
    decodedEnd = Math.max(decodedEnd, block.source + block.size);
    const percent = Math.floor((decodedEnd - from) / (to - from) * 100);
    if (percent > reported) {
      reported = percent;
      progress?.(percent / 100);
    }
  }
  if (decodedEnd === from) throw new MediaFailure('decode');
  for (let bin = 0; bin < count; bin++) {
    if (!Number.isFinite(min[bin])) min[bin] = max[bin] = 0;
  }
  return { from, to, min, max, decodedEnd };
}

export type OutputBlock = { output: number; size: number; data: Float32Array<ArrayBuffer>[] };
