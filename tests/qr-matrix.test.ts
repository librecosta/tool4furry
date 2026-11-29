import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { expect, it } from 'vitest';
import { encodeText, eccLevels, type CreativeMatrix } from '../src/tools/qr-code-generator/matrix/creative-matrix';
import { ModuleKind } from '../src/tools/qr-code-generator/matrix/classification';
import { moduleWindow } from '../src/tools/qr-code-generator/matrix/topology';

const automatic = { ecc: 'M', version: 'auto', mask: 'auto' } as const;

function scan({ size, cells, quietZone }: CreativeMatrix) {
  const scale = 5;
  const edge = (size + 2 * quietZone) * scale;
  const pad = quietZone * scale;
  const rgba = new Uint8ClampedArray(edge * edge * 4).fill(255);
  for (let y = pad; y < edge - pad; y++) {
    for (let x = pad; x < edge - pad; x++) {
      if (!cells[Math.floor((y - pad) / scale) * size + Math.floor((x - pad) / scale)]) continue;
      const offset = (y * edge + x) * 4;
      rgba.fill(0, offset, offset + 3);
    }
  }
  return jsQR(rgba, edge, edge, { inversionAttempts: 'dontInvert' });
}

it.each(eccLevels)('keeps original text and UTF-8 including CR/LF/CRLF at ECC %s', ecc => {
  const content = ' https://例子.test/a%20b?q=🦊&e=e\u0301\r\n尾\r A\nB ';
  const { matrix, payload } = encodeText(content, { ...automatic, ecc });
  const upstream = QRCode.create(content, { errorCorrectionLevel: ecc });
  expect([matrix.version, matrix.mask]).toEqual([upstream.version, upstream.maskPattern]);
  expect(matrix.cells).toEqual(upstream.modules.data);
  const result = scan(matrix);
  expect(result?.data).toBe(content);
  expect(result?.binaryData).toEqual([...payload.bytes]);
});

it('reports input, schema, and capacity limits independently', () => {
  expect(() => encodeText(' ', automatic)).toThrow('content');
  expect(() => encodeText('\udfff', automatic)).toThrow('content');
  expect(() => encodeText('0'.repeat(2001), automatic)).toThrow('inputLimit');
  expect(encodeText('0'.repeat(2000), automatic).matrix.version).toBeGreaterThan(1);
  expect(encodeText('a'.repeat(1273), { ...automatic, ecc: 'H' }).matrix.version).toBe(40);
  expect(() => encodeText('a'.repeat(1274), { ...automatic, ecc: 'H' })).toThrow('capacity');
  expect(() => encodeText('a'.repeat(100), { ...automatic, version: 1 })).toThrow('capacity');
  expect(() => encodeText('A', { ...automatic, version: 41 })).toThrow('encoding');
  expect(() => encodeText('A', automatic, 3)).toThrow('encoding');
});

it('finds bounded neighbors, runs and dense blocks using only available dark data cells', () => {
  const cells = Uint8Array.from([1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1]);
  const kinds = new Uint8Array(16);
  kinds[2] = ModuleKind.Timing;
  const window = moduleWindow({ size: 4, version: 1, cells, kinds, ecc: 'M', mask: 0, quietZone: 4 });
  expect(window.isDark(0, 2)).toBe(true);
  expect(window.isDarkIncluded(0, 2)).toBe(false);
  expect(window.index(2, -1)).toBe(-1);
  expect(window.neighbors(0, 0, 'orthogonal')).toEqual([{ row: 0, col: 1 }, { row: 1, col: 0 }]);
  expect(window.neighbors(0, 0, 'diagonal')).toEqual([{ row: 1, col: 1 }]);
  const occupancy = window.occupancy();
  expect([...window.denseBlocks(2, occupancy)]).toEqual([{ row: 0, col: 0 }]);
  occupancy[5] = 1;
  expect([...window.denseBlocks(2, occupancy)]).toEqual([]);
  expect([...window.runs([0, 1], occupancy)][0]).toEqual({ row: 0, col: 0, length: 2, end: { row: 0, col: 1 } });
  expect([...window.runs([1, 0], occupancy)][0]).toEqual({ row: 0, col: 0, length: 3, end: { row: 2, col: 0 } });
  expect([...window.runs([1, 1])][0]).toEqual({ row: 0, col: 0, length: 2, end: { row: 1, col: 1 } });
});
