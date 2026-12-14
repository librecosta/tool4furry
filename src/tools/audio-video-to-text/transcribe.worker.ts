import { supportsAudioWasm } from '../media/wasm';
import { decode, inspect, openInput } from './media';
import { Whisper, initZipformer, loadModel, type Recognizer } from './models';
import { rate, speech, windows } from './samples';
import type { Failure, Request, Update } from './transcript';

function send(update: Update) { self.postMessage(update); }

let whisper: Whisper | undefined;
let recognizer: Recognizer | undefined;
let stage: Failure;

async function release() {
  recognizer?.free();
  recognizer = undefined;
  await whisper?.release();
  whisper = undefined;
}

async function recognizeChinese(engine: Recognizer, blocks: AsyncIterable<Float32Array>, offset: number,
  progress: (position: number) => void) {
  const stream = engine.createStream();
  if (!stream.handle) throw new Error('Cannot create stream');
  let previous = '', position = 0;
  function commit() {
    const raw = engine.getResult(stream);
    if (raw.text.trim()) {
      const tokenTimes = raw.timestamps.map(time => raw.start_time + time + offset / rate);
      send({ type: 'confirmed', segments: [{ raw, offset, tokenTimes, start: tokenTimes[0] ?? null, end: null }] });
    }
    previous = '';
    send({ type: 'partial', text: '' });
  }
  function drain(final: boolean) {
    while (engine.isReady(stream)) {
      engine.decode(stream);
      if (!final && engine.isEndpoint(stream)) {
        commit();
        engine.reset(stream);
      } else {
        const { text } = engine.getResult(stream);
        if (text !== previous) send({ type: 'partial', text });
        previous = text;
      }
    }
  }

  try {
    const batch = new Float32Array(1600);
    let used = 0;
    for await (const block of blocks) {
      stage = 'inference';
      for (let i = 0; i < block.length;) {
        const count = Math.min(batch.length - used, block.length - i);
        batch.set(block.subarray(i, i + count), used);
        used += count;
        i += count;
        if (used === batch.length) {
          stream.acceptWaveform(rate, batch);
          drain(false);
          position += used;
          used = 0;
        }
      }
      progress(position);
      stage = 'decode';
    }
    stage = 'inference';
    if (used) stream.acceptWaveform(rate, batch.subarray(0, used));
    stream.acceptWaveform(rate, new Float32Array(12800));
    stream.inputFinished();
    drain(true);
    commit();
  } finally {
    stream.free();
  }
}

async function transcribe(job: Extract<Request, { type: 'run' }>, input: ReturnType<typeof openInput>, signal: AbortSignal) {
  const { model, track } = job;
  if ((model === 'whisper' && recognizer) || (model === 'zipformer' && whisper)) await release();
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
    if (!whisper && !recognizer) {
      if (model === 'whisper' && (!self.crossOriginIsolated || typeof SharedArrayBuffer === 'undefined' || !await supportsAudioWasm())) {
        stage = 'isolation';
        throw new Error('Shared memory required');
      }
      stage = 'download';
      const { runtime, weights, tokens } = await loadModel(model, send, signal);
      stage = 'init';
      send({ type: 'initializing' });
      if (model === 'whisper') {
        whisper = new Whisper(runtime);
        await whisper.init(weights);
      } else if (tokens) recognizer = await initZipformer(runtime, weights, tokens);
    }
    stage = 'decode';
    progress(0);
    if (recognizer) return await recognizeChinese(recognizer, blocks(), offset, progress);
    if (!whisper) throw new Error('Missing model');
    let language = job.language;
    // Pull the next window only after the current native invocation finishes.
    for await (const window of windows(blocks())) {
      stage = 'inference';
      const start = offset + window.start;
      const count = window.samples.length;
      const result = await whisper.infer(window.samples, language);
      if (language === 'auto') {
        if (!result.detected) throw new Error('Language detection failed');
        language = result.detected;
      }
      const time = (seconds: number) => (start + Math.min(count, Math.round(seconds * rate))) / rate;
      send({ type: 'confirmed', language, segments: result.segments.map(raw => ({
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
      await release();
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
