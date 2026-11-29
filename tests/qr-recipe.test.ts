import { expect, it } from 'vitest';
import { engineRegistry } from '../src/tools/qr-code-generator/engines/module';
import { finderRegistry } from '../src/tools/qr-code-generator/finders/standard';
import { applyStyle, createStandardRecipe, validateCreativeRecipe } from '../src/tools/qr-code-generator/recipe/creative';
import { decodeCreativeRecipe, encodeCreativeRecipe, maxEncodedRecipeLength, migrateLegacyShare } from '../src/tools/qr-code-generator/recipe/share';
import { styleRegistry } from '../src/tools/qr-code-generator/styles/standard';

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
  expect(Object.keys(styleRegistry)).toEqual(['standard']);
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
  expect(() => validateCreativeRecipe({ ...recipe, body: { ...recipe.body, revision: 2 } })).toThrow('revision');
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
