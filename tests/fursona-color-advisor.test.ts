import { describe, expect, it } from 'vitest';
import { canine, isSlot } from '../src/tools/fursona-color-advisor/canine';
import {
  applyPreset, initialPalette, paletteFromHash, paletteHistory, parsePalette, presets, regenerate,
  shareUrl, slots, type History,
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

  it('restores the same localized metadata from JSON and a region-preserving fragment', () => {
    const palette = {
      ...initialPalette, name: '霜夜 Ember 🐾', species: '狼 & 狐',
      locked: { ...initialPalette.locked, eyes: true },
      labels: { ...initialPalette.labels, 'nose-pads': '鼻与爪 / Pads' },
    };
    const json = JSON.stringify(palette);
    expect(parsePalette(json)).toEqual(palette);
    const url = new URL(shareUrl('https://example.test/zh/tools/fursona-color-advisor/?view=dev#old', palette));
    expect(url.origin + url.pathname + url.search).toBe('https://example.test/zh/tools/fursona-color-advisor/?view=dev');
    expect(paletteFromHash(url.hash)).toEqual(palette);
    expect(paletteFromHash('#ordinary-anchor')).toBeUndefined();
    expect(() => parsePalette(json.replace('"version":1', '"version":2'))).toThrow();
    expect(() => parsePalette(json.replace('#5596BF', 'red'))).toThrow();
    expect(() => parsePalette(json.replace('"eyes":true', '"eyes":0'))).toThrow();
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
