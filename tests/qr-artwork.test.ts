// @vitest-environment jsdom
import { createHash } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import { moduleShapes, moduleSizeRange } from '../src/tools/qr-code-generator/engines/module';
import { engineRegistry } from '../src/tools/qr-code-generator/engines/catalog';
import { buildQrDesign, layoutArtwork, maxSvgBytes, renderStyleThumbnail, serializeArtwork } from '../src/tools/qr-code-generator/rendering/artwork';
import { createStandardRecipe, createStyleSample } from '../src/tools/qr-code-generator/recipe/creative';
import { primitiveBounds } from '../src/tools/qr-code-generator/rendering/geometry';
import { ModuleKind } from '../src/tools/qr-code-generator/matrix/classification';
import { displayQrText, editQrText, replaceQrText } from '../src/tools/qr-code-generator/qr-input';
import { verifySvgStructure } from '../src/tools/qr-code-generator/verification/file';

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
  if (minimum > 128) {
    const compact = new DOMParser().parseFromString(serializeArtwork(artwork, 128), 'image/svg+xml').documentElement;
    expect(compact.getAttribute('width')).toBe('128');
    expect(compact.getAttribute('height')).toBe('128');
    expect(compact.getAttribute('viewBox')).toBe(`0 0 ${minimum} ${minimum}`);
    expect(layoutArtwork(artwork, 128).modulePixels).toBe(2);
  }
});

it('uses the same QR geometry for the Standard thumbnail and artwork-only export', () => {
  const recipe = createStandardRecipe();
  expect(renderStyleThumbnail(recipe.style)).toBe(serializeArtwork(buildQrDesign(recipe).artwork, 128, { onlyQr: true }));
});

it.each(['a1c', 'c2'] as const)('aligns %s whole-symbol gradients through transparent Finder cutouts', async style => {
  const original = createStyleSample(style);
  const body = { kind: 'linear', space: 'whole', from: '#f00000', to: '#0000ff', angle: 0 } as const;
  const { artwork } = buildQrDesign({
    ...original,
    appearance: { ...original.appearance, body, syncFinder: false },
    finder: createStyleSample('a1c').finder,
    background: { base: 'transparent', photo: null },
  });
  const size = 128;
  const { matrixStart, modulePixels } = layoutArtwork(artwork, size);
  const svg = serializeArtwork(artwork, size);
  const document = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const positions = (element: Element) => ['x1', 'y1', 'x2', 'y2'].map(axis => Number(element.getAttribute(axis)));
  const bodyPositions = positions(document.getElementById('body-paint')!).map(value =>
    style === 'c2' ? matrixStart + value * modulePixels / 3 : value);
  const viewports = Array.from(document.querySelectorAll('svg > g > svg'));
  expect(viewports).toHaveLength(3);
  for (const [index, viewport] of viewports.entries()) {
    const localGradient = document.getElementById(`finder-paint-${index}`)!;
    expect(positions(localGradient).map((coord, axis) =>
      coord + Number(viewport.getAttribute(axis % 2 ? 'y' : 'x')))).toEqual(bodyPositions);
    expect(viewport.firstElementChild?.getAttribute('mask')).toBe(`url(#finder-mask-${index})`);
  }
  const validate = (source: string) => verifySvgStructure(new Blob([source], { type: 'image/svg+xml' }), source, size);
  await expect(validate(svg)).resolves.toBeUndefined();
  await expect(validate(svg.replace('mask="url(#finder-mask-0)"', 'mask="url(#body-paint)"'))).rejects.toThrow('deliveryFailed');
});

it('rejects body coverage that would cross into a protected function cell', () => {
  vi.spyOn(engineRegistry.module, 'generateGrid').mockImplementation(function* () {
    yield { row: 0, col: 0, width: 1, height: 1 };
  });
  expect(() => buildQrDesign(createStandardRecipe())).toThrow('unsafeCoverage');
});

it('renders the optimized standard layout deterministically at Version 7 and 2048 px', () => {
  const recipe = createStandardRecipe('QR R2-B A1', 'M');
  const { artwork } = buildQrDesign({
    ...recipe, encoding: { ...recipe.encoding, version: 7, mask: 5 },
    appearance: { ...recipe.appearance, light: '#ffffff' },
    background: { base: 'solid', photo: null },
  });
  expect(createHash('sha256').update(serializeArtwork(artwork, 2048)).digest('hex'))
    .toBe('fc22340b46dee9f703a58d9f905fc9e25cacf95e66bc1b063f64e2906afcbebf');
});

it('keeps original point expansion, rounded radius and the non-expanded G1 diameter', () => {
  const dot = buildQrDesign(createStyleSample('a1c')).artwork.creative!.shapes[0].shape;
  const rounded = buildQrDesign(createStyleSample('r1')).artwork.creative!.shapes[0].shape;
  const gradient = buildQrDesign(createStyleSample('g1')).artwork.creative!.shapes[0].shape;
  expect(dot).toMatchObject({ kind: 'circle', radius: expect.closeTo(0.75 * 1.01 / 2, 10) });
  expect(rounded).toMatchObject({ kind: 'rounded', radius: expect.closeTo(0.75 * 0.34, 10) });
  expect(gradient).toMatchObject({ kind: 'circle', radius: 0.43 });
});

it('keeps the A1 circle limit and restores the full G1 and R1 size endpoints', () => {
  const basic = createStyleSample('a1c');
  const gradient = createStyleSample('g1');
  const rounded = createStyleSample('r1');
  if (basic.body.engine !== 'module' || gradient.body.engine !== 'module' || rounded.body.engine !== 'module') {
    throw new Error('Expected module engines');
  }
  const fixed = (value: number) => ({ kind: 'fixed', value } as const);
  const small = buildQrDesign({ ...basic, body: { ...basic.body, size: fixed(0.01) } });
  expect(small.artwork.creative!.shapes[0].shape).toMatchObject({ kind: 'circle', radius: 0.00505 });
  const basicBody = basic.body;
  expect(() => buildQrDesign({ ...basic, body: { ...basicBody, size: fixed(1.1) } })).toThrow('parameters');
  const enlarged = buildQrDesign({ ...gradient, body: { ...gradient.body, size: fixed(1.1) } });
  expect(enlarged.artwork.creative!.shapes[0].shape).toMatchObject({ kind: 'circle', radius: 0.55 });
  const softened = buildQrDesign({ ...rounded, body: { ...rounded.body, size: fixed(1.1) } });
  expect(softened.artwork.creative!.shapes[0].shape).toMatchObject({
    kind: 'rounded',
    box: { width: 1.1, height: 1.1 },
  });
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

it.each(['c1', 'h1'] as const)('lets %s overflow into artistic cells while protecting Finder and separators', id => {
  const recipe = createStyleSample(id);
  if (recipe.body.engine !== 'module') throw new Error('Expected module geometry');
  const { artwork, matrix } = buildQrDesign({ ...recipe, body: { ...recipe.body, size: { kind: 'fixed', value: 1 } } });
  const { shapes, clip } = artwork.creative!;
  expect(shapes.some(({ shape, col }) => primitiveBounds(shape).x < col)).toBe(true);
  expect(clip?.length).toBeGreaterThan(0);
  for (const { row, col, width } of clip!) {
    for (let x = col; x < col + width; x++) {
      const index = row * matrix.size + x;
      expect(matrix.kinds[index]).not.toBe(ModuleKind.Finder);
      expect(matrix.kinds[index]).not.toBe(ModuleKind.FinderSeparator);
    }
  }
  expect(clip?.some(({ row, col, width }) => {
    const start = row * matrix.size + col;
    return matrix.cells.subarray(start, start + width).includes(0);
  })).toBe(true);
  const svg = serializeArtwork(artwork, 513);
  expect(svg).toContain('clip-path="url(#body-clip)"');
  expect(svg).toContain(id === 'c1' ? '<path d="M' : '<polygon ');
});

it.each(moduleShapes)('keeps valid center coverage at both size endpoints for %s', shape => {
  const recipe = createStyleSample('a1');
  if (recipe.body.engine !== 'module' || recipe.body.strategy !== 'shape') throw new Error('Expected a creative body');
  for (const value of moduleSizeRange(shape, 1)) {
    const body = { ...recipe.body, shape, size: { kind: 'fixed', value } as const, pointExpansion: 1 } as const;
    expect(() => serializeArtwork(buildQrDesign({ ...recipe, body }).artwork, 513)).not.toThrow();
  }
});

it('rejects a creative primitive that misses its artistic cell center', () => {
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

it.each(['a1c', 'a2', 'sp1', 'c2'] as const)('independently draws Timing and Alignment for %s', id => {
  const base = createStyleSample(id);
  const recipe = { ...base, encoding: { ...base.encoding, version: 7, mask: 0 as const } };
  const artistic = buildQrDesign(recipe);
  const standardTiming = buildQrDesign({ ...recipe, protection: { ...recipe.protection, timing: 'standard' } });
  const standardAlignment = buildQrDesign({ ...recipe, protection: { ...recipe.protection, alignment: 'standard' } });
  expect(standardTiming.matrix).toEqual(artistic.matrix);
  expect(standardAlignment.matrix).toEqual(artistic.matrix);
  const { size, kinds, cells } = artistic.matrix;
  const coveredByStandard = (artwork: typeof artistic.artwork) => {
    const colors = new Map<number, string>();
    for (const { rects, fill } of artwork.layers) {
      for (const { row, col, width } of rects) {
        for (let x = col; x < col + width; x++) colors.set(row * size + x, fill);
      }
    }
    return colors;
  };
  const coverage = [artistic, standardTiming, standardAlignment].map(({ artwork }) => coveredByStandard(artwork));
  for (const [index, kind] of kinds.entries()) {
    const light = artistic.artwork.light;
    if (kind === ModuleKind.FinderSeparator) {
      expect(coverage.every(layer => layer.get(index) === light)).toBe(true);
    }
    if (kind === ModuleKind.Timing || kind === ModuleKind.Alignment) {
      const color = cells[index] ? '#000000' : light;
      expect(coverage.map(layer => layer.get(index))).toEqual([
        undefined, kind === ModuleKind.Timing ? color : undefined,
        kind === ModuleKind.Alignment ? color : undefined,
      ]);
    }
    if ([ModuleKind.FormatInfo, ModuleKind.VersionInfo, ModuleKind.FixedDark].includes(kind)) {
      expect(coverage.every(layer => !layer.has(index))).toBe(true);
    }
  }
  const original = serializeArtwork(artistic.artwork, 513);
  expect(serializeArtwork(standardTiming.artwork, 513)).not.toEqual(original);
  expect(serializeArtwork(standardAlignment.artwork, 513)).not.toEqual(original);
});

it.each([
  ['standard', '#181520', '#FFFFFF'],
  ['standard', '#FFFFFF', '#FFFFFF'],
  ['a1', '#242A31', '#242A31'],
] as const)('renders %s with the exact background %s and ink %s', (style, light, ink) => {
  const recipe = createStyleSample(style);
  const appearance = { ...recipe.appearance, light, finder: { kind: 'solid', color: ink }, body: { kind: 'solid', color: ink } } as const;
  const design = buildQrDesign({ ...recipe, appearance });
  expect(design.matrix).toEqual(buildQrDesign(recipe).matrix);
  const svg = serializeArtwork(design.artwork, 513);
  const background = `<rect width="513" height="513" fill="${light}"/>`;
  expect(svg).toContain(background);
  expect(svg.replace(background, '')).toContain(`fill="${ink}"`);
});

it('preserves the centered C1 envelope and quadratic corners at the smallest reference scale', () => {
  const recipe = createStyleSample('c1');
  if (recipe.body.engine !== 'module') throw new Error('Expected C1 module geometry');
  const body = { ...recipe.body, size: { kind: 'fixed', value: 0.55 } as const };
  const { artwork } = buildQrDesign({ ...recipe, body });
  const isolated = artwork.creative!.shapes.find(({ shape }) =>
    shape.kind === 'connected' && shape.corners.every(radius => radius === 0.42));
  if (!isolated) throw new Error('Expected an isolated connected module');
  expect(isolated.shape).toMatchObject({
    kind: 'connected',
    box: {
      x: expect.closeTo(isolated.col + 0.215), y: expect.closeTo(isolated.row + 0.215),
      width: expect.closeTo(0.57), height: expect.closeTo(0.57),
    },
    corners: [0.42, 0.42, 0.42, 0.42],
  });
});
