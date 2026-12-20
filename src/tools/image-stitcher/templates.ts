import type { CropRect } from '../image-resize-crop/geometry';

// A spans the main cell. Repeated letters merge tracks, including internal gutters.
const patterns = [
  ['AAB'],
  ['AAB', 'AAC'], ['BAAC'],
  ['AAB', 'AAC', 'AAD'], ['AAB', 'CDD'],
  ['AABC', 'AADE'], ['AAABBB', 'CCDDEE'], ['BAAD', 'CAAE'],
  ['AAB', 'AAC', 'DEF'],
  ['AABC', 'AADE', 'AAFG'],
  ['AAAAAAAAAAAA', 'BBBBCCCCDDDD', 'EEEFFFGGGHHH'],
  ['AABC', 'AADE', 'AAFG', 'AAHI'],
];

export type Template = {
  id: string;
  columns: number;
  rows: number;
  cells: CropRect[];
  main: boolean;
};

function variants(pattern: string[]): Template[] {
  const result: Template[] = [];
  const seen = new Set<string>();
  for (const transpose of [false, true]) {
    const rows = transpose ? [...pattern[0]].map((_, i) => pattern.map(row => row[i]).join('')) : pattern;
    for (const flipX of [false, true]) for (const flipY of [false, true]) {
      const grid = (flipY ? rows.toReversed() : rows).map(row => flipX ? [...row].reverse().join('') : row);
      const cells: CropRect[] = [];
      grid.forEach((row, y) => [...row].forEach((letter, x) => {
        const i = letter.charCodeAt(0) - 65;
        const start = cells[i] ?? { x, y };
        cells[i] = { x: start.x, y: start.y, width: x - start.x + 1, height: y - start.y + 1 };
      }));
      // Reflections which only permute equally sized photos aren't new layouts.
      const shape = cells.map(c => [c.x, c.y, c.width, c.height].join(',')).sort().join('/');
      if (seen.has(shape)) continue;
      seen.add(shape);
      const area = (c: CropRect) => c.width * c.height;
      result.push({ id: grid.join('-'), columns: grid[0].length, rows: grid.length, cells,
        main: cells.slice(1).every(c => area(c) < area(cells[0])) });
    }
  }
  return result;
}

export const templates = patterns.flatMap(variants);

export function templateCells(template: Template, width: number, height: number, gap: number) {
  const xAt = (i: number) => Math.round(i * (width + gap) / template.columns);
  const yAt = (i: number) => Math.round(i * (height + gap) / template.rows);
  return template.cells.map(c => {
    const x = xAt(c.x), y = yAt(c.y);
    return { x, y, width: xAt(c.x + c.width) - gap - x, height: yAt(c.y + c.height) - gap - y };
  });
}
