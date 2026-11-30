import { defaultQrBackgroundColor } from '../background';
import { engineRegistry, type EngineId } from '../engines/catalog';
import type { ModuleBody, ModuleShape, ModuleSize } from '../engines/module';
import { finderRegistry, type FinderId } from '../finders/catalog';
import { qrQuietZone } from '../matrix/classification';
import type { Ecc, EncodingOptions } from '../matrix/creative-matrix';
import { QrRecipeError, readFields } from '../recipe/fields';
import { defaultGradient, type HexColor, type Paint } from '../rendering/paint';

const common = {
  finder: finderRegistry['standard-square'].defaults,
  protection: { policy: 'strict-v1', quietZone: qrQuietZone, timing: 'standard', alignment: 'standard' },
} as const;
const creativeProtection = { ...common.protection, timing: 'artistic', alignment: 'artistic' } as const;
const ink = { kind: 'solid', color: '#000000' } as const;
const appearance = { body: ink, finder: ink, syncFinder: false, light: defaultQrBackgroundColor, opacity: 1 } as const;
const sample = 'https://example.com';

function candidate<const Id extends string>(id: Id, title: { zh: string; en: string },
  shape: ModuleShape, size: ModuleSize, recommendedEcc: Ecc, recommendedFinder: FinderId,
  { opacity = 1, paint = ink, pointExpansion = 1 }: { opacity?: number; paint?: Paint; pointExpansion?: 1 | 1.01 } = {}) {
  return {
    id, revision: 1, title, sample, recommendedEcc, recommendedFinder, defaultVersion: 'auto', status: 'candidate',
    engine: engineRegistry.module.id,
    defaults() {
      return {
        ...common,
        protection: creativeProtection,
        style: { id, revision: 1 },
        finder: finderRegistry[recommendedFinder].defaults,
        body: { engine: 'module', revision: engineRegistry.module.revision, strategy: 'shape', shape, size, pointExpansion } satisfies ModuleBody,
        appearance: { ...appearance, body: paint, opacity },
      } as const;
    },
  } as const;
}

function enginePreset<const Id extends string>(id: Id, title: { zh: string; en: string },
  engine: Exclude<EngineId, 'module'>, recommendedEcc: Ecc, recommendedFinder: FinderId,
  { finderColor = appearance.finder.color, defaultVersion = 'auto' }: {
    finderColor?: HexColor;
    defaultVersion?: EncodingOptions['version'];
  } = {}) {
  return {
    id, revision: 1, title, sample, recommendedEcc, recommendedFinder, defaultVersion, status: 'candidate', engine,
    defaults() {
      return {
        ...common, protection: creativeProtection, style: { id, revision: 1 }, finder: finderRegistry[recommendedFinder].defaults,
        body: engineRegistry[engine].defaults, appearance: { ...appearance, finder: { kind: 'solid', color: finderColor } },
      } as const;
    },
  } as const;
}

const fixed = (value: number) => ({ kind: 'fixed', value } as const);
const a1Point = { pointExpansion: 1.01 } as const;

export const styleRegistry = {
  standard: {
    id: 'standard', revision: 1, title: { zh: '标准二维码', en: 'Standard QR' },
    sample, recommendedEcc: 'M', recommendedFinder: 'standard-square', defaultVersion: 'auto', status: 'foundation',
    engine: engineRegistry.module.id,
    defaults() {
      return { ...common, style: { id: 'standard', revision: 1 }, body: engineRegistry.module.defaults, appearance } as const;
    },
  },
  a1: candidate('a1', { zh: '基础方阵', en: 'Basic square' }, 'square', fixed(0.75), 'M', 'square', a1Point),
  a1c: candidate('a1c', { zh: '轻圆点', en: 'Light dots' }, 'circle', fixed(0.75), 'M', 'ring', { ...a1Point, opacity: 0.5 }),
  a1p: candidate('a1p', { zh: '行星点阵', en: 'Planet dots' }, 'circle', { kind: 'seeded', min: 0.3, max: 1 }, 'M', 'planet', a1Point),
  r1: candidate('r1', { zh: '柔方', en: 'Soft squares' }, 'rounded', fixed(0.75), 'M', 'soft'),
  c1: candidate('c1', { zh: '流线', en: 'Flow' }, 'connected', fixed(1), 'M', 'soft'),
  h1: candidate('h1', { zh: '六角', en: 'Hexagons' }, 'hexagon', fixed(0.75), 'H', 'cut'),
  a2: enginePreset('a2', { zh: '交错线', en: 'Lines' }, 'line', 'Q', 'soft'),
  sp1: enginePreset('sp1', { zh: '构成派', en: 'Composition' }, 'composition', 'M', 'dsj', { finderColor: '#0B2D97' }),
  c2: enginePreset('c2', { zh: '图像半调', en: 'Image halftone' }, 'halftone', 'H', 'pixel', { defaultVersion: 8 }),
  g1: candidate('g1', { zh: '渐变', en: 'Gradient' }, 'circle', fixed(0.86), 'H', 'soft',
    { paint: { ...defaultGradient, space: 'whole' } }),
} as const;

export type StyleId = keyof typeof styleRegistry;
export type StyleRef = Readonly<{ id: StyleId; revision: 1 }>;
export const styleIds = Object.keys(styleRegistry) as StyleId[];

export function isStyleId(value: unknown): value is StyleId {
  return typeof value === 'string' && Object.hasOwn(styleRegistry, value);
}

export function readStyle(value: unknown): StyleRef {
  const { id, revision } = readFields(value, ['id', 'revision']);
  if (!isStyleId(id) || styleRegistry[id].revision !== revision) throw new QrRecipeError('revision');
  return { id, revision: styleRegistry[id].revision };
}

/** The reference preview starts from the FNV-1a hash of its sample text. */
export function sampleSeed(content: string) {
  let seed = 2166136261;
  for (let index = 0; index < content.length; index++) seed = Math.imul(seed ^ content.charCodeAt(index), 16777619);
  return seed >>> 0;
}
