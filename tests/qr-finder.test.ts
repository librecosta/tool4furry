import { expect, it, vi } from 'vitest';
import { artworkBlob } from '../src/tools/qr-code-generator/delivery/files';
import { applyFinderParameter, finderIds, finderRegistry, readFinder } from '../src/tools/qr-code-generator/finders/catalog';
import { isBoundedFinderMark } from '../src/tools/qr-code-generator/finders/geometry';
import { createStyleSample, validateCreativeRecipe } from '../src/tools/qr-code-generator/recipe/creative';
import { buildQrDesign, renderFinderThumbnail, serializeArtwork } from '../src/tools/qr-code-generator/rendering/artwork';
import { verifySvgStructure } from '../src/tools/qr-code-generator/verification/file';

it.each(finderIds)('bounds and serializes all endpoint geometries for %s', async id => {
  const definition = finderRegistry[id];
  const bounds = Object.entries(definition.controls);
  const extreme = (end: 'min' | 'max') => ({
    ...definition.defaults, params: Object.fromEntries(bounds.map(([key, control]) => [key, control[end]])),
  });
  const variants = [definition.defaults, extreme('min'), extreme('max'),
    ...bounds.flatMap(([key, control]) => [control.min, control.max]
      .map(value => applyFinderParameter(definition.defaults, key, value)))];

  expect(renderFinderThumbnail(id)).toMatch(/^<svg .*viewBox="0 0 64 64"/);
  const preview = 'underlay' in definition.controls
    ? applyFinderParameter(definition.defaults, 'underlay', 0.18)
    : definition.defaults;
  expect(definition.thumbnail()).toEqual(definition.generate(preview));
  const recipe = createStyleSample('a1');
  const baseline = buildQrDesign(recipe);
  for (const preset of variants) {
    const finder = readFinder(preset);
    expect(definition.generate(finder).every(isBoundedFinderMark)).toBe(true);
    const current = validateCreativeRecipe(JSON.parse(JSON.stringify({ ...recipe, finder })));
    const result = buildQrDesign(current);
    expect(result.matrix).toEqual(baseline.matrix);
    expect(result.payload).toEqual(baseline.payload);
    expect(result.artwork.creative).toEqual(baseline.artwork.creative);
    const svg = serializeArtwork(result.artwork, 128);
    await expect(verifySvgStructure(artworkBlob(svg), svg, 128)).resolves.toBeUndefined();
  }
});

it('preserves the Planet ring’s original stroke and clips its painted edge inside the finder viewport', async () => {
  const finder = applyFinderParameter(finderRegistry.planet.defaults, 'orbitRadius', 3.2);
  const [underlay] = finderRegistry.planet.generate(finder);
  expect(underlay).toMatchObject({ shape: { kind: 'circle', radius: 3.2 }, stroke: { width: 1 }, clipToFinder: true });
  expect(isBoundedFinderMark({ ...underlay, clipToFinder: undefined })).toBe(false);
  const svg = serializeArtwork(buildQrDesign({ ...createStyleSample('a1'), finder }).artwork, 513);
  expect(svg.match(/overflow="hidden"/g)).toHaveLength(3);
  await expect(verifySvgStructure(artworkBlob(svg), svg, 513)).resolves.toBeUndefined();
});

it('keeps Bullseye ring spacing exact until the next circle reaches the center', () => {
  const { defaults, generate } = finderRegistry.bullseye;
  const finder = { ...defaults, params: { ...defaults.params, ringCount: 4, ringWeight: 0.85, ringGap: 0.7 } };
  const marks = generate(finder);
  expect(marks).toHaveLength(3);
  const radii = marks.map(mark => mark.shape.kind === 'circle' && mark.shape.radius);
  expect(radii[0]).toBeCloseTo(3.075);
  expect(radii[1]).toBeCloseTo(1.525);
  expect(radii[2]).toBeCloseTo(defaults.params.coreRadius);
});

it('rejects unknown fields, revisions, numeric coercion and fractional ring counts', () => {
  const planet = finderRegistry.planet.defaults;
  expect(() => readFinder({ ...planet, revision: 2 })).toThrow('revision');
  expect(() => readFinder({ ...planet, params: { ...planet.params, orbitRadius: '3' } })).toThrow('parameters');
  expect(() => applyFinderParameter(planet, 'satelliteSize', 9)).toThrow('parameters');
  expect(() => applyFinderParameter(planet, 'ringCount', 3)).toThrow('structure');
  expect(() => applyFinderParameter(finderRegistry.bullseye.defaults, 'ringCount', 2.5)).toThrow('parameters');
});

it('rejects a finder whose centerline fits but whose stroke crosses its local edge', () => {
  vi.spyOn(finderRegistry.orbit, 'generate').mockReturnValue([
    { shape: { kind: 'circle', x: 3.5, y: 3.5, radius: 3.2 }, fill: 'none', stroke: { width: 0.8 } },
  ]);
  expect(() => buildQrDesign({ ...createStyleSample('a1'), finder: finderRegistry.orbit.defaults }))
    .toThrow('unsafeCoverage');
});

it('uses separate finder ink and rejects unsafe or unknown finder SVG tokens', async () => {
  const recipe = createStyleSample('a1p');
  const { artwork } = buildQrDesign({ ...recipe, appearance: { ...recipe.appearance, finder: '#0b2d97' } });
  expect(artwork.layers.every(layer => layer.fill !== '#0b2d97')).toBe(true);
  const svg = serializeArtwork(artwork, 513);
  expect(svg).toContain('stroke="#0b2d97"');
  expect(svg).toContain('stroke-dasharray=');
  await expect(verifySvgStructure(artworkBlob(svg), svg, 513)).resolves.toBeUndefined();
  const invalid = [
    svg.replace('overflow="hidden"', 'overflow="visible"'),
    svg.replace('stroke="#0b2d97"', 'stroke="url(#ink)"'),
    svg.replace(/stroke-width="[^"]+"/, 'stroke-width="-1"'),
    svg.replace(/stroke-dasharray="[^"]+"/, 'stroke-dasharray="1 2 3"'),
    svg.replace(/stroke-dasharray="[^"]+"/, 'stroke-dasharray="1 NaN"'),
    svg.replace('stroke-width=', 'stroke-linejoin="round" stroke-width='),
    svg.replace('stroke-width=', 'href="https://example.test/" stroke-width='),
  ];
  for (const text of invalid) {
    expect(text).not.toBe(svg);
    await expect(verifySvgStructure(artworkBlob(text), text, 513)).rejects.toThrow('deliveryFailed');
  }
});
