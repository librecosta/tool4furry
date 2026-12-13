import { describe, expect, it, vi } from 'vitest';
import QRCode from 'qrcode';
import { encodeText, type Ecc, type Mask } from '../src/tools/qr-code-generator/matrix/creative-matrix';
import { ModuleKind } from '../src/tools/qr-code-generator/matrix/classification';

describe('qrcode@1.5.4 reserved module contract', () => {
  it.each(Array.from({ length: 40 }, (_, i) => i + 1))('matches every reserved cell for version %i', version => {
    const text = 'HELLO WORLD';
    const mask = (version % 8) as Mask;
    const ecc: Ecc = version === 1 ? 'M' : 'H';
    const upstream = QRCode.create(text, { version, maskPattern: mask, errorCorrectionLevel: ecc });
    const { matrix } = encodeText(text, { version, mask, ecc });
    const { size, cells, kinds } = matrix;
    expect([matrix.version, size, matrix.mask, matrix.ecc, matrix.quietZone]).toEqual([version, 17 + 4 * version, mask, ecc, 4]);
    const reserved = kinds.map(kind => Number(kind !== ModuleKind.Data));
    expect(Buffer.from(cells).equals(upstream.modules.data), 'matrix bits').toBe(true);
    expect(Buffer.from(reserved).equals(upstream.modules.reservedBit), 'reserved cells').toBe(true);
    const counts = Array<number>(8).fill(0);
    kinds.forEach(kind => { counts[kind]++; });
    expect(counts[ModuleKind.Finder]).toBe(147);
    expect(counts[ModuleKind.FinderSeparator]).toBe(45);
    expect(counts[ModuleKind.FormatInfo]).toBe(30);
    expect(counts[ModuleKind.FixedDark]).toBe(1);
    expect(counts[ModuleKind.VersionInfo]).toBe(version >= 7 ? 36 : 0);
    const at = (row: number, col: number) => row * size + col;
    expect(kinds[at(size - 8, 8)]).toBe(ModuleKind.FixedDark);
    expect(cells[at(size - 8, 8)]).toBe(1);
    expect(kinds[at(8, size - 8)]).toBe(ModuleKind.FormatInfo);
    expect(kinds[at(size - 7, 8)]).toBe(ModuleKind.FormatInfo);
    expect(kinds[at(6, 8)]).toBe(ModuleKind.Timing);
    expect(kinds[at(7, 0)]).toBe(ModuleKind.FinderSeparator);
    expect(cells.some((bit, i) => kinds[i] === ModuleKind.FinderSeparator && bit === 1)).toBe(false);
  });

  it.each([
    [7, [6, 22, 38]], [14, [6, 26, 46, 66]], [32, [6, 34, 60, 86, 112, 138]],
  ] as const)('protects alignment centers and takes precedence over timing at version %i', (version, centers) => {
    const { matrix } = encodeText('A', { version, ecc: 'M', mask: 0 });
    const { size, kinds, cells } = matrix;
    const last = size - 7;
    for (const row of centers) {
      for (const col of centers) {
        if ((row === 6 && (col === 6 || col === last)) || (row === last && col === 6)) continue;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const index = (row + dy) * size + col + dx;
            expect(kinds[index]).toBe(ModuleKind.Alignment);
            expect(cells[index]).toBe(Number(Math.max(Math.abs(dy), Math.abs(dx)) !== 1));
          }
        }
      }
    }
  });

  it.each(['missing', 'wrong length', 'invalid value', 'valid flipped bits'])('fails closed with %s mask', variant => {
    const upstream = QRCode.create('HELLO WORLD');
    const { reservedBit } = upstream.modules;
    const mask = variant === 'missing' ? undefined : variant === 'wrong length' ? new Uint8Array(1)
      : reservedBit.map((bit, index) => index === 0 ? (variant === 'invalid value' ? 2 : 0) : bit);
    vi.spyOn(QRCode, 'create').mockReturnValue({ ...upstream, modules: { ...upstream.modules, reservedBit: mask! } });
    expect(() => encodeText('HELLO WORLD', { ecc: 'M', version: 'auto', mask: 'auto' })).toThrow('classification');
  });
});
