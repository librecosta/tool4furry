import { expect, it } from 'vitest';
import { engineRegistry } from '../src/tools/qr-code-generator/engines/module';
import { finderRegistry } from '../src/tools/qr-code-generator/finders/standard';
import { applyStyle, createStandardRecipe, createStyleSample, validateCreativeRecipe } from '../src/tools/qr-code-generator/recipe/creative';
import { decodeCreativeRecipe, encodeCreativeRecipe, maxEncodedRecipeLength, migrateLegacyShare } from '../src/tools/qr-code-generator/recipe/share';
import { styleRegistry } from '../src/tools/qr-code-generator/styles/catalog';

function share(value: unknown) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

it('round-trips revisions, canonical wire format and original input', () => {
  const base = createStandardRecipe(' e\u0301雪🦊\r\nA\rB\nC ', 'Q');
  const recipe = { ...base, encoding: { ...base.encoding, version: 14, mask: 7 as const }, seed: 0xffffffff };
  const encoded = encodeCreativeRecipe(recipe);
  expect(encoded).toMatch(/^[a-z0-9_-]+$/i);
  expect(decodeCreativeRecipe(encoded)).toEqual(recipe);
  expect(encodeCreativeRecipe(decodeCreativeRecipe(encoded))).toBe(encoded);
  expect(decodeCreativeRecipe(encoded).content.value).toBe(recipe.content.value);
});

it('applies registered Standard defaults without replacing the payload or encoding', () => {
  const base = createStandardRecipe(' https://example.com ', 'H');
  const changed = { ...base, protection: { ...base.protection, quietZone: 7 } };
  expect(Object.keys(engineRegistry)).toEqual(['module']);
  expect(Object.keys(styleRegistry)).toEqual(['standard', 'a1', 'a1c', 'a1p', 'r1', 'c1', 'h1', 'g1']);
  expect(Object.keys(finderRegistry)).toEqual(['standard-square']);
  const next = applyStyle(changed, base.style);
  expect(next).toEqual(base);
  expect(next.body).not.toBe(engineRegistry.module.defaults);
});

it('rejects unknown fields, revisions, style, unsafe runtime values and oversized shares', () => {
  const recipe = createStandardRecipe();
  expect(() => validateCreativeRecipe({ ...recipe, schemaVersion: 2 })).toThrow('version');
  expect(() => validateCreativeRecipe({ ...recipe, encoding: { ...recipe.encoding, revision: 2 } })).toThrow('revision');
  expect(() => validateCreativeRecipe({ ...recipe, style: { id: 'a2', revision: 1 } })).toThrow('revision');
  expect(() => validateCreativeRecipe({ ...recipe, body: { ...recipe.body, revision: 2, pointExpansion: 1 } })).toThrow('revision');
  expect(() => validateCreativeRecipe({ ...recipe, finder: { ...recipe.finder, params: { radius: 1 } } })).toThrow('structure');
  expect(() => validateCreativeRecipe({ ...recipe, body: { ...recipe.body, source: new Blob() } })).toThrow('structure');
  expect(() => validateCreativeRecipe({ ...recipe, protection: { ...recipe.protection, quietZone: 3 } })).toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...recipe, artwork: new Blob() })).toThrow('structure');
  expect(() => validateCreativeRecipe({ ...recipe, seed: Infinity })).toThrow('parameters');
  expect(() => validateCreativeRecipe({ ...recipe, get seed() { throw new Error('getter invoked'); } })).toThrow('structure');
  expect(() => encodeCreativeRecipe(createStandardRecipe('雪'.repeat(2000)))).toThrow('shareLength');
  expect(() => decodeCreativeRecipe('A'.repeat(maxEncodedRecipeLength + 1))).toThrow('shareLength');
  expect(() => decodeCreativeRecipe('_w')).toThrow('utf8');
  expect(() => decodeCreativeRecipe('_x')).toThrow('base64url');
});

it.each(['a1', 'a1c', 'a1p', 'r1', 'c1', 'h1', 'g1'] as const)('round-trips candidate %s and keeps explicit encoding on style change', id => {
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
  expect(recipe.finder.id).toBe('standard-square');
  expect(recipe.body.revision).toBe(2);
  expect(decodeCreativeRecipe(encodeCreativeRecipe(recipe))).toEqual(recipe);
});

it('validates size, opacity, gradient coordinates and paint references at the Recipe boundary', () => {
  const recipe = createStyleSample('g1');
  const withBody = (change: object) => () => validateCreativeRecipe({ ...recipe, body: { ...recipe.body, ...change } });
  const withPaint = (change: object) => () => validateCreativeRecipe({
    ...recipe, appearance: { ...recipe.appearance, body: { ...recipe.appearance.body, ...change } },
  });
  expect(withBody({ revision: 3 })).toThrow('revision');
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

it('migrates old shares only through the explicit entry and carries only text and ECC', () => {
  const content = ' 雪🦊\r\nhttps://example.com/?q=+%20 ';
  const old = {
    version: 1, content, terrain: { id: 'valley', revision: 1, seed: 4294967295 },
    artwork: { id: 'strata', revision: 1 }, qr: { errorCorrectionLevel: 'Q' },
  };
  expect(() => decodeCreativeRecipe(share(old))).toThrow('structure');
  expect(migrateLegacyShare(share(old))).toEqual(createStandardRecipe(content, 'Q'));
  expect(() => migrateLegacyShare(share({ ...old, version: 2 }))).toThrow('version');
  expect(() => migrateLegacyShare(share({ ...old, terrain: { ...old.terrain, revision: 2 } }))).toThrow('revision');
  expect(() => migrateLegacyShare(share({ ...old, terrain: { ...old.terrain, seed: -1 } }))).toThrow('parameters');
});
