import { createHash } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import { moduleShapes, moduleSizeRanges } from '../src/tools/qr-code-generator/engines/module';
import { engineRegistry } from '../src/tools/qr-code-generator/engines/catalog';
import { buildQrDesign, layoutArtwork, maxSvgBytes, renderStyleThumbnail, serializeArtwork } from '../src/tools/qr-code-generator/rendering/artwork';
import { createStandardRecipe, createStyleSample } from '../src/tools/qr-code-generator/recipe/creative';
import { primitiveBounds } from '../src/tools/qr-code-generator/rendering/geometry';
import { ModuleKind } from '../src/tools/qr-code-generator/matrix/classification';
import { displayQrText, editQrText, replaceQrText } from '../src/tools/qr-code-generator/qr-input';

it.each([1, 2, 6, 7, 14, 32, 40])('renders exact standard cells at version %i with a protected quiet zone', version => {
  const recipe = createStandardRecipe('A1');
  const { artwork, matrix } = buildQrDesign({ ...recipe, encoding: { ...recipe.encoding, version, mask: 0 } });
  const minimum = Math.max(128, 2 * (matrix.size + 8));
  const size = minimum + 1;
  const { modulePixels, matrixStart } = layoutArtwork(artwork, size);
  expect(matrixStart).toBeGreaterThanOrEqual(4 * modulePixels);
  expect(size - matrixStart - matrix.size * modulePixels).toBeGreaterThanOrEqual(4 * modulePixels);
  const paths = serializeArtwork(artwork, size);
  const document = new DOMParser().parseFromString(paths, 'image/svg+xml');
  expect(document.documentElement.getAttribute('viewBox')).toBe(`0 0 ${size} ${size}`);
  const grid = new Uint8Array(matrix.cells.length);
  for (const element of document.querySelectorAll('path')) {
    const dark = element.getAttribute('fill') === '#000000';
    for (const [, x, y, w, h] of element.getAttribute('d')!.matchAll(/M(\d+) (\d+)h(\d+)v(\d+)h-\d+z/g)) {
      const col = (Number(x) - matrixStart) / modulePixels;
      const row = (Number(y) - matrixStart) / modulePixels;
      expect(Number.isInteger(row) && Number.isInteger(col) && col >= 0 && row >= 0).toBe(true);
      expect(Number(h)).toBe(modulePixels);
      const start = row * matrix.size + col;
      grid.fill(Number(dark), start, start + Number(w) / modulePixels);
    }
  }
  expect(grid).toEqual(matrix.cells);
  expect(paths.length).toBeLessThan(maxSvgBytes);
  if (minimum > 128) expect(() => layoutArtwork(artwork, minimum - 1)).toThrow(expect.objectContaining({ code: 'density', minimum }));
});

it('uses the same artwork pipeline for the Standard thumbnail and export', () => {
  const recipe = createStandardRecipe();
  expect(renderStyleThumbnail(recipe.style)).toBe(serializeArtwork(buildQrDesign(recipe).artwork, 128));
});

it('rejects body coverage that would cross into a protected function cell', () => {
  vi.spyOn(engineRegistry.module, 'generateGrid').mockImplementation(function* () {
    yield { row: 0, col: 0, width: 1, height: 1 };
  });
  expect(() => buildQrDesign(createStandardRecipe())).toThrow('unsafeCoverage');
});

it('renders the optimized standard layout deterministically at Version 7 and 2048 px', () => {
  const recipe = createStandardRecipe('QR R2-B A1', 'M');
  const { artwork } = buildQrDesign({ ...recipe, encoding: { ...recipe.encoding, version: 7, mask: 5 } });
  expect(createHash('sha256').update(serializeArtwork(artwork, 2048)).digest('hex'))
    .toBe('fc22340b46dee9f703a58d9f905fc9e25cacf95e66bc1b063f64e2906afcbebf');
});

it('keeps original point expansion, rounded radius and the non-expanded G1 diameter', () => {
  const dot = buildQrDesign(createStyleSample('a1c')).artwork.creative!.shapes[0].shape;
  const rounded = buildQrDesign(createStyleSample('r1')).artwork.creative!.shapes[0].shape;
  const gradient = buildQrDesign(createStyleSample('g1')).artwork.creative!.shapes[0].shape;
  expect(dot).toMatchObject({ kind: 'circle', radius: 0.2525 });
  expect(rounded).toMatchObject({ kind: 'rounded', radius: expect.closeTo(0.88 * 0.34, 10) });
  expect(gradient).toMatchObject({ kind: 'circle', radius: 0.43 });
});

it('makes seeded geometry reproducible without recoding the payload', () => {
  const recipe = createStyleSample('a1p');
  const a = buildQrDesign(recipe);
  const b = buildQrDesign({ ...recipe, seed: 42 });
  expect(a.matrix).toEqual(b.matrix);
  expect(a.payload).toEqual(b.payload);
  expect(serializeArtwork(a.artwork, 513)).toEqual(serializeArtwork(buildQrDesign(recipe).artwork, 513));
  expect(serializeArtwork(a.artwork, 513)).not.toEqual(serializeArtwork(b.artwork, 513));
  expect(a.artwork.creative!.shapes.every(({ shape }) => {
    const { width } = primitiveBounds(shape);
    return width >= 0.303 && width <= 1;
  })).toBe(true);
});

it.each(['c1', 'h1'] as const)('bounds overflow to a union of dark Data cells for %s', id => {
  const { artwork, matrix } = buildQrDesign(createStyleSample(id));
  const { shapes, clip } = artwork.creative!;
  expect(shapes.some(({ shape, col }) => primitiveBounds(shape).x < col)).toBe(true);
  expect(clip?.length).toBeGreaterThan(0);
  for (const { row, col, width } of clip!) {
    for (let x = col; x < col + width; x++) {
      const index = row * matrix.size + x;
      expect(matrix.kinds[index]).toBe(ModuleKind.Data);
      expect(matrix.cells[index]).toBe(1);
    }
  }
  const svg = serializeArtwork(artwork, 513);
  expect(svg).toContain('clip-path="url(#body-clip)"');
  expect(svg).toContain(id === 'c1' ? '<path d="M' : '<polygon ');
});

it.each(moduleShapes)('keeps valid center coverage at both size endpoints for %s', shape => {
  const recipe = createStyleSample('a1');
  if (recipe.body.engine !== 'module' || recipe.body.strategy !== 'shape') throw new Error('Expected a creative body');
  for (const value of moduleSizeRanges[shape]) {
    const body = { ...recipe.body, shape, size: { kind: 'fixed', value } as const, pointExpansion: 1 } as const;
    expect(() => serializeArtwork(buildQrDesign({ ...recipe, body }).artwork, 513)).not.toThrow();
  }
});

it('rejects a creative primitive that misses its dark Data center despite claiming the cell', () => {
  const recipe = createStyleSample('a1c');
  const { artwork } = buildQrDesign(recipe);
  const [first, ...rest] = artwork.creative!.shapes;
  vi.spyOn(engineRegistry.module, 'generateShapes').mockImplementation(function* () {
    yield { ...first, shape: { kind: 'circle', x: first.col + 0.1, y: first.row + 0.1, radius: 0.2 } };
    yield* rest;
  });
  expect(() => buildQrDesign(recipe)).toThrow('unsafeCoverage');
});

it('preserves mixed newlines through the single-line display and paste adapter', () => {
  const original = ' x\r\ny\rz\n ';
  expect(displayQrText(original)).toBe(' x y z  ');
  expect(editQrText(original, ' x Y z  ')).toBe(' x\r\nY\rz\n ');
  expect(replaceQrText(original, 3, 4, 'a\r\nb')).toBe(' x\r\na\r\nb\rz\n ');
});
