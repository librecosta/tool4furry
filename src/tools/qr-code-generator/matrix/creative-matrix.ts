import QRCode from 'qrcode';
import { classifyModules, ModuleKind, QrMatrixError, qrMaxVersion, qrQuietZone, sizeForVersion } from './classification';

export const qrInputLimit = 2_000;
export const eccLevels = ['L', 'M', 'Q', 'H'] as const;
export type Ecc = typeof eccLevels[number];
export type Mask = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type EncodingOptions = Readonly<{ ecc: Ecc; version: 'auto' | number; mask: 'auto' | Mask }>;

export type CreativeMatrix = Readonly<{
  version: number;
  size: number;
  cells: Uint8Array;
  kinds: Uint8Array;
  ecc: Ecc;
  mask: Mask;
  quietZone: number;
}>;

export type Payload = Readonly<{ text: string; bytes: Uint8Array }>;

export function readPayload(text: string): Payload {
  if (typeof text !== 'string' || text.length > qrInputLimit) throw new QrMatrixError('inputLimit');
  if (!/\S/u.test(text) || /[\uD800-\uDFFF]/u.test(text)) throw new QrMatrixError('content');
  return { text, bytes: new TextEncoder().encode(text) };
}

export function isVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= qrMaxVersion;
}

export function isMask(value: unknown): value is Mask {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 7;
}

export function encodeText(text: string, options: EncodingOptions, quietZone = qrQuietZone) {
  const payload = readPayload(text);
  if (!eccLevels.includes(options.ecc) ||
      (options.version !== 'auto' && !isVersion(options.version)) ||
      (options.mask !== 'auto' && !isMask(options.mask)) ||
      !Number.isInteger(quietZone) || quietZone < qrQuietZone || quietZone > 16) {
    throw new QrMatrixError('encoding');
  }
  let encoded: ReturnType<typeof QRCode.create>;
  try {
    encoded = QRCode.create(payload.text, {
      errorCorrectionLevel: options.ecc,
      version: options.version === 'auto' ? undefined : options.version,
      maskPattern: options.mask === 'auto' ? undefined : options.mask,
    });
  } catch (error) {
    if (error instanceof Error && /amount of data is too big|chosen QR Code version cannot contain/i.test(error.message)) {
      throw new QrMatrixError('capacity');
    }
    throw error;
  }
  const { version, maskPattern, modules: { data, size, reservedBit } } = encoded;
  if (!isVersion(version) || !isMask(maskPattern) || size !== sizeForVersion(version) ||
      data.length !== size * size || data.some(bit => bit !== 0 && bit !== 1) ||
      !(reservedBit instanceof Uint8Array) || reservedBit.length !== size * size) {
    throw new QrMatrixError('classification');
  }
  const kinds = classifyModules(version);
  // qrcode@1.5.4 excludes these same cells from data masking.
  if (reservedBit.some((bit, i) => bit !== Number(kinds[i] !== ModuleKind.Data))) {
    throw new QrMatrixError('classification');
  }
  const matrix: CreativeMatrix = { version, size, cells: data, kinds, ecc: options.ecc, mask: maskPattern, quietZone };
  return { matrix, payload };
}
