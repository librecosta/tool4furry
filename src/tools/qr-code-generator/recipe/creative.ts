import { engineRegistry, type ModuleBody } from '../engines/module';
import { finderRegistry, type StandardFinder } from '../finders/standard';
import { qrQuietZone } from '../matrix/classification';
import { eccLevels, isMask, isVersion, readPayload, type Ecc, type EncodingOptions } from '../matrix/creative-matrix';
import { readColor, readPaint, type HexColor, type Paint } from '../rendering/paint';
import { readStyle, sampleSeed, styleRegistry, type StyleId, type StyleRef } from '../styles/catalog';
import { QrRecipeError, readFields, readNumber } from './fields';

export type CreativeQrRecipeV1 = Readonly<{
  schemaVersion: 1;
  content: Readonly<{ kind: 'text'; value: string }>;
  encoding: EncodingOptions & { readonly revision: 1 };
  style: StyleRef;
  body: ModuleBody;
  finder: StandardFinder;
  protection: Readonly<{ policy: 'strict-v1'; quietZone: number }>;
  appearance: Readonly<{ body: Paint; finder: HexColor; light: HexColor; opacity: number }>;
  seed: number;
}>;

export function applyStyle(recipe: CreativeQrRecipeV1, style: StyleRef): CreativeQrRecipeV1 {
  const selected = readStyle(style);
  return { ...recipe, ...styleDefaults(selected.id) };
}

function styleDefaults(id: StyleId) {
  const defaults = styleRegistry[id].defaults();
  return {
    ...defaults,
    body: engineRegistry.module.validate(defaults.body),
    finder: finderRegistry['standard-square'].validate(defaults.finder),
    protection: { ...defaults.protection },
    appearance: { ...defaults.appearance, body: readPaint(defaults.appearance.body) },
  };
}

export function createStandardRecipe(content: string = styleRegistry.standard.sample, ecc: Ecc = 'M'): CreativeQrRecipeV1 {
  return {
    schemaVersion: 1, content: { kind: 'text', value: content },
    encoding: { revision: 1, ecc, version: 'auto', mask: 'auto' },
    ...styleDefaults('standard'),
    seed: 0,
  };
}

export function createStyleSample(id: StyleId): CreativeQrRecipeV1 {
  const style = styleRegistry[id];
  const recipe = createStandardRecipe(style.sample, style.recommendedEcc);
  return applyStyle({ ...recipe, seed: id === 'standard' ? recipe.seed : sampleSeed(style.sample) }, { id, revision: style.revision });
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
      !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new QrRecipeError('parameters');
  }

  const style = readStyle(value.style);
  const body = engineRegistry.module.validate(value.body);
  const selected = styleRegistry[style.id];
  if (body.engine !== selected.engine.id || body.revision !== selected.engine.revision) throw new QrRecipeError('revision');
  const paint = readPaint(appearance.body);
  const opacity = readNumber(appearance.opacity, 0.05, 1);
  if (body.revision === 1 && (paint.kind !== 'solid' || opacity !== 1)) throw new QrRecipeError('parameters');

  return {
    schemaVersion: 1,
    content: { kind: 'text', value: content.value },
    encoding: { revision, ecc: level, version, mask },
    style,
    body,
    finder: finderRegistry['standard-square'].validate(value.finder),
    protection: { policy, quietZone },
    appearance: { body: paint, finder: readColor(appearance.finder), light: readColor(appearance.light), opacity },
    seed,
  };
}
