import { describe, expect, it, vi } from 'vitest';
import { exportTranscript, mergeNext, originalLines, splitLine } from '../src/tools/audio-video-to-text/captions';
import { initial, Session } from '../src/tools/audio-video-to-text/session';
import type { Update } from '../src/tools/audio-video-to-text/transcript';
import { enhanceSpeech } from '../src/tools/audio-video-to-text/gain';
import { parseSubtitles } from '../src/tools/subtitle-tools/core';
import { rate, resample, speech, windows } from '../src/tools/audio-video-to-text/samples';
import { joinText, visible } from '../src/tools/audio-video-to-text/transcript';

async function* blocks(input: Float32Array, size: number) {
  for (let i = 0; i < input.length; i += size) {
    const data = input.subarray(i, i + size);
    yield { source: i, size: data.length, data: [data] };
  }
}

async function collect(stream: AsyncIterable<Float32Array>) {
  const parts = await Array.fromAsync(stream);
  const all = new Float32Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.length; }
  return all;
}

describe('transcription timeline', () => {
  it('keeps phase, pitch and the final partial block across 44.1 kHz packet boundaries', async () => {
    const tone = Float32Array.from({ length: 56789 }, (_, i) => Math.sin(2 * Math.PI * 440 * i / 44100));
    const a = await collect(resample(blocks(tone, 1152), 44100));
    const b = await collect(resample(blocks(tone, tone.length), 44100));
    expect(Buffer.from(a.buffer).equals(Buffer.from(b.buffer))).toBe(true);
    expect(a.length).toBe(Math.round(tone.length * rate / 44100));
    for (const i of [419, 7911, 16001]) expect(a[i]).toBeCloseTo(Math.sin(2 * Math.PI * 440 * i / rate), 2);
  });

  it('keeps timestamp gaps and does not replay overlaps', async () => {
    async function* input() {
      yield { source: 0, size: 2, data: [Float32Array.of(1, 1), Float32Array.of(1, 0)] };
      yield { source: 4, size: 2, data: [Float32Array.of(-1, 1)] };
      yield { source: 5, size: 2, data: [Float32Array.of(-1, 0.5)] };
    }
    expect([...(await collect(resample(input(), rate)))]).toEqual([1, 0.5, 0, 0, -1, 1, 0.5]);
  });

  it('removes only full leading silent frames and retains quiet speech and internal silence', async () => {
    const data = new Float32Array(rate * 3);
    const audio = () => resample(blocks(data, 509), rate);
    expect(await Array.fromAsync(speech(audio()))).toEqual([]);
    data[rate + 8003] = 1e-8;
    const [first, tail] = await Array.fromAsync(speech(audio()));
    expect(first.start).toBe(rate + 8000);
    expect(first.samples[3]).toBeGreaterThan(0);
    expect(tail.samples.length).toBe(rate);
  });

  it('splits near a pause with every input sample represented once', async () => {
    const data = new Float32Array(59 * rate + 97).fill(0.5);
    data.fill(0, 25 * rate, 25 * rate + 3200);
    const parts = await Array.fromAsync(windows(resample(blocks(data, 1024), rate)));
    expect(parts[0].samples.length).toBe(25 * rate + 1600);
    let at = 0;
    for (const part of parts) {
      expect(part.start).toBe(at);
      expect(part.samples.length).toBeLessThanOrEqual(28 * rate);
      expect(Buffer.from(part.samples.buffer).equals(Buffer.from(data.buffer, at * 4, part.samples.byteLength))).toBe(true);
      at += part.samples.length;
    }
    expect(at).toBe(data.length);
  });
});

it('joins mixed text without deleting repeated speech or changing decimals and contractions', () => {
  const parts = ['Hello', 'world', '[Music]', '你好', '你好', '3.', '14', 'isn', '’t', 'music', '[music] matters'];
  expect(joinText(parts.filter(visible).map(text => ({ text }))))
    .toBe('Hello world你好你好3.14 isn’t music[music] matters');
  expect(joinText([{ text: 'First\n' }, { text: 'Second\nline' }])).toBe('First\nSecond\nline');
});

it('boosts quiet speech continuously across packet boundaries without clipping or padding the tail', async () => {
  const samples = new Float32Array(64017).fill(0.0002);
  samples[35000] = 0.9;
  async function* packetize(size: number) {
    for (let i = 0; i < samples.length; i += size) yield samples.subarray(i, i + size);
  }
  const a = await collect(enhanceSpeech(packetize(1111)));
  const b = await collect(enhanceSpeech(packetize(samples.length)));
  expect(a.length).toBe(samples.length);
  expect(Buffer.from(a.buffer).equals(Buffer.from(b.buffer))).toBe(true);
  expect(a[0]).toBeGreaterThan(0.02);
  expect(a[35000]).toBeCloseTo(0.96, 5);
  expect(a.at(-1)).toBe(a[0]);
  expect(samples[0]).toBeCloseTo(0.0002);
});

describe('transcript delivery', () => {
  const track = { id: 3, startSample: 52000, channels: 2, sampleRate: 48000, origin: 3.25,
    name: null, language: 'zho', codec: 'aac', frames: 480000 };
  const raw = { start: 0, end: 3, text: 'Hello' };
  const [original] = originalLines([{ start: 3.25, end: 6.25, offset: 52000, raw }]);
  const edit = { ...original, text: '你好 🌿 world' };

  it('stages reruns until success and keeps edits on cancel, failure, silence or a declined replacement', async () => {
    let view = initial;
    let send!: (event: Update) => void;
    vi.stubGlobal('Worker', class {
      onmessage?: (event: { data: Update }) => void;
      constructor() { send = data => this.onmessage?.({ data }); }
      postMessage() {}
      terminate() {}
    });
    const session = new Session(next => { view = next; }, vi.fn());
    const confirm = (text: string) => send({ type: 'confirmed', segments: [
      { start: 3.25, end: 6.25, offset: 52000, raw: { ...raw, text } },
    ] });
    try {
      session.open(new File(['audio'], 'track.mov'));
      send({ type: 'media', media: { tracks: [track], primary: track.id } });
      session.start();
      confirm('Hello');
      send({ type: 'done' });
      const lines = splitLine(edit, 0, track, 5, '00:00:04.678', -1);
      session.edit(lines);
      session.start();
      confirm('partial');
      const stale = send;
      session.cancel();
      expect(view.edited).toEqual(lines);
      session.start();
      stale({ type: 'done' });
      expect(view.status).toBe('reading');
      send({ type: 'error', reason: 'decode' });
      expect(view.edited).toEqual(lines);
      session.start();
      confirm('[music]');
      send({ type: 'done' });
      expect(view.replacement).toBeUndefined();
      expect(await exportTranscript('track.mov', view.edited!, track, 'txt').blob.text()).toBe(edit.text);
      for (const accept of [false, true]) {
        session.start();
        confirm('new');
        send({ type: 'done' });
        expect(view.replacement?.segments[0].raw.text).toBe('new');
        expect(view.segments[0].raw.text).toBe('Hello');
        session.resolveReplacement(accept);
        expect(view.edited).toEqual(accept ? undefined : lines);
      }
      session.edit(originalLines(view.segments));
      session.start();
      confirm('last');
      send({ type: 'done' });
      expect(view.replacement).toBeUndefined();
      expect(view.segments[0].raw.text).toBe('last');
      session.start();
      session.remove();
      send({ type: 'done' });
      expect(view.segments).toEqual([]);
    } finally {
      session.dispose();
      vi.unstubAllGlobals();
    }
  });

  it('round-trips explicit split points on the playback clock in both formats', async () => {
    const lines = splitLine(edit, 0, track, 5, '00:00:04.678', -1);
    expect(lines[0].id).not.toBe(lines[1].id);
    for (const format of ['srt', 'vtt'] as const) {
      const { name, blob } = exportTranscript('track.mov', lines, track, format);
      expect(name).toBe('track.' + format);
      const doc = parseSubtitles(await blob.text());
      expect(doc.format).toBe(format);
      expect(doc.cues.map(cue => [cue.start, cue.end, cue.text]))
        .toEqual([[3250, 4678, '你好 🌿'], [4678, 6250, 'world']]);
      if (format === 'srt') expect(doc.cues.map(cue => cue.id)).toEqual(['1', '2']);
    }
    const merged = mergeNext(lines, 0, track);
    expect(merged.start).toBe(original.start);
    expect(merged.end).toBe(original.end);
    expect(merged.text).toBe(edit.text);
    expect(await exportTranscript('track.mov', lines, track, 'txt').blob.text()).toBe(edit.text);
    expect(joinText(splitLine(original, 0, track, 2, '00:00:05.000', -2))).toBe('Hello');
    expect(original.text).toBe('Hello');
  });

  it('rejects invalid ranges and text boundaries instead of emitting a partial document', () => {
    for (const change of [{ start: '' }, { end: '00:00:02.000' }, { start: '00:00:03.249' },
      { end: '00:00:13.251' }, { text: ' ' }]) {
      expect(() => exportTranscript('a', [edit, { ...edit, ...change }], track, 'srt')).toThrow();
    }
    expect(() => splitLine(edit, 0, track, 4, '00:00:05.000', -1)).toThrow();
    expect(() => splitLine(edit, 0, track, 5, edit.end, -1)).toThrow();
  });
});
