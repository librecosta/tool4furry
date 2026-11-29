import { dataWindow } from '../matrix/topology';
import type { CreativeMatrix } from '../matrix/creative-matrix';
import { QrRecipeError, readFields } from '../recipe/fields';
import { rowRects } from '../rendering/geometry';

export type ModuleBody = Readonly<{
  engine: 'module';
  revision: 1;
  shape: 'square';
  size: Readonly<{ kind: 'fixed'; value: 1 }>;
}>;

export type ImageSourceRef =
  | Readonly<{ kind: 'procedural' | 'collection'; asset: { id: string; revision: number } }>
  | Readonly<{ kind: 'local'; slot: 'halftone'; sha256?: string }>;

/** Future image engines consume a resolved 3n × 3n field outside the serialized recipe. */
export type ImageField = Readonly<{ side: number; darkness: Uint8Array }>;

const moduleEngine = {
  id: 'module',
  revision: 1,
  title: { zh: '标准方格', en: 'Standard square modules' },
  status: 'foundation',
  defaults: { engine: 'module', revision: 1, shape: 'square', size: { kind: 'fixed', value: 1 } } satisfies ModuleBody,
  validate(value: unknown): ModuleBody {
    const { engine, revision, shape, size } = readFields(value, ['engine', 'revision', 'shape', 'size']);
    if (engine !== 'module' || revision !== 1) throw new QrRecipeError('revision');
    const fixed = readFields(size, ['kind', 'value']);
    if (shape !== 'square' || fixed.kind !== 'fixed' || fixed.value !== 1) throw new QrRecipeError('parameters');
    return { engine, revision, shape, size: { kind: 'fixed', value: 1 } };
  },
  generate(matrix: CreativeMatrix) {
    return rowRects(matrix.size, dataWindow(matrix).isDarkData);
  },
} as const;

export const engineRegistry = { module: moduleEngine };
