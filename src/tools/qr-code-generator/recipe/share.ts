import { createStandardRecipe, validateCreativeRecipe, type CreativeQrRecipeV1 } from './creative';
import { QrRecipeError } from './fields';
import { maxEncodedRecipeLength, readShareValue } from './wire';
import { readLegacyPayload } from './legacy';

export { maxEncodedRecipeLength };

export function encodeCreativeRecipe(recipe: CreativeQrRecipeV1): string {
  const bytes = new TextEncoder().encode(JSON.stringify(validateCreativeRecipe(recipe)));
  if (Math.ceil(bytes.length * 4 / 3) > maxEncodedRecipeLength) throw new QrRecipeError('shareLength');
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function decodeCreativeRecipe(encoded: string): CreativeQrRecipeV1 {
  return validateCreativeRecipe(readShareValue(encoded));
}

export function migrateLegacyShare(encoded: string): CreativeQrRecipeV1 {
  const { content, ecc } = readLegacyPayload(readShareValue(encoded));
  return validateCreativeRecipe(createStandardRecipe(content, ecc));
}
