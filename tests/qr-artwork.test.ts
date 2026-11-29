import { expect, it, vi } from 'vitest';
import { engineRegistry } from '../src/tools/qr-code-generator/engines/module';
import { buildQrDesign, layoutArtwork, maxSvgBytes, renderStyleThumbnail, serializeArtwork } from '../src/tools/qr-code-generator/rendering/artwork';
import { createStandardRecipe } from '../src/tools/qr-code-generator/recipe/creative';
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
  vi.spyOn(engineRegistry.module, 'generate').mockImplementation(function* () {
    yield { row: 0, col: 0, width: 1, height: 1 };
  });
  expect(() => buildQrDesign(createStandardRecipe())).toThrow('unsafeCoverage');
});

it('preserves mixed newlines through the single-line display and paste adapter', () => {
  const original = ' x\r\ny\rz\n ';
  expect(displayQrText(original)).toBe(' x y z  ');
  expect(editQrText(original, ' x Y z  ')).toBe(' x\r\nY\rz\n ');
  expect(replaceQrText(original, 3, 4, 'a\r\nb')).toBe(' x\r\na\r\nb\rz\n ');
});
