import type { CreativeMatrix } from '../matrix/creative-matrix';
import { moduleWindow, type Cell, type Direction, type ModuleFilter } from '../matrix/topology';
import { QrRecipeError, readFields, readNumber } from '../recipe/fields';
import type { BodyMark } from '../rendering/geometry';
import { sampleCoordinate } from './seed';

export const lineTypes = ['horizontal', 'vertical', 'interlock', 'radial', 'tl-br', 'tr-bl', 'cross'] as const;
export type LineType = typeof lineTypes[number];
export const lineWidthRange = [0.12, 1] as const;

const revision = 1;
export type LineBody = Readonly<{ engine: 'line'; revision: typeof revision; lineType: LineType; width: number }>;

const horizontal = [0, 1] as const;
const vertical = [1, 0] as const;
const descending = [1, 1] as const;
const ascending = [1, -1] as const;
const directDirections = { horizontal, vertical, 'tl-br': descending, 'tr-bl': ascending } as const;

function generateLines(matrix: CreativeMatrix, { lineType, width }: LineBody, seed: number, includes?: ModuleFilter): readonly BodyMark[] {
  const window = moduleWindow(matrix, includes);
  const used = window.occupancy();
  const { size } = matrix;
  const lines: BodyMark[] = [];
  const dots: BodyMark[] = [];
  const available = (row: number, col: number) => window.isDarkIncluded(row, col) && !used[window.index(row, col)];
  const addStroke = ({ row, col }: Cell, end: Cell, thickness = width) => {
    lines.push({ shape: { kind: 'line', from: [col + 0.5, row + 0.5], to: [end.col + 0.5, end.row + 0.5], width: thickness } });
  };
  const claim = ({ row, col }: Cell, [dy, dx]: Direction, length: number) => {
    if (length < 2) return;
    for (let i = 0; i < length; i++) used[window.index(row + i * dy, col + i * dx)] = 1;
    addStroke({ row, col }, { row: row + (length - 1) * dy, col: col + (length - 1) * dx });
  };

  if (lineType === 'cross') {
    // The reference draws both diagonal passes without occupancy, then overlays a point per dark cell.
    const runs = [
      ...Array.from(window.runs(descending), run => ({ ...run, salt: 3 })),
      ...Array.from(window.runs(ascending), run => ({ ...run, salt: 4 })),
    ].sort((a, b) => a.row - b.row || a.col - b.col || a.salt - b.salt);
    for (const run of runs) {
      if (run.length < 2) continue;
      // The second reference pass ends one column past its last dark cell. Artwork clips the stroke at protected regions.
      const end = run.salt === 4 ? { ...run.end, col: run.end.col - 1 } : run.end;
      addStroke(run, end, width * (0.3 + sampleCoordinate(seed, run.row, run.col, run.salt) * 0.7) / 2);
    }
  } else if (lineType === 'interlock') {
    // Split vertical runs first (column-major), then rescan the unclaimed window horizontally.
    const weave = (runs: Iterable<Cell & { length: number }>, direction: Direction) => {
      const [dy, dx] = direction;
      for (const run of runs) {
        for (let start = 0; start < run.length; start += 4) {
          claim({ row: run.row + start * dy, col: run.col + start * dx }, direction, Math.min(4, run.length - start));
        }
      }
    };
    const columns = Array.from(window.runs(vertical, used)).sort((a, b) => a.col - b.col || a.row - b.row);
    weave(columns, vertical);
    weave(window.runs(horizontal, used), horizontal);
  } else if (lineType === 'radial') {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (!available(row, col)) continue;
        const direction = (col > row) !== (col + row < size) ? vertical : horizontal;
        const [dy, dx] = direction;
        if (available(row - dy, col - dx)) continue;
        let length = 1;
        while (length < 4 && available(row + length * dy, col + length * dx)) length++;
        claim({ row, col }, direction, length);
      }
    }
  } else {
    const direction = directDirections[lineType];
    for (const run of window.runs(direction, used)) claim(run, direction, run.length);
  }

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!available(row, col)) continue;
      const scale = lineType === 'cross' ? 0.33 + sampleCoordinate(seed, row, col, 5) * 0.57 : 1;
      dots.push({ shape: { kind: 'circle', x: col + 0.5, y: row + 0.5, radius: width * scale / 2 } });
    }
  }
  return [...lines, ...dots];
}

export const lineEngine = {
  id: 'line', revision,
  defaults: { engine: 'line', revision, lineType: 'interlock', width: 0.6 } satisfies LineBody,
  validate(value: unknown): LineBody {
    const { engine, revision: version, lineType, width } = readFields(value, ['engine', 'revision', 'lineType', 'width']);
    if (engine !== 'line' || version !== revision) throw new QrRecipeError('revision');
    const type = lineTypes.find(candidate => candidate === lineType);
    if (!type) throw new QrRecipeError('parameters');
    return { engine, revision, lineType: type, width: readNumber(width, ...lineWidthRange) };
  },
  generate: generateLines,
} as const;
