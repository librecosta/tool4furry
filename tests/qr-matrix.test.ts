import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { expect, it, vi } from 'vitest';
import { encodeText, eccLevels, type CreativeMatrix } from '../src/tools/qr-code-generator/matrix/creative-matrix';
import { ModuleKind } from '../src/tools/qr-code-generator/matrix/classification';
import { moduleWindow } from '../src/tools/qr-code-generator/matrix/topology';
import type { ScanRequest } from '../src/tools/qr-code-generator/verification/scan';

const automatic = { ecc: 'M', version: 'auto', mask: 'auto' } as const;

function rasterize({ size, cells, quietZone }: CreativeMatrix, inverted = false) {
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
  if (inverted) {
    for (let offset = 0; offset < rgba.length; offset += 4) {
      rgba.fill(255 - rgba[offset], offset, offset + 3);
    }
  }
  return { data: rgba, width: edge, height: edge, colorSpace: 'srgb' } satisfies ImageData;
}

it.each(eccLevels)('keeps original text and UTF-8 including CR/LF/CRLF at ECC %s', ecc => {
  const content = ' https://例子.test/a%20b?q=🦊&e=e\u0301\r\n尾\r A\nB ';
  const { matrix, payload } = encodeText(content, { ...automatic, ecc });
  const upstream = QRCode.create(content, { errorCorrectionLevel: ecc });
  expect([matrix.version, matrix.mask]).toEqual([upstream.version, upstream.maskPattern]);
  expect(matrix.cells).toEqual(upstream.modules.data);
  const { data, width, height } = rasterize(matrix);
  const result = jsQR(data, width, height, { inversionAttempts: 'dontInvert' });
  expect(result?.data).toBe(content);
  expect(result?.binaryData).toEqual([...payload.bytes]);
});

it('lets the real scanner read both polarities while requiring exact bytes', async () => {
  const postMessage = vi.fn();
  const scope: { postMessage: typeof postMessage; onmessage?: (event: { data: ScanRequest }) => void } = { postMessage };
  vi.stubGlobal('self', scope);
  try {
    await import('../src/tools/qr-code-generator/verification/qr-scan.worker');
    const { matrix, payload } = encodeText('Inverse QR 🦊', automatic);
    scope.onmessage?.({ data: { pixels: rasterize(matrix), expected: payload } });
    scope.onmessage?.({ data: { pixels: rasterize(matrix, true), expected: payload } });
    scope.onmessage?.({ data: { pixels: rasterize(matrix, true), expected: { ...payload, bytes: new Uint8Array(payload.bytes.length) } } });
    expect(postMessage.mock.calls).toEqual([[true], [true], [false]]);
  } finally {
    vi.unstubAllGlobals();
  }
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
