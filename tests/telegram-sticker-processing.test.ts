import { describe, expect, it } from 'vitest';
import { dilateAlpha, blurAlpha } from '../src/tools/telegram-sticker-maker/alpha-effects';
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

  it('uses a circular grayscale dilation and a bounded soft shadow', () => {
    const edge = 15, center = 7 * edge + 7;
    const alpha = new Uint8ClampedArray(edge ** 2);
    alpha[center] = 128;
    const stroke = dilateAlpha(alpha, edge, edge, 2);
    expect(stroke[center + 2]).toBe(128);
    expect(stroke[center + edge * 2 + 1]).toBe(0);
    const shadow = blurAlpha(alpha, edge, edge, 1);
    expect(shadow[center]).toBeGreaterThan(shadow[center - 3]);
    expect(shadow[center - 4]).toBe(0);
  });

  it('matches grayscale disk dilation at the edges and for overlapping coverage', () => {
    const width = 9, height = 5;
    const alpha = Uint8ClampedArray.from({ length: width * height }, (_, index) => (index * 67 + 29) % 253);
    for (const radius of [0, 1, 3, 7, 15]) {
      const expected = alpha.map((_, index) => alpha.reduce((maximum, value, other) => {
        const dx = index % width - other % width;
        const dy = Math.floor(index / width) - Math.floor(other / width);
        return dx ** 2 + dy ** 2 <= radius ** 2 ? Math.max(maximum, value) : maximum;
      }, 0));
      expect(dilateAlpha(alpha, width, height, radius)).toEqual(expected);
    }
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
