import { QrRecipeError, readFields } from '../recipe/fields';

export type HexColor = `#${string}`;
export type SolidPaint = Readonly<{ kind: 'solid'; color: HexColor }>;
export type Paint = SolidPaint | Readonly<{
  kind: 'linear' | 'radial';
  /** Symbol coordinates span the encoded matrix. Primitive coordinates span one shape. */
  space: 'symbol' | 'primitive';
  from: HexColor;
  to: HexColor;
}>;

export function readColor(value: unknown): HexColor {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new QrRecipeError('parameters');
  return value as HexColor;
}

export function lightness(color: HexColor) {
  return 0.2126 * parseInt(color.slice(1, 3), 16) +
    0.7152 * parseInt(color.slice(3, 5), 16) + 0.0722 * parseInt(color.slice(5, 7), 16);
}

export function readSolidPaint(value: unknown): SolidPaint {
  const { kind, color } = readFields(value, ['kind', 'color']);
  if (kind !== 'solid') throw new QrRecipeError('parameters');
  return { kind, color: readColor(color) };
}
