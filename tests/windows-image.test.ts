import { describe, expect, it } from 'vitest';
import { encodeBmp } from '../src/tools/image/bmp';
import { icoSizes, packIco } from '../src/tools/image/ico';
import { iconDirectory, readIconDib } from '../src/tools/image/ico-reader';
import { outputAvailable } from '../src/tools/image/output';
import type { Capabilities } from '../src/tools/image/browser-codec';
import { desktopImageLimits, mobileImageLimits, avifFits } from '../src/tools/image/limits';
import { recommendations, sameSettings, validSettings } from '../src/tools/image-converter/presets';

function dib(depth: number, width = 2, palette = 0) {
  const stride = Math.ceil(width * depth / 32) * 4;
  const data = new Uint8Array(40 + 4 * palette + stride + 4);
  const view = new DataView(data.buffer);
  view.setUint32(0, 40, true);
  view.setUint32(4, width, true);
  view.setUint32(8, 2, true);
  view.setUint16(12, 1, true);
  view.setUint16(14, depth, true);
  view.setUint32(32, palette, true);
  data[data.length - 4] = 128;
  return { data, view };
}

describe('Windows image conversions', () => {
  it('prioritizes real alpha, otherwise applies AND to BGR and indexed pixels', () => {
    for (const bits of [24, 32]) {
      const { data, view } = dib(bits);
      data.set([7, 8, 9], 40 + bits / 8);
      expect([...readIconDib(view, 2, 1, bits).rgba]).toEqual([0, 0, 0, 0, 9, 8, 7, 255]);
      if (bits === 32) {
        data[43] = 128;
        expect([...readIconDib(view, 2, 1, bits).rgba]).toEqual([0, 0, 0, 128, 9, 8, 7, 0]);
      }
    }
    for (const bits of [1, 4, 8]) {
      const { data, view } = dib(bits, 2, 2);
      data[46] = 255;
      data[bits === 8 ? 49 : 48] = bits === 1 ? 64 : 1;
      expect([...readIconDib(view, 2, 1, bits).rgba]).toEqual([0, 0, 0, 0, 255, 0, 0, 255]);
      expect(() => readIconDib(view, 2, 2, bits)).toThrow();
      expect(() => readIconDib(new DataView(data.buffer, 0, data.length - 1), 2, 1, bits)).toThrow();
    }
  });

  it('prefers the largest valid payload and skips an out-of-bounds directory entry', async () => {
    const blob = packIco(icoSizes.map(size => {
      const png = new Uint8Array(33);
      const v = new DataView(png.buffer);
      [0x89504e47, 0x0d0a1a0a, 13, 0x49484452, size, size].forEach((n, i) => v.setUint32(i * 4, n));
      return { size, png };
    }));
    const view = new DataView(await blob.arrayBuffer());
    expect(iconDirectory(view, blob.size).map(i => i.width)).toEqual([...icoSizes].reverse());
    view.setUint32(6 + 6 * 16 + 12, 0xffffffff, true);
    const remaining = iconDirectory(view, blob.size);
    expect(remaining).toHaveLength(6);
    expect(remaining[0]).toMatchObject({ width: 128, height: 128, offset: 6 + 16 * 7 + 33 * 5 });
    view.setUint16(2, 2, true);
    expect(() => iconDirectory(view, blob.size)).toThrow();
  });

  it.each([1, 2, 3, 4, 5])('encodes aligned bottom-up BGR rows and explicitly masked BGRA at width %i', async width => {
    const ctx = { getImageData: () => ({ data: Uint8Array.from({ length: width * 8 }, (_, i) => i) }) } as unknown as CanvasRenderingContext2D;
    for (const alpha of [false, true]) {
      const buf = await encodeBmp(ctx, width, 2, alpha).arrayBuffer();
      const v = new DataView(buf);
      const offset = v.getUint32(10, true), channels = alpha ? 4 : 3;
      const stride = Math.ceil(width * channels / 4) * 4;
      expect(v.getUint16(0)).toBe(0x424d);
      expect(v.getUint32(2, true)).toBe(buf.byteLength);
      expect(buf.byteLength).toBe(offset + stride * 2);
      expect(v.getUint16(28, true)).toBe(channels * 8);
      if (alpha) expect(v.getUint32(66, true)).toBe(0xff000000);
      expect(v.getUint8(offset)).toBe(width * 4 + 2);
      expect([...new Uint8Array(buf, offset + stride, channels)]).toEqual(alpha ? [2, 1, 0, 3] : [2, 1, 0]);
    }
  });

  it('checks runtime dependencies and only compares active settings', () => {
    const caps = { png: { supported: false }, bmp: { supported: true } } as Capabilities;
    expect(outputAvailable(caps, 'bmp')).toBe(true);
    expect(outputAvailable(caps, 'ico')).toBe(false);
    const icon = recommendations.ico.settings;
    expect(validSettings({ ...icon, sizes: [] })).toBe(false);
    expect(validSettings({ ...icon, sizes: [16, 16] })).toBe(false);
    expect(sameSettings(icon, { ...icon, sizes: [16] })).toBe(false);
    expect(sameSettings(icon, { ...icon, cover: true })).toBe(false);
    expect(sameSettings(icon, { ...icon, jpegBackground: '#000000' })).toBe(true);
    expect(sameSettings(icon, { ...icon, transparent: false })).toBe(false);
  });
});

it('keeps conservative mobile and full-chroma AVIF caps independent of input limits', () => {
  expect(avifFits(3840, 2160, mobileImageLimits)).toBe(false);
  expect(avifFits(3840, 2160, desktopImageLimits, true)).toBe(true);
  expect(avifFits(4032, 3024, desktopImageLimits)).toBe(true);
  expect(avifFits(4032, 3024, desktopImageLimits, true)).toBe(false);
  expect(avifFits(4096, 4096, desktopImageLimits)).toBe(false);
  expect(desktopImageLimits.pixels).toBeGreaterThan(4096 ** 2);
});
