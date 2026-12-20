import { AudioSample, AudioSampleSource, Output, Quality, canEncodeAudio,
  type InputAudioTrack, type StreamTargetChunk } from 'mediabunny';
import { blobBudget, flacRates, formats, mp3Rates } from '../media/formats';
import { audioTarget, BlobOutput, containers, OutputLimitError, prepareEncoder } from '../media/audio-output';
import { supportsAudioWasm } from '../media/wasm';
import type { AudioInfo } from '../media/audio-timing';
import { estimatedBytes, type CutPlan, type Encoding } from './core';
import { MediaFailure } from '../media/pcm';
import { renderPlan } from './media';
import type { Capabilities } from './protocol';

export async function encodingOptions({ sampleRate, channels }: AudioInfo): Promise<Capabilities> {
  const options: Capabilities = { wav: { 0: sampleRate } };
  const wasmAvailable = await supportsAudioWasm();
  if (wasmAvailable) options.flac = { 0: flacRates.includes(sampleRate) ? sampleRate : 48000 };
  if (wasmAvailable) {
    options.mp3 = Object.fromEntries(formats.mp3.bitrates.map(bitrate =>
      [bitrate, mp3Rates(bitrate).includes(sampleRate) ? sampleRate : 44100]));
  }
  await Promise.all((['m4a', 'ogg'] as const).map(async format => {
    const optionsForFormat: Record<number, number> = {};
    for (const bitrate of formats[format].bitrates) {
      for (const rate of new Set(format === 'ogg' ? [48000] : [sampleRate, 48000, 44100])) {
        if (await canEncodeAudio(formats[format].codec, {
          sampleRate: rate, numberOfChannels: channels, bitrate: bitrate * 1000,
        }).catch(() => false)) {
          optionsForFormat[bitrate] = rate;
          break;
        }
      }
    }
    if (Object.keys(optionsForFormat).length) options[format] = optionsForFormat;
  }));
  return options;
}

export async function exportPlan(track: InputAudioTrack, info: AudioInfo, plan: CutPlan, encoding: Encoding,
  signal: AbortSignal, progress: (value: number) => void, write?: (chunk: StreamTargetChunk) => Promise<void>) {
  const { format, bitrate, sampleRate } = encoding;
  await prepareEncoder(format);
  signal.throwIfAborted();
  const container = formats[format];
  if (!await canEncodeAudio(container.codec, { sampleRate, numberOfChannels: info.channels, bitrate: bitrate * 1000 || undefined }))
    throw new MediaFailure('encode');
  const blob = write ? undefined : new BlobOutput(blobBudget);
  const target = audioTarget(signal, write ?? (chunk => blob!.write(chunk)));
  const output = new Output({ format: containers[format](estimatedBytes(plan, info, encoding) >= 0xffffffff), target });
  const source = new AudioSampleSource({
    codec: container.codec,
    quality: bitrate ? new Quality({ bitrate: bitrate * 1000, bitrateMode: 'constant' }) : undefined,
    transform: sampleRate !== info.sampleRate ? { sampleRate } : undefined,
  });
  output.addAudioTrack(source);
  const cancel = () => { void output.cancel().catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    signal.throwIfAborted();
    await output.start();
    let last = -1;
    for await (const block of renderPlan(track, info, plan, 0, signal)) {
      const planar = new Float32Array(block.size * info.channels);
      block.data.forEach((channel, index) => planar.set(channel, index * block.size));
      const sample = new AudioSample({
        data: planar, format: 'f32-planar', numberOfChannels: info.channels,
        sampleRate: info.sampleRate, timestamp: block.output / info.sampleRate,
      });
      try {
        await source.add(sample);
      } finally {
        sample.close();
      }
      const percent = Math.floor((block.output + block.size) / plan.frames * 99);
      if (percent > last) progress((last = percent) / 100);
    }
    source.close();
    await output.finalize();
    signal.throwIfAborted();
    return blob?.finish(container.mime);
  } catch (error) {
    await output.cancel().catch(() => {});
    if (error instanceof OutputLimitError) throw new MediaFailure('outputSize');
    throw error;
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}
