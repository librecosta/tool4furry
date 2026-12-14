import { describe, expect, it } from 'vitest';
import { BlobOutput, OutputLimitError } from '../src/tools/media/audio-output';
import { extractionWindow, outputName, plan, recommended, samePlan, type Track } from '../src/tools/video-to-audio/core';

const caps = { wasm: true, native: [] };
const stereo: Track = {
  id: 2, codec: 'aac', channels: 2, rate: 48000, duration: 4, decodable: true, name: null, language: 'eng',
};

describe('video audio planning and delivery', () => {
  it('preserves an undecodable track on copy and never substitutes a transcode for a missing mapping', () => {
    const original = recommended('original').settings;
    const track = { ...stereo, decodable: false, channels: 6 };
    expect(plan(track, original, caps)).toMatchObject({ original: true, format: 'm4a', channels: 6 });
    expect(plan({ ...track, codec: 'ac3' }, original, caps)).toBe('copy');
    expect(plan(track, recommended('mp3').settings, caps)).toBe('decode');
  });

  it('does not let encoder fallback silently change channels or cap low-rate MP3 at 160 kbps', () => {
    const mp3 = recommended('mp3').settings;
    const surround = { ...stereo, channels: 6 };
    expect(plan(surround, mp3, caps)).toBe('channels');
    expect(plan(surround, { ...mp3, channels: 2 }, caps)).toMatchObject({ channels: 2 });
    const low = { ...stereo, rate: 16000, channels: 1 };
    expect(plan(low, { ...mp3, channels: 'downmix' }, caps)).toMatchObject({ channels: 1 });
    expect(plan(surround, { ...mp3, channels: 'downmix' }, caps)).toMatchObject({ channels: 2 });
    expect(plan(low, { ...mp3, rate: 16000 }, caps)).toBe('encode');
    expect(plan(low, mp3, caps)).toMatchObject({ rate: 48000, bitrate: 192, channels: 1 });
    expect(plan(low, { ...mp3, bitrate: 128 }, caps)).toMatchObject({ rate: 16000 });
  });

  it('keeps a result for an equivalent effective rate but distinguishes copying from encoding', () => {
    const settings = recommended('mp3').settings;
    const source = { ...stereo, codec: 'mp3' as const };
    const auto = plan(source, settings, caps);
    expect(samePlan(auto, plan(source, { ...settings, rate: 48000 }, caps))).toBe(true);
    expect(samePlan(auto, plan(source, recommended('original').settings, caps))).toBe(false);
  });

  it('maps a half-open local clip to audio frames on the media clock, including a delayed track', () => {
    const clip = { start: 1.037, end: 2.513 };
    const window = extractionWindow(0.75, 4.75, 48000, clip)!;
    expect(Math.round((window.start - 0.75) * 48000)).toBe(49776);
    expect(Math.round((window.end - window.start) * 48000)).toBe(70848);
    expect(extractionWindow(0.75, 4.75, 48000)).toEqual({ start: 0.75, end: 4.75 });
    expect(extractionWindow(0.75, 4.75, 48000, { start: 1, end: 4.1 })).toBeUndefined();
    expect(extractionWindow(0, 4, 48000, { start: 1, end: 1.000001 })).toBeUndefined();
  });

  it('respects the remaining byte budget on positional rewrites and gaps', async () => {
    const output = new BlobOutput(5);
    const write = (position: number, ...data: number[]) => output.write({ type: 'write', position, data: Uint8Array.from(data) });
    write(2, 1, 2, 3);
    write(0, 4, 5, 6);
    expect(() => write(5, 1)).toThrow(OutputLimitError);
    expect([...await output.finish('audio/wav').bytes()]).toEqual([4, 5, 6, 2, 3]);
  });

  it('keeps colliding base names distinct even when extensions or case differ', () => {
    const used = new Set<string>();
    expect(outputName('Take.mp4', '', 'mp3', used)).toBe('Take.mp3');
    expect(outputName('take.mov', '', 'mp3', used)).toBe('take (2).mp3');
  });
});
