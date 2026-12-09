export type RGB = readonly [number, number, number];

export function normalizeHex(value: string) {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(value.trim());
  if (!match) return undefined;
  const hex = match[1];
  return '#' + (hex.length === 3 ? [...hex].map(c => c + c).join('') : hex).toUpperCase();
}

export const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16),
];

export const hexColor = (values: RGB) =>
  '#' + values.map(n => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase();

export const linearSrgb = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

export function relativeLuminance([r, g, b]: RGB) {
  return 0.2126 * linearSrgb(r / 255) + 0.7152 * linearSrgb(g / 255) + 0.0722 * linearSrgb(b / 255);
}

export function contrast(a: RGB, b: RGB) {
  const x = relativeLuminance(a), y = relativeLuminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
