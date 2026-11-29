import { QrRecipeError, readFields } from '../recipe/fields';
import { rowRects } from '../rendering/geometry';

export type StandardFinder = Readonly<{ id: 'standard-square'; revision: 1; params: Record<string, never> }>;

function isDark(row: number, col: number) {
  const distance = Math.max(Math.abs(row - 3), Math.abs(col - 3));
  return distance !== 2;
}

const standardFinder = {
  id: 'standard-square',
  revision: 1,
  title: { zh: '标准定位图案', en: 'Standard finder' },
  status: 'foundation',
  defaults: { id: 'standard-square', revision: 1, params: {} } satisfies StandardFinder,
  controls: [],
  validate(value: unknown): StandardFinder {
    const { id, revision, params } = readFields(value, ['id', 'revision', 'params']);
    if (id !== 'standard-square' || revision !== 1) throw new QrRecipeError('revision');
    readFields(params, []);
    return { id, revision, params: {} };
  },
  generate() {
    return { dark: rowRects(7, isDark), light: rowRects(7, (row, col) => !isDark(row, col)) };
  },
} as const;

export const finderRegistry = { 'standard-square': standardFinder };
