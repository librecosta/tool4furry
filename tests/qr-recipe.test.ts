import { expect, it } from 'vitest';
import { engineRegistry } from '../src/tools/qr-code-generator/engines/catalog';
import { finderRegistry } from '../src/tools/qr-code-generator/finders/catalog';
import { applyStyle, createStandardRecipe, createStyleSample, validateCreativeRecipe } from '../src/tools/qr-code-generator/recipe/creative';
import { styleIds, styleRegistry } from '../src/tools/qr-code-generator/styles/catalog';

it('round-trips the current Recipe and lossless input through JSON', () => {
  const base = createStandardRecipe(' e\u0301雪🦊\r\nA\rB\nC ', 'Q');
  const recipe = { ...base, encoding: { ...base.encoding, version: 14, mask: 7 as const }, seed: 0xffffffff };
  expect(validateCreativeRecipe(JSON.parse(JSON.stringify(recipe)))).toEqual(recipe);
});

it('applies registered Standard defaults without replacing the payload or encoding', () => {
  const base = createStandardRecipe(' https://example.com ', 'H');
  const changed = { ...base, protection: { ...base.protection, quietZone: 7 } };
  expect(Object.keys(engineRegistry)).toEqual(['module', 'line', 'composition', 'halftone']);
  expect(Object.keys(styleRegistry)).toEqual(['standard', 'a1', 'a1c', 'a1p', 'r1', 'c1', 'h1', 'a2', 'sp1', 'c2', 'g1']);
  expect(Object.keys(finderRegistry)).toHaveLength(11);
  const next = applyStyle(changed, base.style);
  expect(next).toEqual(base);
  expect(next.body).not.toBe(engineRegistry.module.defaults);
});

it('rejects unknown fields, revisions, style, unsafe runtime values and obsolete formats', () => {
  const recipe = createStandardRecipe();
  expect(() => validateCreativeRecipe({ ...recipe, schemaVersion: 3 })).toThrow('version');
  expect(() => validateCreativeRecipe({ ...recipe, encoding: { ...recipe.encoding, revision: 2 } })).toThrow('revision');
  expect(() => validateCreativeRecipe({ ...recipe, style: { id: 'absent', revision: 1 } })).toThrow('revision');
  expect(() => validateCreativeRecipe({ ...recipe, body: { ...recipe.body, revision: 1 } })).toThrow('revision');
  expect(() => validateCreativeRecipe({ ...recipe, finder: { ...recipe.finder, params: { radius: 1 } } })).toThrow('structure');
  expect(() => validateCreativeRecipe({ ...recipe, body: { ...recipe.body, source: new Blob() } })).toThrow('structure');
  expect(() => validateCreativeRecipe({ ...recipe, protection: { ...recipe.protection, quietZone: 3 } })).toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...recipe, protection: { ...recipe.protection, timing: 'artistic' } })).toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...recipe, protection: { ...recipe.protection, alignment: 'hidden' } })).toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...recipe, artwork: new Blob() })).toThrow('structure');
  expect(() => validateCreativeRecipe({ ...recipe, seed: Infinity })).toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...recipe, get seed() { throw new Error('getter invoked'); } })).toThrow('structure');
  expect(() => validateCreativeRecipe({ version: 1, content: 'text' })).toThrow('structure');
});

it.each(['twin', 'bullseye', 'orbit'])('rejects recipes referencing the removed %s finder', id => {
  const recipe = createStandardRecipe();
  expect(() => validateCreativeRecipe({ ...recipe, finder: { ...recipe.finder, id } })).toThrow('revision');
});

it.each(styleIds.filter(id => id !== 'standard'))('round-trips candidate %s and keeps explicit encoding on style change', id => {
  const def = styleRegistry[id];
  const preset = createStyleSample(id);
  const base = createStandardRecipe(' 雪\r\n ', 'Q');
  const original = { ...base, encoding: { ...base.encoding, version: 7, mask: 5 as const }, seed: 42 };
  const recipe = applyStyle(original, { id, revision: 1 });
  expect(def.status).toBe('candidate');
  expect(preset.encoding.ecc).toBe(def.recommendedEcc);
  expect(recipe.content).toEqual(original.content);
  expect(recipe.encoding).toEqual(original.encoding);
  expect(recipe.seed).toBe(42);
  expect(recipe.finder).toEqual(finderRegistry[def.recommendedFinder].defaults);
  expect(recipe.body.revision).toBe(engineRegistry[def.engine].revision);
  expect(validateCreativeRecipe(JSON.parse(JSON.stringify(recipe)))).toEqual(recipe);
});

it('uses the tuned module and encoding defaults for style samples', () => {
  for (const id of ['a1', 'a1c', 'r1', 'h1'] as const) {
    expect(createStyleSample(id).body).toMatchObject({ size: { kind: 'fixed', value: 0.75 } });
  }
  expect(createStyleSample('a1c').appearance.opacity).toBe(0.5);
  expect(createStyleSample('a2').encoding).toMatchObject({ ecc: 'Q', version: 'auto' });
  expect(createStyleSample('sp1').body).toMatchObject({ contentStroke: 0.45, xStroke: 0.45 });
  expect(createStyleSample('c2').encoding.version).toBe(8);
  expect(createStyleSample('g1').appearance.body).toMatchObject({ kind: 'linear', space: 'whole' });
});

it('sets each preset sample over Sand and the shared Twilight Bokeh at half opacity', () => {
  for (const id of styleIds) {
    const recipe = createStyleSample(id);
    expect(recipe.appearance.light).toBe('#F2E6D6');
    expect(recipe.background).toEqual({
      base: 'solid',
      photo: { source: { kind: 'asset', id: 'twilight-bokeh', revision: 1 }, fit: 'cover', zoom: 1, x: 0, y: 0, opacity: 0.5 },
    });
  }
});

it('validates size, opacity, gradient coordinates and paint references at the Recipe boundary', () => {
  const recipe = createStyleSample('g1');
  const withBody = (change: object) => () => validateCreativeRecipe({ ...recipe, body: { ...recipe.body, ...change } });
  const withPaint = (change: object) => () => validateCreativeRecipe({
    ...recipe, appearance: { ...recipe.appearance, body: { ...recipe.appearance.body, ...change } },
  });
  expect(withBody({ revision: 2 })).toThrow('revision');
  expect(withBody({ size: { kind: 'fixed', value: 0 } })).toThrow('parameters');
  expect(withBody({ size: { kind: 'seeded', min: 0.7, max: 0.5 } })).toThrow('parameters');
  expect(withBody({ size: { kind: 'seeded', min: 0.2, max: NaN } })).toThrow('parameters');
  expect(withPaint({ from: 'url(#clip)' })).toThrow('parameters');
  expect(withPaint({ space: 'viewport' })).toThrow('parameters');
  expect(withPaint({ angle: Infinity })).toThrow('parameters');
  expect(withPaint({ angle: 361 })).toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...recipe, appearance: { ...recipe.appearance, opacity: 0 } })).toThrow('parameters');
  const radial = { kind: 'radial', space: 'symbol', from: '#0b2d97', to: '#9a3412', x: 0.4, y: 0.5, radius: 0.72 };
  expect(validateCreativeRecipe({ ...recipe, appearance: { ...recipe.appearance, body: radial } }).appearance.body).toEqual(radial);
  for (const change of [{ x: -0.2 }, { y: 1.1 }, { radius: 0 }, { radius: 1.6 }]) {
    expect(() => validateCreativeRecipe({ ...recipe, appearance: { ...recipe.appearance, body: { ...radial, ...change } } })).toThrow('parameters');
  }
});

it('validates independent finder paints and keeps background settings across presets', () => {
  const recipe = createStyleSample('g1');
  const finder = { kind: 'linear', space: 'symbol', angle: 32, from: '#123456', to: '#654321' } as const;
  const background = {
    base: 'transparent', photo: { source: { kind: 'local' }, fit: 'contain', opacity: 0.4, zoom: 1.25, x: 0.25, y: -0.3 },
  } as const;
  const appearance = { ...recipe.appearance, finder, light: '#abcdef' as const };
  const customized = { ...recipe, appearance, background };
  expect(validateCreativeRecipe(JSON.parse(JSON.stringify(customized)))).toEqual(customized);
  const next = applyStyle(customized, { id: 'a2', revision: 1 });
  expect(next.background).toEqual(background);
  expect(next.appearance.light).toBe('#abcdef');
  expect(() => validateCreativeRecipe({ ...customized, appearance: { ...appearance, finder: { ...finder, space: 'whole' } } }))
    .toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...customized, background: { ...background, photo: { ...background.photo, href: 'file' } } }))
    .toThrow('structure');
});
