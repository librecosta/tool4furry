import { AudioWriteError } from '../media/audio-file';
import { OutputLimitError } from '../media/audio-output';
import { audioTiming } from '../media/audio-timing';
import { analyzePeaks, pcm } from '../media/pcm';
import type { Request, Response } from './task';
import { capabilities, extract, ExtractionError, inspect, withVideoAudio } from './media';

let controller: AbortController;
let resume: (() => void) | undefined;
const send = (response: Response, transfer: Transferable[] = []) => self.postMessage(response, { transfer });
const progress = (value: number) => send({ type: 'progress', value });

async function run(request: Request, signal: AbortSignal) {
  if (request.type === 'capabilities') return capabilities();
  if (request.type === 'inspect') return withVideoAudio(request.file, inspect);
  return withVideoAudio(request.file, async (input, tracks) => {
    if (request.type === 'extract') return extract(input, tracks, request, signal, progress,
      value => send({ type: 'stage', value }));

    const track = tracks.find(t => t.id === request.track.id);
    if (!track) throw new ExtractionError('noTrack');
    if (request.type === 'overview') {
      const timing = await audioTiming(track);
      if (!timing) throw new ExtractionError('invalid');
      const { rate, channels } = request.track;
      const info = { origin: timing.origin, sampleRate: rate, channels, frames: Math.round(timing.duration * rate) };
      send({ type: 'timing', info });
      return analyzePeaks(track, info, 0, info.frames, 8192, signal, progress);
    }
    const { info, from, to } = request;
    let played = false;
    for await (const { data, size, source } of pcm(track, info, from, to, signal)) {
      signal.throwIfAborted();
      await new Promise<void>(resolve => {
        resume = resolve;
        send({ type: 'samples', block: { data, size, output: source } }, data.map(ch => ch.buffer));
      });
      played = true;
    }
    if (!played) throw new ExtractionError('decode');
  });
}

self.onmessage = ({ data }: MessageEvent<Request | 'cancel' | 'ack'>) => {
  if (data === 'cancel' || data === 'ack') {
    if (data === 'cancel') controller.abort();
    resume?.();
    resume = undefined;
    return;
  }
  controller = new AbortController();
  void run(data, controller.signal).then(
    value => send({ type: 'done', value }),
    error => send({ type: 'error', code: error instanceof ExtractionError ? error.code
      : error instanceof OutputLimitError ? 'outputSize' : error instanceof AudioWriteError ? 'write'
      : data.type === 'inspect' ? 'invalid' : data.type === 'capabilities' ? 'worker'
      : data.type !== 'extract' ? 'decode' : data.spec.original ? 'copy' : 'encode' }),
  );
};
