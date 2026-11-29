export type ModuleRect = Readonly<{ row: number; col: number; width: number; height: number }>;

export function* rowRects(size: number, includes: (row: number, col: number) => boolean): Generator<ModuleRect> {
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size;) {
      if (!includes(row, col)) {
        col++;
        continue;
      }
      const start = col++;
      while (col < size && includes(row, col)) col++;
      yield { row, col: start, width: col - start, height: 1 };
    }
  }
}
