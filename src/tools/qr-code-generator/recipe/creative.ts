import { engineRegistry, type ModuleBody } from '../engines/module';
import { finderRegistry, type StandardFinder } from '../finders/standard';
import { qrQuietZone } from '../matrix/classification';
import { eccLevels, isMask, isVersion, readPayload, type Ecc, type EncodingOptions } from '../matrix/creative-matrix';
import { readColor, readSolidPaint, type HexColor, type SolidPaint } from '../rendering/paint';
import { styleRegistry, type StandardStyle } from '../styles/standard';
import { QrRecipeError, readFields } from './fields';

export type CreativeQrRecipeV1 = Readonly<{
  schemaVersion: 1;
  content: Readonly<{ kind: 'text'; value: string }>;
  encoding: EncodingOptions & { readonly revision: 1 };
  style: StandardStyle;
  body: ModuleBody;
  finder: StandardFinder;
  protection: Readonly<{ policy: 'strict-v1'; quietZone: number }>;
  appearance: Readonly<{ body: SolidPaint; finder: HexColor; light: HexColor; opacity: 1 }>;
  seed: number;
}>;

export function applyStyle(recipe: CreativeQrRecipeV1, style: StandardStyle): CreativeQrRecipeV1 {
  const selected = styleRegistry.standard.validate(style);
  return { ...recipe, ...styleRegistry[selected.id].defaults() };
}

export function createStandardRecipe(content: string = styleRegistry.standard.sample, ecc: Ecc = 'M'): CreativeQrRecipeV1 {
  return {
    schemaVersion: 1, content: { kind: 'text', value: content },
    encoding: { revision: 1, ecc, version: 'auto', mask: 'auto' },
    ...styleRegistry.standard.defaults(),
    seed: 0,
  };
}

export function validateCreativeRecipe(input: unknown): CreativeQrRecipeV1 {
  const versionField = typeof input === 'object' && input !== null && Object.getOwnPropertyDescriptor(input, 'schemaVersion');
  if (versionField && Object.hasOwn(versionField, 'value') && versionField.value !== 1) throw new QrRecipeError('version');
  const value = readFields(input, ['schemaVersion', 'content', 'encoding', 'style', 'body', 'finder', 'protection', 'appearance', 'seed']);
  if (value.schemaVersion !== 1) throw new QrRecipeError('version');

  const content = readFields(value.content, ['kind', 'value']);
  if (content.kind !== 'text' || typeof content.value !== 'string') throw new QrRecipeError('parameters');
  readPayload(content.value);

  const { revision, ecc, version, mask } = readFields(value.encoding, ['revision', 'ecc', 'version', 'mask']);
  if (revision !== 1) throw new QrRecipeError('revision');
  const level = eccLevels.find(candidate => candidate === ecc);
  if (!level || (version !== 'auto' && !isVersion(version)) || (mask !== 'auto' && !isMask(mask))) {
    throw new QrRecipeError('parameters');
  }

  const { policy, quietZone } = readFields(value.protection, ['policy', 'quietZone']);
  const { seed } = value;
  const appearance = readFields(value.appearance, ['body', 'finder', 'light', 'opacity']);
  if (policy !== 'strict-v1' || typeof quietZone !== 'number' || !Number.isInteger(quietZone) ||
      quietZone < qrQuietZone || quietZone > 16 || typeof seed !== 'number' ||
      !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff || appearance.opacity !== 1) {
    throw new QrRecipeError('parameters');
  }

  return {
    schemaVersion: 1,
    content: { kind: 'text', value: content.value },
    encoding: { revision, ecc: level, version, mask },
    style: styleRegistry.standard.validate(value.style),
    body: engineRegistry.module.validate(value.body),
    finder: finderRegistry['standard-square'].validate(value.finder),
    protection: { policy, quietZone },
    appearance: { body: readSolidPaint(appearance.body), finder: readColor(appearance.finder), light: readColor(appearance.light), opacity: 1 },
    seed,
  };
}
