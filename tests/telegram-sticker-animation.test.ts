import { Blob } from 'node:buffer';
import { describe, expect, it } from 'vitest';
import { canEncodeRange, frameSchedule, videoBitrates, videoBudgets } from '../src/tools/telegram-sticker-maker/animation-spec';
import { inspectGif } from '../src/tools/telegram-sticker-maker/gif';
import { unionBounds } from '../src/tools/telegram-sticker-maker/render';
import { stickerLayout } from '../src/tools/telegram-sticker-maker/geometry';
import { stickerDefaults } from '../src/tools/telegram-sticker-maker/spec';
import { defaultPackName, packDefaults, planPack } from '../src/tools/telegram-sticker-maker/pack';
import type { StickerItem } from '../src/tools/telegram-sticker-maker/session';

describe('Telegram video sticker contract', () => {
  it('keeps every production budget separate and never extends the timeline', () => {
    expect(videoBudgets).toEqual({ sticker: 256000, emoji: 64000, icon: 32000 });
    expect([12, 15, 24, 30].map(fps => frameSchedule(3, fps as 12 | 15 | 24 | 30).length)).toEqual([36, 45, 72, 90]);
    const frames = frameSchedule(.617, 24);
    const last = frames.at(-1)!;
    expect(last.time + last.duration).toBeCloseTo(.617, 10);
    expect(frameSchedule(3.001, 30)).toEqual([]);
    expect(frameSchedule(.03, 30)).toEqual([]);
  });

  it('validates the range after speed changes and bounds automatic attempts', () => {
    const settings = { fps: 30 as const, speed: 1, bitrate: null };
    expect(canEncodeRange({ start: .123, end: 4.123 }, settings, 8)).toBe('rangeLong');
    expect(canEncodeRange({ start: .123, end: 4.123 }, { ...settings, speed: 2 }, 8)).toBeUndefined();
    expect(canEncodeRange({ start: .123, end: .193 }, { ...settings, speed: 4 }, 8)).toBe('rangeShort');
    const rates = videoBitrates('icon', 3, null);
    expect(rates).toHaveLength(4);
    expect(rates).toEqual([...rates].sort((a, b) => b - a));
    expect(videoBitrates('emoji', 3, 125)).toEqual([125000]);
  });

  it('uses a union across frames and leaves the source frame bounds intact', () => {
    const first = { x: 2, y: 3, width: 5, height: 1 };
    const second = { x: 7, y: 1, width: 3, height: 6 };
    expect(unionBounds(first, second)).toEqual({ x: 2, y: 1, width: 8, height: 6 });
    expect(first).toEqual({ x: 2, y: 3, width: 5, height: 1 });
    expect(unionBounds(undefined, second)).toEqual(second);
  });

  it('aligns coded VP9 dimensions without changing scale or the sticker long edge', () => {
    const settings = stickerDefaults('animation').composition;
    const source = { width: 96, height: 64 };
    const still = stickerLayout(source, 'sticker', settings);
    const video = stickerLayout(source, 'sticker', settings, 2);
    expect(still.height).toBe(349);
    expect(video).toMatchObject({ width: 512, height: 350, scale: still.scale });
  });

  it('distinguishes one GIF image descriptor from an animation without decoding compressed pixels', async () => {
    const single = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    const image = single.subarray(single.indexOf(0x2c), -1);
    const multiple = new Blob([single.subarray(0, -1), image, Uint8Array.of(0x3b)]);
    expect(await inspectGif(new Blob([single]) as unknown as globalThis.Blob)).toMatchObject({ animated: false });
    expect(await inspectGif(multiple as unknown as globalThis.Blob)).toMatchObject({ animated: true });
  });

  it('filters by workbench type and keeps CSV fields in export order', async () => {
    const blob = new Blob(['output']) as unknown as globalThis.Blob;
    const source = (name: string, format: 'webm' | 'png') => ({
      file: { name }, emoji: '🦊', name: '', output: {
        status: 'ready', blob, poster: blob, format, width: 100, height: 100, bytes: 6, duration: .617, fps: 22.69,
      },
    }) as StickerItem;
    const files = [source('Sample.png', 'png'), source('Name.MOV', 'webm'), source('name.gif', 'webm')];
    const result = planPack(files, 'emoji', { ...packDefaults, csv: true }, true);
    expect(result.name).toBe(defaultPackName('emoji', true));
    expect(result.entries.map(file => file.name)).toEqual(['Name.webm', 'name (2).webm', 'stickers.csv']);
    expect(result.skipped).toBe(1);
    expect(await result.entries.at(-1)!.blob.text()).toContain('duration_seconds,fps');
    expect(planPack(files, 'emoji', packDefaults).entries.map(file => file.name)).toEqual(['Sample.png']);
  });
});
