import { supportsAudioWasm } from '../media/wasm';
import { decode, inspect, openInput } from './media';
import { Whisper, loadWhisper } from './models';
import { enhanceSpeech } from './gain';
import { rate, speech, windows } from './samples';
import type { Failure, Request, Update } from './transcript';

function send(update: Update) { self.postMessage(update); }

let whisper: Whisper | undefined;
let stage: Failure;

async function transcribe(job: Extract<Request, { type: 'run' }>, input: ReturnType<typeof openInput>, signal: AbortSignal) {
  const { track } = job;
  stage = 'decode';
  const source = speech(decode(input, track, signal));
  const first = await source.next();
  if (first.done) return;
  const offset = track.startSample + first.value.start;
  const length = Math.round(track.frames * rate / track.sampleRate);
  let last = -1;
  function progress(position: number) {
    const percent = Math.min(99, Math.floor((position + offset - track.startSample) * 100 / length));
    if (percent !== last) send({ type: 'progress', fraction: percent / 100 });
    last = percent;
  }

  async function* blocks() {
    if (!first.done) yield first.value.samples;
    for await (const block of source) yield block.samples;
  }
  try {
    if (!whisper) {
      if (!self.crossOriginIsolated || typeof SharedArrayBuffer === 'undefined' || !await supportsAudioWasm()) {
        stage = 'isolation';
        throw new Error('Shared memory required');
      }
      stage = 'download';
      const { runtime, weights } = await loadWhisper(send, signal);
      stage = 'init';
      send({ type: 'initializing' });
      whisper = new Whisper(runtime);
      await whisper.init(weights);
    }
    stage = 'decode';
    progress(0);
    let language = job.language;
    // Pull the next window only after the current native invocation finishes.
    const audio = job.enhance ? enhanceSpeech(blocks()) : blocks();
    for await (const window of windows(audio)) {
      stage = 'inference';
      const start = offset + window.start;
      const count = window.samples.length;
      const result = await whisper.infer(window.samples, language);
      if (language === 'auto') {
        if (!result.detected) throw new Error('Language detection failed');
        language = result.detected;
      }
      const time = (seconds: number) => (start + Math.min(count, Math.round(seconds * rate))) / rate;
      send({ type: 'confirmed', ...(job.language === 'auto' && { language }), segments: result.segments.map(raw => ({
        raw, offset: start, start: time(raw.start), end: time(raw.end),
      })) });
      progress(window.start + count);
      stage = 'decode';
    }
  } finally {
    await source.return(undefined);
  }
}

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  const controller = new AbortController();
  try {
    if (data.type === 'release') {
      await whisper?.release();
      send({ type: 'released' });
      return;
    }
    stage = 'unreadable';
    const input = openInput(data.file);
    try {
      if (data.type === 'inspect') {
        const media = await inspect(input);
        send(typeof media === 'string' ? { type: 'error', reason: media } : { type: 'media', media });
      } else {
        await transcribe(data, input, controller.signal);
        send({ type: 'done' });
      }
    } finally {
      input.dispose();
    }
  } catch {
    controller.abort();
    send({ type: 'error', reason: stage });
  }
};
