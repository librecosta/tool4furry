import { QrRecipeError, readFields, readNumber, readTag } from '../recipe/fields';

export type HexColor = `#${string}`;
export type SolidPaint = Readonly<{ kind: 'solid'; color: HexColor }>;
type Gradient = Readonly<{ space: 'symbol' | 'primitive'; from: HexColor; to: HexColor }>;
export type Paint = SolidPaint |
  (Gradient & Readonly<{ kind: 'linear'; angle: number }>) |
  (Gradient & Readonly<{ kind: 'radial'; x: number; y: number; radius: number }>);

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

export function readPaint(value: unknown): Paint {
  const kind = readTag(value, 'kind');
  if (kind === 'solid') return readSolidPaint(value);
  if (kind !== 'linear' && kind !== 'radial') throw new QrRecipeError('parameters');
  const keys = ['kind', 'space', 'from', 'to'] as const;
  const { space, from, to } = readFields(value, kind === 'linear' ? [...keys, 'angle'] : [...keys, 'x', 'y', 'radius']);
  if (space !== 'symbol' && space !== 'primitive') throw new QrRecipeError('parameters');
  const colors = { space, from: readColor(from), to: readColor(to) } as const;
  if (kind === 'linear') return { ...colors, kind, angle: readNumber(readTag(value, 'angle'), 0, 360) };
  return {
    ...colors, kind, x: readNumber(readTag(value, 'x'), 0, 1), y: readNumber(readTag(value, 'y'), 0, 1),
    radius: readNumber(readTag(value, 'radius'), 0.01, 1.5),
  };
}

export function paintColors(paint: Paint) {
  return paint.kind === 'solid' ? [paint.color] : [paint.from, paint.to];
}

export const defaultGradient = { kind: 'linear', space: 'primitive', from: '#0B2D97', to: '#9A3412', angle: 45 } as const;

export const bodyPaintId = 'body-paint';
export const bodyClipId = 'body-clip';

export function serializePaint(paint: Paint, origin: number, edge: number) {
  if (paint.kind === 'solid') return { fill: paint.color, definition: '' };
  const symbol = paint.space === 'symbol';
  const units = symbol ? 'userSpaceOnUse' : 'objectBoundingBox';
  const coord = (value: number) => +(symbol ? origin + edge * value : value).toFixed(6);
  const stops = `<stop offset="0" stop-color="${paint.from}"/><stop offset="1" stop-color="${paint.to}"/>`;
  if (paint.kind === 'linear') {
    const a = paint.angle * Math.PI / 180;
    const x = Math.cos(a);
    const y = Math.sin(a);
    const half = 0.5 / Math.max(Math.abs(x), Math.abs(y));
    return {
      fill: `url(#${bodyPaintId})`,
      definition: `<linearGradient id="${bodyPaintId}" gradientUnits="${units}" x1="${coord(0.5 - x * half)}" y1="${coord(0.5 - y * half)}" x2="${coord(0.5 + x * half)}" y2="${coord(0.5 + y * half)}">${stops}</linearGradient>`,
    };
  }
  const radius = +(paint.radius * (symbol ? edge : 1)).toFixed(6);
  return {
    fill: `url(#${bodyPaintId})`,
    definition: `<radialGradient id="${bodyPaintId}" gradientUnits="${units}" cx="${coord(paint.x)}" cy="${coord(paint.y)}" r="${radius}">${stops}</radialGradient>`,
  };
}
