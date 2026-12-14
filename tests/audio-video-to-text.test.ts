import { describe, expect, it } from 'vitest';
import { rate, resample, speech, windows } from '../src/tools/audio-video-to-text/samples';
import { joinText } from '../src/tools/audio-video-to-text/transcript';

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
  expect(joinText(parts.map(text => ({ raw: { text, start: 0, end: 1 }, start: 0, end: 1, offset: 0 }))))
    .toBe('Hello world你好你好3.14 isn’t music[music] matters');
});
