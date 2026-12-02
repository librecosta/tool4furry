import { readEngineBody, type EngineBody } from '../engines/catalog';
import { defaultQrBackground, readQrBackground, type QrBackground } from '../background';
import { readFinder, type FinderRef } from '../finders/catalog';
import { qrQuietZone } from '../matrix/classification';
import { eccLevels, isMask, isVersion, readPayload, type Ecc, type EncodingOptions } from '../matrix/creative-matrix';
import { readColor, readPaint, type HexColor, type Paint } from '../rendering/paint';
import { readStyle, sampleSeed, styleRegistry, type StyleId, type StyleRef } from '../styles/catalog';
import { QrRecipeError, readFields, readNumber } from './fields';

export type FunctionalPattern = 'artistic' | 'standard';

export type CreativeQrRecipe = Readonly<{
  schemaVersion: 4;
  content: Readonly<{ kind: 'text'; value: string }>;
  encoding: EncodingOptions & { readonly revision: 1 };
  style: StyleRef;
  body: EngineBody;
  finder: FinderRef;
  protection: Readonly<{ policy: 'strict-v1'; quietZone: number; timing: FunctionalPattern; alignment: FunctionalPattern }>;
  appearance: Readonly<{ body: Paint; finder: Paint; syncFinder: boolean; light: HexColor; opacity: number }>;
  background: QrBackground;
  seed: number;
}>;

export function applyStyle(recipe: CreativeQrRecipe, style: StyleRef): CreativeQrRecipe {
  const selected = readStyle(style);
  const defaults = styleDefaults(selected.id);
  return { ...recipe, ...defaults, appearance: { ...defaults.appearance, light: recipe.appearance.light } };
}

function styleDefaults(id: StyleId) {
  const defaults = styleRegistry[id].defaults();
  return {
    ...defaults,
    body: readEngineBody(defaults.body),
    finder: readFinder(defaults.finder),
    protection: { ...defaults.protection },
    appearance: { ...defaults.appearance, body: readPaint(defaults.appearance.body), finder: readPaint(defaults.appearance.finder) },
  };
}

export function createStandardRecipe(content: string = styleRegistry.standard.sample, ecc: Ecc = 'M'): CreativeQrRecipe {
  return {
    schemaVersion: 4, content: { kind: 'text', value: content },
    encoding: { revision: 1, ecc, version: 'auto', mask: 'auto' },
    ...styleDefaults('standard'),
    background: defaultQrBackground,
    seed: 0,
  };
}

export function createStyleSample(id: StyleId): CreativeQrRecipe {
  const style = styleRegistry[id];
  const recipe = createStandardRecipe(style.sample, style.recommendedEcc);
  return applyStyle({
    ...recipe,
    encoding: { ...recipe.encoding, version: style.defaultVersion },
    seed: id === 'standard' ? recipe.seed : sampleSeed(style.sample),
  }, { id, revision: style.revision });
}

export function validateCreativeRecipe(input: unknown): CreativeQrRecipe {
  const versionField = typeof input === 'object' && input !== null && Object.getOwnPropertyDescriptor(input, 'schemaVersion');
  if (versionField && Object.hasOwn(versionField, 'value') && versionField.value !== 4) throw new QrRecipeError('version');
  const value = readFields(input, ['schemaVersion', 'content', 'encoding', 'style', 'body', 'finder', 'protection', 'appearance', 'background', 'seed']);
  if (value.schemaVersion !== 4) throw new QrRecipeError('version');

  const content = readFields(value.content, ['kind', 'value']);
  if (content.kind !== 'text' || typeof content.value !== 'string') throw new QrRecipeError('parameters');
  readPayload(content.value);

  const { revision, ecc, version, mask } = readFields(value.encoding, ['revision', 'ecc', 'version', 'mask']);
  if (revision !== 1) throw new QrRecipeError('revision');
  const level = eccLevels.find(candidate => candidate === ecc);
  if (!level || (version !== 'auto' && !isVersion(version)) || (mask !== 'auto' && !isMask(mask))) {
    throw new QrRecipeError('parameters');
  }

  const { policy, quietZone, timing, alignment } = readFields(value.protection, ['policy', 'quietZone', 'timing', 'alignment']);
  const { seed } = value;
  const appearance = readFields(value.appearance, ['body', 'finder', 'syncFinder', 'light', 'opacity']);
  if (policy !== 'strict-v1' || typeof quietZone !== 'number' || !Number.isInteger(quietZone) ||
      quietZone < qrQuietZone || quietZone > 16 || (timing !== 'artistic' && timing !== 'standard') ||
      (alignment !== 'artistic' && alignment !== 'standard') || typeof seed !== 'number' ||
      !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new QrRecipeError('parameters');
  }

  const style = readStyle(value.style);
  const body = readEngineBody(value.body);
  const selected = styleRegistry[style.id];
  if (body.engine !== selected.engine) throw new QrRecipeError('revision');
  const paint = readPaint(appearance.body);
  const finderPaint = readPaint(appearance.finder);
  const opacity = readNumber(appearance.opacity, 0.05, 1);
  if (typeof appearance.syncFinder !== 'boolean' || (finderPaint.kind !== 'solid' && finderPaint.space === 'whole')) {
    throw new QrRecipeError('parameters');
  }
  if (body.engine === 'module' && body.strategy === 'grid' && (opacity !== 1 || timing !== 'standard' || alignment !== 'standard')) {
    throw new QrRecipeError('parameters');
  }

  return {
    schemaVersion: 4,
    content: { kind: 'text', value: content.value },
    encoding: { revision, ecc: level, version, mask },
    style,
    body,
    finder: readFinder(value.finder),
    protection: { policy, quietZone, timing, alignment },
    appearance: { body: paint, finder: finderPaint, syncFinder: appearance.syncFinder, light: readColor(appearance.light), opacity },
    background: readQrBackground(value.background),
    seed,
  };
}
