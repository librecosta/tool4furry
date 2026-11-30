import { describe, expect, it } from 'vitest';
import { compositionColors, compositionEngine } from '../src/tools/qr-code-generator/engines/composition';
import { lineEngine, lineTypes } from '../src/tools/qr-code-generator/engines/lines';
import { ModuleKind } from '../src/tools/qr-code-generator/matrix/classification';
import { encodeText, type CreativeMatrix } from '../src/tools/qr-code-generator/matrix/creative-matrix';
import type { Primitive } from '../src/tools/qr-code-generator/rendering/geometry';

function fixture(rows: readonly string[]): CreativeMatrix {
  const chars = rows.join('');
  return {
    version: 1, size: rows.length, ecc: 'M', mask: 0, quietZone: 4,
    cells: Uint8Array.from(chars, cell => Number(cell !== '.')),
    kinds: Uint8Array.from(chars, cell => cell === 'T' ? ModuleKind.Timing : ModuleKind.Data),
  };
}

function coversLineCenter(shape: Primitive, x: number, y: number) {
  if (shape.kind === 'circle') return shape.x === x && shape.y === y;
  if (shape.kind !== 'line') return false;
  const dx = shape.to[0] - shape.from[0];
  const dy = shape.to[1] - shape.from[1];
  const offsetX = x - shape.from[0];
  const offsetY = y - shape.from[1];
  const position = Math.max(0, Math.min(1, (offsetX * dx + offsetY * dy) / (dx * dx + dy * dy)));
  return Math.hypot(offsetX - dx * position, offsetY - dy * position) <= shape.width / 2;
}

describe('A2 line geometry', () => {
  const { matrix } = encodeText('https://example.com', { ecc: 'M', mask: 0, version: 2 });

  it('generates all seven distinct line layouts with a mark over each dark data center', () => {
    const layouts = new Set<string>();
    for (const lineType of lineTypes) {
      const marks = lineEngine.generate(matrix, { ...lineEngine.defaults, lineType }, 42);
      expect(marks.some(mark => mark.shape.kind === 'line')).toBe(true);
      for (let index = 0; index < matrix.cells.length; index++) {
        if (!matrix.cells[index] || matrix.kinds[index] !== ModuleKind.Data) continue;
        const x = index % matrix.size + 0.5;
        const y = Math.floor(index / matrix.size) + 0.5;
        expect(marks.some(mark => coversLineCenter(mark.shape, x, y)), `${lineType} [${x},${y}]`).toBe(true);
      }
      layouts.add(JSON.stringify(marks));
    }
    expect(layouts.size).toBe(7);
  });

  it('claims four vertical cells before joining leftover cells horizontally and excludes Timing', () => {
    const matrix = fixture(['#....', '#....', '#....', '#....', '####T']);
    expect(lineEngine.generate(matrix, lineEngine.defaults, 42)).toEqual([
      { shape: { kind: 'line', from: [0.5, 0.5], to: [0.5, 3.5], width: 0.6 } },
      { shape: { kind: 'line', from: [0.5, 4.5], to: [3.5, 4.5], width: 0.6 } },
    ]);
  });

  it('keeps the authored ascending Cross endpoint and overlays a deterministic dot per cell', () => {
    const matrix = fixture(['..#', '.#.', '#..']);
    const body = { ...lineEngine.defaults, lineType: 'cross' } as const;
    const marks = lineEngine.generate(matrix, body, 42);
    expect(marks.map(mark => mark.shape.kind)).toEqual(['line', 'circle', 'circle', 'circle']);
    expect(marks[0].shape).toMatchObject({ from: [2.5, 0.5], to: [-0.5, 2.5] });
    expect(lineEngine.generate(matrix, body, 42)).toEqual(marks);
    expect(lineEngine.generate(matrix, body, 43)).not.toEqual(marks);
  });
});

describe('SP1 composition geometry', () => {
  it('claims dense blocks first and draws orthogonal bars, blue crosses, and final points in order', () => {
    const matrix = fixture([
      '###..##..#', '###..##..#', '###......#', '..........', '..##......',
      '..........', '..........', '..........', '......#...', '.........T',
    ]);
    const marks = compositionEngine.generate(matrix, compositionEngine.defaults, 42);
    const { blue, red, yellow } = compositionColors;
    expect(marks.map(mark => [mark.shape.kind, mark.color])).toEqual([
      ['rect', red], ['rect', red], ['rect', yellow], ['line', blue],
      ['line', blue], ['line', blue], ['line', blue], ['rect', yellow],
    ]);
    expect(marks[0].shape).toMatchObject({ box: { width: 0.45, height: 2.45 } });
    expect(marks[2].shape).toMatchObject({ box: { width: 1.45, height: 0.45 } });
    expect(marks[3].shape).toMatchObject({ width: 0.45 });
  });

  it('claims the first row-major dense block when candidate blocks overlap', () => {
    const matrix = fixture(['####.', '####.', '####.', '.....', '.....']);
    const marks = compositionEngine.generate(matrix, compositionEngine.defaults, 42);
    expect(marks.map(mark => mark.color)).toEqual([
      compositionColors.red, compositionColors.red, compositionColors.blue, compositionColors.blue,
    ]);
    expect(marks[0].shape).toMatchObject({ box: { x: 3.275, width: 0.45, height: 2.45 } });
  });
});

it('validates current A2 and SP1 parameters and rejects unknown fields and out-of-bounds numbers', () => {
  expect(lineEngine.validate(lineEngine.defaults)).toEqual(lineEngine.defaults);
  expect(compositionEngine.validate(compositionEngine.defaults)).toEqual(compositionEngine.defaults);
  expect(() => lineEngine.validate({ ...lineEngine.defaults, lineType: 'zigzag' })).toThrow();
  expect(() => lineEngine.validate({ ...lineEngine.defaults, width: 0 })).toThrow();
  expect(() => compositionEngine.validate({ ...compositionEngine.defaults, color: 'red' })).toThrow();
  expect(() => compositionEngine.validate({ ...compositionEngine.defaults, xStroke: Infinity })).toThrow();
});
