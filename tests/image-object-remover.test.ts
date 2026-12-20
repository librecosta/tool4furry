import { describe, expect, it } from 'vitest';
import { Editor } from '../src/tools/image-object-remover/editor';
import { prediction, prepare, roi, snapshot } from '../src/tools/image-object-remover/repair';
import { quickRepair } from '../src/tools/image-object-remover/telea';

function image(width: number, height: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set([255, 127, 0, 255], i);
  return new Editor(width, height, data);
}

describe('local inpainting', () => {
  it('keeps a single half-open square for distant holes, shifts edges and centers short axes', () => {
    const box = { x: 0, y: 10, width: 800, height: 60 };
    const size = { width: 1800, height: 120 };
    expect(roi(size, box, 'standard')).toMatchObject({ left: 0, top: -488, side: 1056, radius: 3 });
    expect(roi(size, box, 'tight').side).toBe(896);
    expect(roi(size, box, 'wide').side).toBe(1312);
    expect(roi(size, { ...box, x: 1000 }, 'standard').left).toBe(744);
  });

  it('samples known RGB in NCHW, dilates only the input hole and writes only selected RGB', () => {
    const e = image(512, 512);
    e.rgba[3] = 0;
    for (const x of [80, 110]) e.rectangle({ x, y: 70, width: 1, height: 1 });
    const job = snapshot(e, 'ai', 'standard');
    const { x, region } = prepare(job);
    const n = 512 ** 2, p = 70 * 512 + 80;
    expect([x[p], x[p + 2], x[p + 3], x[n + p], x[3 * n + p]]).toEqual([-0.5, -0.5, 0.5, 0, 0]);
    expect(x[n + p + 3]).toBe(1);
    expect(x[3 * n + p + 3]).toBe(-1);
    expect(x[n]).toBe(1);
    const y = new Float32Array(3 * n);
    y[p] = -2;
    y[n + p] = 2;
    y[2 * n + p + 30] = -1;
    const before = e.rgba.slice(), after = before.slice();
    after.set([0, 255, 128], p * 4);
    after.set([128, 128, 0], (p + 30) * 4);
    e.clear(prediction(job, region, y));
    expect(Buffer.compare(Buffer.from(e.rgba.buffer), Buffer.from(after.buffer))).toBe(0);
    expect(e.selected).toBe(0);
    e.step('undo');
    expect(Buffer.compare(Buffer.from(e.rgba.buffer), Buffer.from(before.buffer))).toBe(0);
    expect(Buffer.compare(e.mask, job.mask)).toBe(0);
    e.step('redo');
    expect(Buffer.compare(Buffer.from(e.rgba.buffer), Buffer.from(after.buffer))).toBe(0);
  });

  it('uses pixel centers for the inverse transform even with non-integer scale', () => {
    const e = image(600, 600);
    e.rectangle({ x: 17, y: 21, width: 300, height: 1 });
    const job = snapshot(e, 'ai', 'standard');
    const { region } = prepare(job);
    const y = Float32Array.from({ length: 3 * 512 ** 2 }, (_, i) => (i % 512) / 255 - 1);
    const rgb = prediction(job, region, y);
    expect(rgb[3 * 100]).toBe(Math.round(((117.5 / region.scale) - 0.5) / 2));
  });

  it('extends visible color across a transparent contour and restores the full stroke on undo', () => {
    for (const engine of ['ai', 'quick'] as const) {
      const data = new Uint8ClampedArray(16 * 16 * 4);
      for (let i = 0; i < 256; i++) {
        const x = i % 16;
        data.set(x < 7 ? [255, 0, 255, 0] : [24, 120, 240, x === 7 ? 80 : 255], 4 * i);
      }
      const at = 4 * (7 * 16 + 7);
      data.set([200, 10, 20, 80, 5, 8, 9, 255], at);
      const e = new Editor(16, 16, data);
      e.rectangle({ x: 4, y: 7, width: 5, height: 1 });
      const stroke = e.mask.slice();
      const job = snapshot(e, engine, 'tight');
      expect(e.editable).toBe(2);
      const expected = data.slice();
      if (engine === 'ai') {
        const { x, region } = prepare(job);
        const n = 512 ** 2;
        expect(x[0]).toBe(0.5);
        for (const [k, value] of [24, 120, 240].entries())
          expect(x[n * (k + 1)]).toBeCloseTo(value / 127.5 - 1);
        e.clear(prediction(job, region, new Float32Array(n * 3)));
        expected.set([128, 128, 128, 80, 128, 128, 128, 255], at);
      } else {
        e.clear(quickRepair(job));
        expected.set([24, 120, 240, 80, 24, 120, 240, 255], at);
      }
      expect(e.rgba).toEqual(expected);
      expect(e.selected).toBe(0);
      e.step('undo');
      expect(e.mask).toEqual(stroke);
      expect(e.rgba).toEqual(data);
      expect(e.selected).toBe(5);
      expect(e.editable).toBe(2);
      e.step('redo');
      expect(e.rgba).toEqual(expected);
      expect(e.editable).toBe(0);
    }
  });

  it('distinguishes a transparent-only selection from an isolated patch with no source color', () => {
    const data = new Uint8ClampedArray(9 * 9 * 4);
    data[4 * 40 + 3] = 128;
    const e = new Editor(9, 9, data);
    e.rectangle({ x: 0, y: 0, width: 2, height: 1 });
    expect(e.editable).toBe(0);
    expect(() => snapshot(e, 'ai', 'standard')).toThrow('empty');
    e.rectangle({ x: 4, y: 4, width: 1, height: 1 });
    expect(() => prepare(snapshot(e, 'ai', 'standard'))).toThrow('context');
    expect(() => quickRepair(snapshot(e, 'quick', 'standard'))).toThrow('context');
    e.rgba.set([0, 180, 70, 160], 4 * 30);
    expect(quickRepair(snapshot(e, 'quick', 'standard'))).toEqual(new Uint8ClampedArray([0, 180, 70]));
  });

  it('reaches detached antialiasing pixels as the local fill advances', () => {
    const data = new Uint8ClampedArray(12 * 4 * 4);
    for (let x = 0; x < 12; x++) data.set([35, 80, 140, 255], x * 4);
    const fringe = (12 * 2 + 5) * 4;
    data.set([250, 0, 50, 3], fringe);
    const e = new Editor(12, 4, data);
    e.rectangle({ x: 2, y: 0, width: 8, height: 4 });
    e.clear(quickRepair(snapshot(e, 'quick', 'standard')));
    expect([...e.rgba.slice(fringe, fringe + 4)]).toEqual([35, 80, 140, 3]);
  });

  it('gives low-alpha neighbors less influence without fading their straight color', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 0, 128, 0, 0, 255, 51]);
    const e = new Editor(3, 1, data);
    e.rectangle({ x: 1, y: 0, width: 1, height: 1 });
    const [red, green, blue] = quickRepair(snapshot(e, 'quick', 'standard'));
    expect(red).toBeGreaterThan(210);
    expect(green).toBe(0);
    expect(blue).toBeGreaterThan(40);
    expect(Math.abs(red + blue - 255)).toBeLessThanOrEqual(1);
  });

  it('undoes strokes, erasures and separate committed repairs without rerunning inference', () => {
    const e = image(150, 90);
    e.paint({ x: 6, y: 14 }, { x: 144, y: 14 }, 8, false);
    e.finish(true);
    const first = e.mask.slice();
    expect(first.slice(14 * 150 + 6, 14 * 150 + 145).every(Boolean)).toBe(true);
    e.paint({ x: 63, y: 14 }, { x: 82, y: 14 }, 8, true);
    e.finish(true);
    expect(e.mask[14 * 150 + 65]).toBe(0);
    e.step('undo');
    expect(e.mask).toEqual(first);
    e.clear(new Uint8ClampedArray(e.selected * 3).fill(18));
    const once = e.rgba.slice();
    e.rectangle({ x: 55, y: 12, width: 72, height: 12 });
    e.clear(new Uint8ClampedArray(e.selected * 3).fill(36));
    const twice = e.rgba.slice();
    e.step('undo');
    expect(e.rgba).toEqual(once);
    expect(e.selected).toBe(72 * 12);
    e.step('undo');
    e.step('undo');
    expect(e.rgba).toEqual(e.original);
    for (let i = 0; i < 3; i++) e.step('redo');
    expect(e.rgba).toEqual(twice);
  });
});
