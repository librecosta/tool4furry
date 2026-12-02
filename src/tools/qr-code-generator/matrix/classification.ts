export enum ModuleKind {
  Data, Finder, FinderSeparator, Timing, Alignment, FormatInfo, VersionInfo, FixedDark,
}

export const qrQuietZone = 4;
export const qrMaxVersion = 40;
export const sizeForVersion = (version: number) => 17 + 4 * version;

export function finderOrigins(size: number): readonly (readonly [row: number, col: number])[] {
  return [[0, 0], [0, size - 7], [size - 7, 0]];
}

export class QrMatrixError extends Error {
  constructor(readonly code: 'content' | 'inputLimit' | 'capacity' | 'encoding' | 'classification') {
    super(code);
    this.name = 'QrMatrixError';
  }
}

function alignmentCenters(version: number, size: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = version === 32 ? 26 : 2 * Math.ceil((size - 13) / (2 * (count - 1)));
  return [6, ...Array.from({ length: count - 1 }, (_, i) => size - 7 - (count - 2 - i) * step)];
}

export function classifyModules(version: number): Uint8Array {
  if (!Number.isInteger(version) || version < 1 || version > qrMaxVersion) throw new QrMatrixError('classification');
  const size = sizeForVersion(version);
  const kinds = new Uint8Array(size * size);
  const set = (row: number, col: number, kind: ModuleKind, previous = ModuleKind.Data) => {
    if (row < 0 || col < 0 || row >= size || col >= size) throw new QrMatrixError('classification');
    const index = row * size + col;
    if (kinds[index] !== ModuleKind.Data && kinds[index] !== previous) throw new QrMatrixError('classification');
    kinds[index] = kind;
  };

  for (let i = 8; i < size - 8; i++) {
    set(6, i, ModuleKind.Timing);
    set(i, 6, ModuleKind.Timing);
  }
  for (const [top, left] of finderOrigins(size)) {
    for (let row = -1; row <= 7; row++) {
      for (let col = -1; col <= 7; col++) {
        if (top + row < 0 || top + row >= size || left + col < 0 || left + col >= size) continue;
        const separator = row < 0 || row === 7 || col < 0 || col === 7;
        set(top + row, left + col, separator ? ModuleKind.FinderSeparator : ModuleKind.Finder);
      }
    }
  }

  const last = size - 7;
  const centers = alignmentCenters(version, size);
  for (const row of centers) {
    for (const col of centers) {
      if ((row === 6 && (col === 6 || col === last)) || (row === last && col === 6)) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) set(row + dy, col + dx, ModuleKind.Alignment, ModuleKind.Timing);
      }
    }
  }

  for (const i of [0, 1, 2, 3, 4, 5, 7]) {
    set(i, 8, ModuleKind.FormatInfo);
    set(8, i, ModuleKind.FormatInfo);
  }
  set(8, 8, ModuleKind.FormatInfo);
  for (let col = size - 8; col < size; col++) set(8, col, ModuleKind.FormatInfo);
  for (let row = size - 7; row < size; row++) set(row, 8, ModuleKind.FormatInfo);
  set(size - 8, 8, ModuleKind.FixedDark);

  if (version >= 7) {
    for (let i = 0; i < 6; i++) {
      for (let j = size - 11; j <= size - 9; j++) {
        set(i, j, ModuleKind.VersionInfo);
        set(j, i, ModuleKind.VersionInfo);
      }
    }
  }
  return kinds;
}
