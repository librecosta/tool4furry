import { describe, expect, it } from 'vitest';
import { halftoneEngine, mountainDarkness } from '../src/tools/qr-code-generator/engines/halftone/index';
import { imagePlacement } from '../src/tools/qr-code-generator/engines/halftone/image-field';
import { ModuleKind } from '../src/tools/qr-code-generator/matrix/classification';
import { encodeText } from '../src/tools/qr-code-generator/matrix/creative-matrix';

const { matrix } = encodeText('https://example.com', { ecc: 'H', mask: 3, version: 7 });
const defaults = halftoneEngine.defaults;
const local = { ...defaults, source: { kind: 'local' } } as const;
const size = matrix.size * 3;
const blackField = { size, darkness: new Float32Array(size * size).fill(1) };

describe('C2 image halftone', () => {
  it('keeps dark and light centers exact while drawing all eight image positions in both kinds of data cells', () => {
    const { dots, centers } = halftoneEngine.generate(matrix, local, 42, blackField);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const cell = Math.floor(y / 3) * matrix.size + Math.floor(x / 3);
        const isData = matrix.kinds[cell] === ModuleKind.Data;
        const isCenter = x % 3 === 1 && y % 3 === 1;
        const subcell = y * size + x;
        expect(dots[subcell]).toBe(Number(isData && !isCenter));
        expect(centers[subcell]).toBe(isData && isCenter ? matrix.cells[cell] : 0);
      }
    }
  });

  it.each([
    [ModuleKind.Timing, { timing: true }],
    [ModuleKind.Alignment, { alignment: true }],
  ])('integrates only the chosen experimental functional pattern (%s)', (pattern, settings) => {
    const { dots, centers } = halftoneEngine.generate(matrix, { ...local, ...settings }, 42, blackField);
    for (let row = 0; row < matrix.size; row++) {
      for (let col = 0; col < matrix.size; col++) {
        const index = row * matrix.size + col;
        const isIntegrated = matrix.kinds[index] === ModuleKind.Data || matrix.kinds[index] === pattern;
        const start = row * 3 * size + col * 3;
        expect(dots[start]).toBe(Number(isIntegrated));
        expect(centers[start + size + 1]).toBe(isIntegrated ? matrix.cells[index] : 0);
      }
    }
  });

  it('preserves the procedural mountain shape and resamples deterministically with seed and zoom', () => {
    expect(mountainDarkness(69, 29, 100)).toBe(0.88);
    expect(mountainDarkness(0, 99, 100)).toBe(0.82);
    expect(mountainDarkness(0, 0, 100)).toBeLessThan(0.05);
    const original = halftoneEngine.generate(matrix, defaults, 42);
    expect(halftoneEngine.generate(matrix, defaults, 42)).toEqual(original);
    expect(halftoneEngine.generate(matrix, defaults, 43).dots).not.toEqual(original.dots);
    const zoomed = halftoneEngine.generate(matrix, { ...defaults, zoom: 2, x: 1 }, 42);
    expect(zoomed.dots).not.toEqual(original.dots);
    expect(zoomed.centers).toEqual(original.centers);
  });

  it('checks source identities, bounded controls and the matching image field', () => {
    const asset = { ...defaults, source: { kind: 'asset', id: 'winter-wolf', revision: 1 } };
    expect(halftoneEngine.validate(asset)).toEqual(asset);
    expect(() => halftoneEngine.validate({ ...asset, source: { ...asset.source, url: 'data:image/png' } })).toThrow();
    expect(() => halftoneEngine.validate({ ...defaults, source: { kind: 'asset', id: '../bad', revision: 1 } })).toThrow();
    expect(() => halftoneEngine.validate({ ...defaults, timing: 'true' })).toThrow();
    expect(() => halftoneEngine.validate({ ...defaults, contrast: Number.NaN })).toThrow();
    expect(() => halftoneEngine.validate({ ...defaults, zoom: 9 })).toThrow();
    expect(() => halftoneEngine.generate(matrix, local, 42)).toThrow();
    expect(() => halftoneEngine.generate(matrix, local, 42, { size, darkness: new Float32Array(1) })).toThrow();
  });
});

it('positions image crops and letterboxing consistently in subcell coordinates', () => {
  const centered = { zoom: 1, x: 0, y: 0 };
  expect(imagePlacement(400, 200, 90, { ...centered, fit: 'cover' })).toEqual({ x: -45, y: 0, width: 180, height: 90 });
  expect(imagePlacement(400, 200, 90, { ...centered, fit: 'contain' })).toEqual({ x: 0, y: 22.5, width: 90, height: 45 });
  expect(imagePlacement(400, 200, 90, { fit: 'cover', zoom: 2, x: 1, y: -1 })).toEqual({ x: -270, y: -0, width: 360, height: 180 });
});
