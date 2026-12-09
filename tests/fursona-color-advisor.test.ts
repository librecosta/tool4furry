import { describe, expect, it } from 'vitest';
import { isSlot, styles, templateIds, templates } from '../src/tools/fursona-color-advisor/templates';
import {
  applyPreset, createPalette, initialPalette, paletteFromHash, paletteHistory, regenerate, selectTemplate, setSlotColor,
  shareUrl, slots, swapFurColors, type History,
} from '../src/tools/fursona-color-advisor/palette';

describe('fursona palette', () => {
  it('uses all six semantic roles with distinct art and the template’s Classic palette', () => {
    expect(templateIds).toEqual(['wolf', 'dragon', 'jaguar', 'tiger', 'snow-leopard', 'hyena', 'shark', 'lion']);
    expect(initialPalette.template).toBe('wolf');
    expect(Object.values(initialPalette.colors)).toEqual(['#C88748', '#F2E1C9', '#654C43', '#E5AF57', '#5596BF', '#443B40']);
    expect(new Set(templateIds.map(id => templates[id].art.paths[0].d)).size).toBe(templateIds.length);
    for (const id of templateIds) {
      const { art, palettes, uses } = templates[id];
      expect([...new Set(art.paths.map(shape => shape.fill).filter(isSlot))].sort()).toEqual([...slots].sort());
      expect(new Set(uses).size).toBe(slots.length);
      expect(Object.values(createPalette(id).colors)).toEqual(palettes.classic);
    }
  });

  it('selects each species’ own palette for every style', () => {
    expect(styles).toEqual(['classic', 'glacier', 'twilight', 'forest', 'pastel', 'dark', 'neon', 'crimson', 'royal', 'tidal']);
    for (const style of styles) {
      const results = templateIds.map(id => {
        const result = applyPreset(createPalette(id), style);
        const colors = slots.map(slot => result.colors[slot]);
        expect(result.style).toBe(style);
        expect(colors).toEqual(templates[id].palettes[style]);
        expect(colors.every(hex => /^#[A-F0-9]{6}$/.test(hex))).toBe(true);
        return colors.join();
      });
      expect(new Set(results).size).toBe(templateIds.length);
    }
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

  it('regenerates the same base color against species-specific references', () => {
    const colorsFor = (id: 'dragon' | 'shark', style: 'royal' | 'tidal') => {
      const initial = { ...createPalette(id), locked: { ...initialPalette.locked, markings: true } };
      const palette = setSlotColor(applyPreset(initial, style), 'base', '#607696');
      const regenerated = regenerate(palette, () => 0.5);
      expect(regenerated.colors.base).toBe('#607696');
      expect(regenerated.colors.markings).toBe(initial.colors.markings);
      return regenerated.colors.accent;
    };
    expect(colorsFor('dragon', 'royal')).not.toBe(colorsFor('shark', 'royal'));
    expect(colorsFor('dragon', 'royal')).not.toBe(colorsFor('dragon', 'tidal'));
  });

  it('restores the multiline description and locked slots from a region-preserving fragment', () => {
    for (const id of templateIds) {
      const palette = {
        ...setSlotColor(applyPreset(createPalette(id), 'tidal'), 'accent', '#112233'),
        name: '霜夜 Ember 🐾', description: '狼 & 狐\n\nFrom the northern forest.',
        locked: { ...initialPalette.locked, eyes: true },
        labels: { ...initialPalette.labels, accent: 'Detail color' },
      };
      const url = new URL(shareUrl('https://example.test/zh/tools/fursona-color-advisor/?view=dev#old', palette));
      expect(url.origin + url.pathname + url.search).toBe('https://example.test/zh/tools/fursona-color-advisor/?view=dev');
      expect(paletteFromHash(url.hash)).toEqual(palette);
    }
    const json = JSON.stringify(initialPalette);
    expect(paletteFromHash('#ordinary-anchor')).toBeUndefined();
    const fragment = (value: string) => '#' + new URLSearchParams({ palette: value }).toString();
    expect(() => paletteFromHash(fragment(json.replace('"version":1', '"version":2')))).toThrow();
    expect(() => paletteFromHash(fragment(json.replace('"wolf"', '"unknown"')))).toThrow();
    expect(() => paletteFromHash(fragment(json.replace('#5596BF', 'red')))).toThrow();
    expect(() => paletteFromHash(fragment(json.replace('"eyes":false', '"eyes":0')))).toThrow();
    expect(paletteFromHash(fragment(json.replace('"wolf"', '"canine"').replace('"classic"', '"warm"')))).toEqual(initialPalette);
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
    expect(paletteHistory(undone, { type: 'edit', edit: palette => applyPreset(palette, 'classic') })).toBe(undone);
    expect(paletteHistory(undone, { type: 'redo' })).toEqual(edit);
  });

  it('switches templates in one history entry and keeps character text', () => {
    const custom = {
      ...applyPreset(initialPalette, 'glacier'),
      locked: { ...initialPalette.locked, eyes: true },
      labels: { ...initialPalette.labels, base: 'Pelt' },
      name: 'Ember',
      description: 'From the north.\nLikes snow.',
    };
    const history: History = { past: [], present: custom, future: [] };
    const switched = paletteHistory(history, { type: 'edit', edit: palette => selectTemplate(palette, 'shark') });
    expect(switched.past).toEqual([custom]);
    expect(switched.present).toEqual({ ...createPalette('shark'), name: custom.name, description: custom.description });
    const reverted = paletteHistory(switched, { type: 'undo' });
    expect(reverted.present).toEqual(custom);
    expect(paletteHistory(reverted, { type: 'redo' })).toEqual(switched);
    expect(selectTemplate(custom, 'wolf')).toBe(custom);
  });
});
