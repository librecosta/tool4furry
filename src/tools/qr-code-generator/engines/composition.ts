import type { CreativeMatrix } from '../matrix/creative-matrix';
import { moduleWindow, type Cell, type Direction, type ModuleFilter } from '../matrix/topology';
import { QrRecipeError, readFields, readNumber } from '../recipe/fields';
import type { BodyMark } from '../rendering/geometry';
import type { HexColor } from '../rendering/paint';

const revision = 1;
export type CompositionBody = Readonly<{ engine: 'composition'; revision: typeof revision; contentStroke: number; xStroke: number }>;
export const compositionStrokeRange = [0.25, 1] as const;
export const compositionColors = { blue: '#0B2D97', red: '#E02020', yellow: '#F6B506' } as const;

const vertical = [1, 0] as const;
const horizontal = [0, 1] as const;

function generateComposition(matrix: CreativeMatrix, { contentStroke, xStroke }: CompositionBody, _seed: number, includes?: ModuleFilter): readonly BodyMark[] {
  const window = moduleWindow(matrix, includes);
  const used = window.occupancy();
  const crosses: BodyMark[] = [];
  const bars: BodyMark[] = [];
  const points: BodyMark[] = [];

  for (const span of [3, 2]) {
    for (const { row, col } of window.denseBlocks(span, used)) {
      // denseBlocks snapshots its occupancy. Earlier row-major candidates may consume an overlapping block.
      let free = true;
      for (let dy = 0; dy < span; dy++) {
        for (let dx = 0; dx < span; dx++) {
          if (used[window.index(row + dy, col + dx)]) free = false;
        }
      }
      if (!free) continue;
      for (let dy = 0; dy < span; dy++) {
        for (let dx = 0; dx < span; dx++) used[window.index(row + dy, col + dx)] = 1;
      }
      const inset = (xStroke / Math.sqrt(8)) * (span / 3);
      const left = col + inset;
      const top = row + inset;
      const right = col + span - inset;
      const bottom = row + span - inset;
      crosses.push(
        { shape: { kind: 'line', from: [left, top], to: [right, bottom], width: xStroke }, color: compositionColors.blue },
        { shape: { kind: 'line', from: [right, top], to: [left, bottom], width: xStroke }, color: compositionColors.blue },
      );
    }
  }

  const inset = (1 - contentStroke) / 2;
  const block = ({ row, col }: Cell, width: number, height: number, color: HexColor): BodyMark =>
    ({ shape: { kind: 'rect', box: { x: col + inset, y: row + inset, width, height }, radius: 0 }, color });
  const drawBars = (runs: Iterable<Cell & { length: number }>, [dy, dx]: Direction, min: number, color: HexColor) => {
    for (const { row, col, length } of runs) {
      if (length < min) continue;
      for (let i = 0; i < length; i++) used[window.index(row + dy * i, col + dx * i)] = 1;
      bars.push(block({ row, col }, contentStroke + dx * (length - 1), contentStroke + dy * (length - 1), color));
      // Keep the reference's matching end block on each red column.
      if (dy) bars.push(block({ row: row + length - 1, col }, contentStroke, contentStroke, color));
    }
  };
  const columns = Array.from(window.runs(vertical, used)).sort((a, b) => a.col - b.col || a.row - b.row);
  drawBars(columns, vertical, 3, compositionColors.red);
  drawBars(window.runs(horizontal, used), horizontal, 2, compositionColors.yellow);

  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      if (window.isDarkIncluded(row, col) && !used[window.index(row, col)]) {
        points.push(block({ row, col }, contentStroke, contentStroke, compositionColors.yellow));
      }
    }
  }
  return [...bars, ...crosses, ...points];
}

export const compositionEngine = {
  id: 'composition', revision,
  defaults: { engine: 'composition', revision, contentStroke: 0.45, xStroke: 0.45 } satisfies CompositionBody,
  validate(value: unknown): CompositionBody {
    const { engine, revision: version, contentStroke, xStroke } = readFields(value, ['engine', 'revision', 'contentStroke', 'xStroke']);
    if (engine !== 'composition' || version !== revision) throw new QrRecipeError('revision');
    return {
      engine, revision, contentStroke: readNumber(contentStroke, ...compositionStrokeRange),
      xStroke: readNumber(xStroke, ...compositionStrokeRange),
    };
  },
  generate: generateComposition,
} as const;
