import { describe, expect, it } from 'vitest';
import { blurAlpha, outlineCoverage } from '../src/tools/telegram-sticker-maker/alpha-effects';
import { chooseStickerEncoding } from '../src/tools/telegram-sticker-maker/encoding';
import { alphaBounds, effectExtents, stickerLayout } from '../src/tools/telegram-sticker-maker/geometry';
import { fitsStickerDimensions, stickerDefaults, stickerTargets } from '../src/tools/telegram-sticker-maker/spec';
import { frameFor } from '../src/tools/background-remover/composition';

describe('Telegram static sticker geometry', () => {
  it('defines the three byte budgets and scales Photo effects to the target', () => {
    expect(Object.values(stickerTargets).map(item => item.bytes)).toEqual([512_000, 128_000, 128_000]);
    const photo = stickerDefaults();
    const emoji = stickerDefaults('photo', 'emoji');
    const artwork = stickerDefaults('artwork');
    expect(photo.removal.model).toBe('u2netp');
    expect(photo.composition).toMatchObject({ padding: 0.05, outline: { enabled: true, width: 6 } });
    expect(effectExtents(photo.composition, 'sticker')).toMatchObject({ stroke: 6, blur: 5, dy: 4, left: 21, right: 21 });
    expect(effectExtents(emoji.composition, 'emoji')).toMatchObject({ stroke: 1, blur: 1, dy: 1, left: 4, right: 4 });
    expect(artwork.removal.model).toBe('original');
    expect(artwork.composition).toMatchObject({ padding: 0.02, outline: { enabled: false }, shadow: { enabled: false } });
    expect(photo.encoding.format).toBe('auto');
  });

  it.each([[15, 500], [500, 15], [375, 375], [1, 8000]])(
    'fits %i×%i without stretching and reserves visible effect space', (width, height) => {
      const settings = stickerDefaults().composition;
      const plan = stickerLayout({ width, height }, 'sticker', settings);
      expect(fitsStickerDimensions('sticker', plan)).toBe(true);
      expect(plan.drawWidth / plan.drawHeight).toBeCloseTo(width / height, 9);
      const { left, right, top, bottom } = plan.effects;
      expect(plan.x - left).toBeGreaterThanOrEqual(26);
      expect(plan.y - top).toBeGreaterThanOrEqual(26);
      expect(plan.x - left).toBeCloseTo(plan.width - plan.x - plan.drawWidth - right);
      expect(plan.y - top).toBeCloseTo(plan.height - plan.y - plan.drawHeight - bottom);
      expect(stickerLayout({ width, height }, 'sticker', { ...settings, square: true })).toMatchObject({ width: 512, height: 512 });
      for (const target of ['emoji', 'icon'] as const) {
        expect(stickerLayout({ width, height }, target, settings)).toMatchObject({ width: 100, height: 100 });
        expect(fitsStickerDimensions(target, { width: 100, height: 99 })).toBe(false);
      }
    },
  );

  it('retains separate soft components and indexes a source mask in crop coordinates', () => {
    const data = new Uint8ClampedArray([0, 0, 0, 120, 0, 0, 0, 0, 0, 0, 0, 255, 0, 0, 0, 255]);
    const pixels = { width: 2, height: 2, data } as ImageData;
    const mask = new Uint8ClampedArray([0, 0, 128, 255, 0, 0, 0, 16, 0]);
    expect(alphaBounds(pixels, mask, 2, 4)).toEqual({ x: 0, y: 0, width: 2, height: 2 });
    expect([data[3], data[7], data[11], data[15]]).toEqual([60, 0, 0, 16]);
    data[3] = 0;
    data[15] = 1;
    expect(alphaBounds(pixels)).toEqual({ x: 1, y: 1, width: 1, height: 1 });
  });

  it('shares rotation and flip projection with Background Remover', () => {
    const frame = frameFor({ crop: { x: 8, y: 5, width: 50, height: 20 }, turns: 1, flipX: true, flipY: false });
    expect(frame).toMatchObject({ width: 20, height: 50 });
    expect(frame.outputPoint({ x: 8, y: 5 })).toEqual({ x: 0, y: 0 });
    expect(frame.outputPoint({ x: 58, y: 25 })).toEqual({ x: 20, y: 50 });
  });

  it('keeps translucent foreground and holes while clipping a wide soft fringe', () => {
    const width = 31, height = 19;
    const alpha = new Uint8ClampedArray(width * height);
    const index = (x: number, y: number) => y * width + x;
    for (let y = 5; y <= 13; y++) {
      for (let x = 5; x <= 13; x++) {
        if (x === 5 || x === 13 || y === 5 || y === 13) alpha[index(x, y)] = 240;
      }
      alpha[index(4, y)] = 95;
      alpha[index(3, y)] = 55;
      alpha[index(2, y)] = 24;
    }
    alpha[index(6, 5)] = 137;
    alpha[index(24, 5)] = 54;
    alpha[index(25, 6)] = 36;
    alpha[index(26, 7)] = 40;

    const stroke = outlineCoverage(alpha, width, height, 2);
    expect([2, 3, 4, 5].map(x => stroke[index(x, 9)])).toEqual([0, 255, 255, 240]);
    expect(stroke[index(6, 5)]).toBe(137);
    expect(stroke[index(9, 9)]).toBe(0);
    expect(stroke[index(24, 5)]).toBe(54);
    expect(stroke[index(26, 7)]).toBe(40);
    expect(stroke[index(26, 9)]).toBe(255);
    expect(stroke[index(28, 8)]).toBeGreaterThan(0);
    expect(stroke[index(28, 8)]).toBeLessThan(255);
  });

  it('retains faint material connected to opaque artwork', () => {
    const width = 18, height = 13;
    const index = (x: number, y: number) => y * width + x;
    const alpha = new Uint8ClampedArray(width * height);
    for (let y = 4; y <= 8; y++) {
      for (let x = 3; x <= 13; x++) alpha[index(x, y)] = x <= 7 ? 255 : 56;
    }
    const stroke = outlineCoverage(alpha, width, height, 1);
    expect(stroke[index(12, 6)]).toBe(56);
    expect(stroke[index(14, 6)]).toBe(255);
    expect(stroke[index(15, 6)]).toBe(0);
  });

  it('matches Euclidean expansion at image edges and overlapping contours', () => {
    const width = 9, height = 5;
    const positions = [0, 7, 14, 21, 32, 44];
    const alpha = Uint8ClampedArray.from({ length: width * height }, (_, i) => positions.includes(i) ? 255 : 0);
    for (const radius of [1, 3, 7, 15]) {
      const expected = alpha.map((_, index) => {
        const distance = Math.min(...positions.map(point => Math.hypot(
          index % width - point % width, Math.floor(index / width) - Math.floor(point / width),
        )));
        return 255 * Math.max(0, Math.min(1, radius + 1 - distance));
      });
      expect(outlineCoverage(alpha, width, height, radius)).toEqual(expected);
    }
  });

  it('outlines even entirely faint material and leaves empty frames clear', () => {
    const alpha = new Uint8ClampedArray(25);
    expect(outlineCoverage(alpha, 5, 5, 1)).toEqual(alpha);
    alpha[12] = 5;
    const stroke = outlineCoverage(alpha, 5, 5, 1);
    expect(stroke[12]).toBe(5);
    expect(stroke[11]).toBe(255);
    expect(stroke[6]).toBe(149);
    expect(stroke[10]).toBe(0);
  });

  it('keeps the soft shadow bounded', () => {
    const edge = 15, center = 7 * edge + 7;
    const alpha = new Uint8ClampedArray(edge ** 2);
    alpha[center] = 128;
    const shadow = blurAlpha(alpha, edge, edge, 1);
    expect(shadow[center]).toBeGreaterThan(shadow[center - 3]);
    expect(shadow[center - 4]).toBe(0);
  });
});

describe('Telegram static encoding policy', () => {
  const candidate = (format: string, size: number) => new Blob([new Uint8Array(size)], { type: 'image/' + format });

  it('keeps a fitting PNG in Auto and never substitutes for explicit PNG or WebP', async () => {
    const formats: string[] = [];
    const encode = async (format: string, quality?: number) => {
      formats.push(quality === undefined ? format : `${format}@${quality}`);
      return candidate(format, 20);
    };
    expect((await chooseStickerEncoding({ format: 'auto' }, 20, encode)).format).toBe('png');
    expect((await chooseStickerEncoding({ format: 'png' }, 10, encode)).blob.size).toBe(20);
    expect((await chooseStickerEncoding({ format: 'webp', quality: 1 }, 10, encode)).quality).toBe(1);
    expect(formats).toEqual(['png', 'png', 'webp@1']);
    await expect(chooseStickerEncoding({ format: 'webp' }, 100, async () => candidate('png', 20))).rejects.toThrow('output');
  });

  it('uses bounded WebP presets and retains the smallest verified candidate for an oversize result', async () => {
    const qualities: (number | undefined)[] = [];
    const encode = async (format: string, quality?: number) => {
      qualities.push(quality);
      return candidate(format, quality === 0.84 ? 25 : 90);
    };
    expect((await chooseStickerEncoding({ format: 'auto' }, 25, encode)).quality).toBe(0.84);
    expect(qualities).toEqual([undefined, 0.95, 0.84]);
    qualities.length = 0;
    expect((await chooseStickerEncoding({ format: 'auto' }, 24, encode)).blob.size).toBe(25);
    expect(qualities).toEqual([undefined, 0.95, 0.84, 0.72, 0.55, 0.35, 0.15, 0.03]);
  });
});
