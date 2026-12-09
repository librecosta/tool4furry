import { describe, expect, it } from 'vitest';
import { canine, isSlot } from '../src/tools/fursona-color-advisor/canine';
import {
  applyPreset, initialPalette, paletteFromHash, paletteHistory, presets, regenerate, setSlotColor,
  shareUrl, slots, swapFurColors, type History,
} from '../src/tools/fursona-color-advisor/palette';

describe('fursona palette', () => {
  it('uses all six semantic roles in the one template and default palette', () => {
    expect([...new Set(canine.map(shape => shape.fill).filter(isSlot))].sort()).toEqual([...slots].sort());
    expect(slots.map(slot => initialPalette.colors[slot])).toEqual(presets.warm);
  });

  it('applies preset values to unlocked slots and regenerates around the current base', () => {
    const locked = { ...initialPalette.locked, markings: true };
    const pastel = applyPreset({ ...initialPalette, locked }, 'pastel');
    expect(slots.map(slot => pastel.colors[slot])).toEqual([
      '#C1A0BE', '#F2E5E0', '#654C43', '#DFA9A2', '#8AB6C1', '#806A78',
    ]);
    for (const base of ['#000000', '#FFFFFF', '#00FF00', '#FF0000', '#0000FF']) {
      const palette = { ...pastel, colors: { ...pastel.colors, base } };
      const result = regenerate(palette, () => 0.4);
      expect(result.colors.base).toBe(base);
      expect(result.colors.markings).toBe('#654C43');
      expect(result.colors.secondary).not.toBe(palette.colors.secondary);
      expect(Object.values(result.colors).every(hex => /^#[A-F0-9]{6}$/.test(hex))).toBe(true);
      expect(regenerate(palette, () => 0.7).colors).not.toEqual(result.colors);
    }
  });

  it('restores the multiline description and locked slots from a region-preserving fragment', () => {
    const palette = {
      ...initialPalette, name: '霜夜 Ember 🐾', description: '狼 & 狐\n\nFrom the northern forest.',
      locked: { ...initialPalette.locked, eyes: true },
      labels: { ...initialPalette.labels, 'nose-pads': '鼻与爪 / Pads' },
    };
    const json = JSON.stringify(palette);
    const url = new URL(shareUrl('https://example.test/zh/tools/fursona-color-advisor/?view=dev#old', palette));
    expect(url.origin + url.pathname + url.search).toBe('https://example.test/zh/tools/fursona-color-advisor/?view=dev');
    expect(paletteFromHash(url.hash)).toEqual(palette);
    expect(paletteFromHash('#ordinary-anchor')).toBeUndefined();
    const fragment = (value: string) => '#' + new URLSearchParams({ palette: value }).toString();
    expect(() => paletteFromHash(fragment(json.replace('"version":1', '"version":2')))).toThrow();
    expect(() => paletteFromHash(fragment(json.replace('#5596BF', 'red')))).toThrow();
    expect(() => paletteFromHash(fragment(json.replace('"eyes":true', '"eyes":0')))).toThrow();
  });

  it('rejects color writes and swaps against the latest locked palette without adding history', () => {
    for (const slot of ['base', 'secondary'] as const) {
      const locked = { ...initialPalette, locked: { ...initialPalette.locked, [slot]: true } };
      const state: History = { past: [], present: locked, future: [] };
      expect(paletteHistory(state, { type: 'edit', edit: palette => setSlotColor(palette, slot, '#ABC') })).toBe(state);
      expect(paletteHistory(state, { type: 'edit', edit: swapFurColors })).toBe(state);
    }
    const swapped = swapFurColors(initialPalette);
    expect(swapped.colors.base).toBe(initialPalette.colors.secondary);
    expect(setSlotColor(swapped, 'eyes', '#abc').colors.eyes).toBe('#AABBCC');
  });

  it('undoes and redoes edits and keeps the redo stack on no-op commits', () => {
    const first: History = { past: [], present: initialPalette, future: [] };
    const edit = paletteHistory(first, { type: 'edit', edit: palette => applyPreset(palette, 'forest') });
    const undone = paletteHistory(edit, { type: 'undo' });
    expect(undone.present).toBe(first.present);
    expect(paletteHistory(undone, { type: 'edit', edit: palette => applyPreset(palette, 'warm') })).toBe(undone);
    expect(paletteHistory(undone, { type: 'redo' })).toEqual(edit);
  });
});
