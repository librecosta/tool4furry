import { ModuleKind } from './classification';
import type { CreativeMatrix } from './creative-matrix';

export type Cell = Readonly<{ row: number; col: number }>;
type Step = -1 | 0 | 1;
export type Direction = readonly [row: -1 | 1, col: Step] | readonly [row: 0, col: -1 | 1];
const orthogonal: readonly Direction[] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const diagonal: readonly Direction[] = [[-1, -1], [-1, 1], [1, 1], [1, -1]];

export function dataWindow(matrix: CreativeMatrix) {
  const { size, cells, kinds } = matrix;
  const index = (row: number, col: number) => Number.isInteger(row) && Number.isInteger(col) &&
    row >= 0 && col >= 0 && row < size && col < size ? row * size + col : -1;
  const isData = (row: number, col: number) => kinds[index(row, col)] === ModuleKind.Data;
  const isDark = (row: number, col: number) => cells[index(row, col)] === 1;
  const isDarkData = (row: number, col: number) => isData(row, col) && isDark(row, col);
  const available = (row: number, col: number, occupancy?: Uint8Array) =>
    isDarkData(row, col) && !occupancy?.[index(row, col)];

  function* runs(direction: Direction, occupancy?: Uint8Array) {
    const [dy, dx] = direction;
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (!available(row, col, occupancy) || available(row - dy, col - dx, occupancy)) continue;
        let length = 0;
        while (length < size &&
          available(row + dy * length, col + dx * length, occupancy)) length++;
        if (length) yield { row, col, length, end: { row: row + dy * (length - 1), col: col + dx * (length - 1) } };
      }
    }
  }

  function* denseBlocks(edge: number, occupancy?: Uint8Array): Generator<Cell> {
    if (!Number.isInteger(edge) || edge < 1 || edge > size) return;
    // Snapshot occupancy for this pass. Consumers resolve overlaps before claiming a candidate.
    const stride = size + 1;
    const sums = new Uint32Array(stride * stride);
    for (let row = 0; row < size; row++) {
      let rowSum = 0;
      for (let col = 0; col < size; col++) {
        rowSum += Number(available(row, col, occupancy));
        sums[(row + 1) * stride + col + 1] = sums[row * stride + col + 1] + rowSum;
      }
    }
    for (let row = 0; row <= size - edge; row++) {
      for (let col = 0; col <= size - edge; col++) {
        const top = row * stride;
        const bottom = (row + edge) * stride;
        if (sums[bottom + col + edge] - sums[top + col + edge] - sums[bottom + col] + sums[top + col] === edge * edge) {
          yield { row, col };
        }
      }
    }
  }

  return {
    index, isData, isDark, isDarkData,
    neighbors(row: number, col: number, mode: 'orthogonal' | 'diagonal') {
      return (mode === 'orthogonal' ? orthogonal : diagonal).flatMap(([dy, dx]) =>
        index(row + dy, col + dx) >= 0 ? [{ row: row + dy, col: col + dx }] : []);
    },
    runs,
    denseBlocks,
    occupancy: () => new Uint8Array(cells.length),
  };
}
