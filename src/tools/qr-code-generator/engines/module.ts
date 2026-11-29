import { dataWindow } from '../matrix/topology';
import type { CreativeMatrix } from '../matrix/creative-matrix';
import { QrRecipeError, readFields, readNumber, readTag } from '../recipe/fields';
import { rowRects, type ModulePrimitive, type Primitive } from '../rendering/geometry';

export const moduleShapes = ['square', 'circle', 'rounded', 'connected', 'hexagon'] as const;
export type ModuleShape = typeof moduleShapes[number];
export type ModuleSize = Readonly<{ kind: 'fixed'; value: number } | { kind: 'seeded'; min: number; max: number }>;
const moduleRevision = 3;
export type ModuleBody = Readonly<{
  engine: 'module';
  revision: typeof moduleRevision;
  strategy: 'grid' | 'shape';
  shape: ModuleShape;
  size: ModuleSize;
  pointExpansion: 1 | 1.01;
}>;

export const moduleSizeRanges = {
  square: [0.2, 1], circle: [0.2, 1], rounded: [0.2, 1],
  connected: [0.55, 1.06], hexagon: [0.65, 1.3],
} as const satisfies Record<ModuleShape, readonly [number, number]>;

function readSize(value: unknown, shape: ModuleShape): ModuleSize {
  const [lower, upper] = moduleSizeRanges[shape];
  if (readTag(value, 'kind') === 'seeded') {
    const { min, max } = readFields(value, ['kind', 'min', 'max']);
    const low = readNumber(min, lower, upper);
    return { kind: 'seeded', min: low, max: readNumber(max, low, upper) };
  }
  const { kind, value: scale } = readFields(value, ['kind', 'value']);
  if (kind !== 'fixed') throw new QrRecipeError('parameters');
  return { kind, value: readNumber(scale, lower, upper) };
}

/** Coordinate mixer with the reference point-size salt (1). */
function sampleScale(seed: number, row: number, col: number, size: ModuleSize) {
  if (size.kind === 'fixed') return size.value;
  let bits = seed ^ Math.imul(row + 1, 0x9e3779b1) ^ Math.imul(col + 1, 0x85ebca6b) ^ Math.imul(2, 0xc2b2ae35);
  bits = Math.imul(bits ^ (bits >>> 15), 0x2c1b3c6d);
  bits ^= bits >>> 12;
  bits = Math.imul(bits, 0x297a2d39);
  bits ^= bits >>> 15;
  return size.min + (size.max - size.min) * ((bits >>> 0) / 0xffffffff);
}

const hexVertices = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)] as const);

function moduleShape(shape: ModuleShape, row: number, col: number, scale: number, pointExpansion: number, adjacent: (r: number, c: number) => boolean): Primitive {
  const x = col + 0.5;
  const y = row + 0.5;
  const box = (size: number) => ({ x: x - size / 2, y: y - size / 2, width: size, height: size });
  switch (shape) {
    case 'square': return { kind: 'rect', box: box(Math.min(1, scale * pointExpansion)), radius: 0 };
    case 'circle': return { kind: 'circle', x, y, radius: Math.min(1, scale * pointExpansion) / 2 };
    case 'rounded': return { kind: 'rounded', box: box(scale), radius: scale * 0.34 };
    case 'hexagon':
      return { kind: 'polygon', points: hexVertices.map(([dx, dy]) => [x + dx * 0.6 * scale, y + dy * 0.6 * scale]) };
    case 'connected': {
      const size = Math.min(1.04, scale + 0.02);
      const half = size / 2;
      const up = adjacent(row - 1, col);
      const right = adjacent(row, col + 1);
      const down = adjacent(row + 1, col);
      const left = adjacent(row, col - 1);
      const top = y - (up ? half : Math.min(0.5, half));
      const bottom = y + (down ? half : Math.min(0.5, half));
      const start = x - (left ? half : Math.min(0.5, half));
      const end = x + (right ? half : Math.min(0.5, half));
      const radius = Math.min(0.42, (end - start) / 2, (bottom - top) / 2);
      return {
        kind: 'connected', box: { x: start, y: top, width: end - start, height: bottom - top },
        corners: [up || left ? 0 : radius, up || right ? 0 : radius, down || right ? 0 : radius, down || left ? 0 : radius],
      };
    }
  }
}

const moduleEngine = {
  id: 'module',
  revision: moduleRevision,
  title: { zh: '模块几何', en: 'Module geometry' },
  status: 'foundation',
  defaults: { engine: 'module', revision: moduleRevision, strategy: 'grid', shape: 'square', size: { kind: 'fixed', value: 1 }, pointExpansion: 1 } satisfies ModuleBody,
  validate(value: unknown): ModuleBody {
    const { engine, revision, strategy, shape, size, pointExpansion } =
      readFields(value, ['engine', 'revision', 'strategy', 'shape', 'size', 'pointExpansion']);
    if (engine !== 'module' || revision !== moduleRevision) throw new QrRecipeError('revision');
    const selected = moduleShapes.find(candidate => candidate === shape);
    if (!selected || (strategy !== 'shape' && strategy !== 'grid')) throw new QrRecipeError('parameters');
    const parsed = readSize(size, selected);
    if (pointExpansion !== 1 && !(pointExpansion === 1.01 && (selected === 'square' || selected === 'circle'))) {
      throw new QrRecipeError('parameters');
    }
    if (strategy === 'grid' && (selected !== 'square' || parsed.kind !== 'fixed' || parsed.value !== 1 || pointExpansion !== 1)) {
      throw new QrRecipeError('parameters');
    }
    return { engine, revision, strategy, shape: selected, size: parsed, pointExpansion };
  },
  generateGrid(matrix: CreativeMatrix) {
    return rowRects(matrix.size, dataWindow(matrix).isDarkData);
  },
  *generateShapes(matrix: CreativeMatrix, body: ModuleBody, seed: number): Generator<ModulePrimitive> {
    const { isDarkData } = dataWindow(matrix);
    for (let row = 0; row < matrix.size; row++) {
      for (let col = 0; col < matrix.size; col++) {
        if (!isDarkData(row, col)) continue;
        const scale = sampleScale(seed, row, col, body.size);
        yield { row, col, shape: moduleShape(body.shape, row, col, scale, body.pointExpansion, isDarkData) };
      }
    }
  },
} as const;

export const engineRegistry = { module: moduleEngine };
