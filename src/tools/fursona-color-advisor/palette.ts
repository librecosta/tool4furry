import { hexColor, normalizeHex, rgb, type RGB } from '../image/color';
import { defaultTemplate, isTemplateId, templates, type TemplateId } from './templates';

export const slots = ['base', 'secondary', 'markings', 'accent', 'eyes', 'nose-pads'] as const;
export type Slot = (typeof slots)[number];
export type Colors = Record<Slot, string>;
export const presets = {
  glacier: ['#748BA1', '#E7E4DC', '#344658', '#B6CCD7', '#DBA650', '#454852'],
  twilight: ['#776C9C', '#E5D7E6', '#42384F', '#C68DAB', '#EAC579', '#403643'],
  forest: ['#737D59', '#E0D8BC', '#3C493A', '#C29D59', '#C5A963', '#454139'],
  pastel: ['#C1A0BE', '#F2E5E0', '#796A91', '#DFA9A2', '#8AB6C1', '#806A78'],
  dark: ['#383B48', '#AAA4B2', '#24242E', '#D09A51', '#F0C47D', '#5E535C'],
  neon: ['#323044', '#D7D9EA', '#52446B', '#F46BB5', '#70E8EA', '#292735'],
} as const;
export type Style = 'classic' | keyof typeof presets;
export const styles: readonly Style[] = ['classic', 'glacier', 'twilight', 'forest', 'pastel', 'dark', 'neon'];
export const textLimits = { name: 80, description: 400, label: 40 };

export type Palette = {
  version: 1;
  template: TemplateId;
  style: Style;
  colors: Colors;
  locked: Record<Slot, boolean>;
  labels: Record<Slot, string>;
  name: string;
  description: string;
};

function bySlot<T>(get: (slot: Slot, index: number) => T): Record<Slot, T> {
  return Object.fromEntries(slots.map((slot, index) => [slot, get(slot, index)])) as Record<Slot, T>;
}

export function createPalette(template = defaultTemplate): Palette {
  return {
    version: 1,
    template,
    style: 'classic',
    colors: bySlot((_, index) => templates[template].classic[index]),
    locked: bySlot(() => false),
    labels: bySlot(() => ''),
    name: '',
    description: '',
  };
}

export const initialPalette = createPalette();

export function selectTemplate(palette: Palette, id: TemplateId): Palette {
  if (palette.template === id) return palette;
  return { ...createPalette(id), name: palette.name, description: palette.description };
}

function referenceColors(template: TemplateId, style: Style) {
  return style === 'classic' ? templates[template].classic : presets[style];
}

export function setSlotColor(palette: Palette, slot: Slot, value: string): Palette {
  const color = normalizeHex(value);
  if (!color || palette.locked[slot] || palette.colors[slot] === color) return palette;
  return { ...palette, colors: { ...palette.colors, [slot]: color } };
}

export function swapFurColors(palette: Palette): Palette {
  if (palette.locked.base || palette.locked.secondary) return palette;
  const { base, secondary } = palette.colors;
  return { ...palette, colors: { ...palette.colors, base: secondary, secondary: base } };
}

export function applyPreset(palette: Palette, style: Style): Palette {
  const reference = referenceColors(palette.template, style);
  const colors = bySlot((slot, index) => palette.locked[slot] ? palette.colors[slot] : reference[index]);
  return { ...palette, style, colors };
}

type Lch = readonly [lightness: number, chroma: number, hue: number];
const linear = (v: number) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const gamma = (v: number) => v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function toLch(hex: string): Lch {
  const [r, g, b] = rgb(hex).map(v => linear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, Math.hypot(a, bb), Math.atan2(bb, a)];
}

function fromLch(lightness: number, chroma: number, hue: number) {
  const rgbAt = (c: number): RGB => {
    const a = c * Math.cos(hue), b = c * Math.sin(hue);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    ];
  };
  const inGamut = (values: RGB) => values.every(channel => channel >= 0 && channel <= 1);
  let channels = rgbAt(chroma);
  if (!inGamut(channels)) {
    let low = 0, high = chroma;
    // Reduce chroma at constant lightness and hue until the color fits sRGB.
    for (let i = 0; i < 12; i++) {
      const middle = (low + high) / 2;
      if (inGamut(rgbAt(middle))) low = middle;
      else high = middle;
    }
    channels = rgbAt(low);
  }
  return hexColor([gamma(channels[0]) * 255, gamma(channels[1]) * 255, gamma(channels[2]) * 255]);
}

export function regenerate(palette: Palette, random = Math.random): Palette {
  const reference = referenceColors(palette.template, palette.style).map(toLch);
  const [baseL, baseC, baseH] = toLch(palette.colors.base);
  const [refL, refC, refH] = reference[0];
  const warmer = (random() - 0.5) * 0.55;
  const contrast = 0.86 + random() * 0.28;
  const colors = bySlot((slot, index) => {
    if (slot === 'base' || palette.locked[slot]) return palette.colors[slot];
    const [l, c, h] = reference[index];
    const lightness = clamp(refL + (l - refL) * contrast + (baseL - refL) * 0.55 + (random() - 0.5) * 0.055, 0.14, 0.96);
    const chroma = clamp(c * (0.86 + random() * 0.28) + (baseC - refC) * 0.24, 0.012, 0.34);
    return fromLch(lightness, chroma, (baseC < 0.02 ? refH : baseH) + h - refH + warmer);
  });
  return { ...palette, colors };
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parsePalette(json: string): Palette {
  const data: unknown = JSON.parse(json);
  if (!record(data)) throw new Error('palette');
  const { colors, labels, locked, name, description } = data;
  const template = data.template === 'canine' ? defaultTemplate : data.template;
  const style = data.style === 'warm' ? 'classic' : data.style;
  if (data.version !== 1 || !isTemplateId(template) || typeof style !== 'string' ||
    !styles.includes(style as Style) || !record(colors) || !record(locked) || !record(labels) ||
    typeof name !== 'string' || name.length > textLimits.name ||
    typeof description !== 'string' || description.length > textLimits.description) throw new Error('palette');

  const palette: Palette = { ...createPalette(template), style: style as Style, name, description };
  for (const slot of slots) {
    const color = colors[slot], lock = locked[slot], label = labels[slot];
    const hex = typeof color === 'string' && normalizeHex(color);
    if (!hex || typeof lock !== 'boolean' || typeof label !== 'string' || label.length > textLimits.label) {
      throw new Error('palette slot');
    }
    palette.colors[slot] = hex;
    palette.locked[slot] = lock;
    palette.labels[slot] = label;
  }
  return palette;
}

export function shareUrl(location: string, palette: Palette) {
  const url = new URL(location);
  url.hash = new URLSearchParams({ palette: JSON.stringify(palette) }).toString();
  return url.href;
}

export function paletteFromHash(hash: string) {
  const data = new URLSearchParams(hash.slice(1)).get('palette');
  return data === null ? undefined : parsePalette(data);
}

export type History = { past: Palette[]; present: Palette; future: Palette[] };
export type Edit = (palette: Palette) => Palette;
export type Action = { type: 'edit'; edit: Edit } | { type: 'undo' } | { type: 'redo' };

export function paletteHistory(state: History, action: Action): History {
  const { past, present, future } = state;
  switch (action.type) {
    case 'edit': {
      const next = action.edit(present);
      if (JSON.stringify(present) === JSON.stringify(next)) return state;
      return { past: [...past.slice(-49), present], present: next, future: [] };
    }
    case 'undo':
      return past.length ? { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] } : state;
    case 'redo':
      return future.length ? { past: [...past, present], present: future[0], future: future.slice(1) } : state;
  }
}
