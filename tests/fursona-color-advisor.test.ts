import { describe, expect, it } from 'vitest';
import { contrast, relativeLuminance, rgb } from '../src/tools/image/color';
import { cardInk } from '../src/tools/fursona-color-advisor/card';
import { cachedTemplateArt, isSlot, loadTemplateArt, presetStyles, styles, templateIds, templates } from '../src/tools/fursona-color-advisor/templates';
import {
  applyPreset, canRegenerate, cardBackgrounds, createPalette, initialPalette, paletteFromHash, paletteHistory, regenerate,
  selectTemplate, setCardBackground, setSlotColor, shareUrl, slots, type History, type Palette,
} from '../src/tools/fursona-color-advisor/palette';

describe('fursona palette', () => {
  it('loads and reuses distinct artwork with all six semantic roles and each Classic palette', async () => {
    expect(templateIds).toEqual(['wolf', 'dragon', 'jaguar', 'tiger', 'snow-leopard', 'hyena', 'shark', 'lion']);
    expect(initialPalette.template).toBe('wolf');
    expect(Object.values(initialPalette.colors)).toEqual(['#C88748', '#F2E1C9', '#654C43', '#E5AF57', '#5596BF', '#443B40']);
    const first = loadTemplateArt('wolf');
    expect(loadTemplateArt('wolf')).toBe(first);
    const outlines = new Set<string>();
    for (const id of templateIds) {
      const { palettes, uses } = templates[id];
      const art = await loadTemplateArt(id);
      expect(cachedTemplateArt(id)).toBe(art);
      expect(await loadTemplateArt(id)).toBe(art);
      outlines.add(art.paths[0].d);
      expect([...new Set(art.paths.map(shape => shape.fill).filter(isSlot))].sort()).toEqual([...slots].sort());
      expect(new Set(uses).size).toBe(slots.length);
      expect(Object.values(createPalette(id).colors)).toEqual(palettes.classic);
    }
    expect(outlines.size).toBe(templateIds.length);
  });

  it('selects each species’ own palette for every style', () => {
    expect(styles).toEqual(['classic', 'glacier', 'twilight', 'forest', 'pastel', 'dark', 'neon', 'crimson', 'royal', 'tidal', 'random']);
    for (const id of templateIds) expect(Object.keys(templates[id].palettes)).toEqual(presetStyles);
    for (const style of presetStyles) {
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
    expect(() => paletteFromHash(fragment(json.replace('"wolf"', '"canine"')))).toThrow();
    expect(() => paletteFromHash(fragment(json.replace('"classic"', '"warm"')))).toThrow();
  });

  it('rejects color writes against the latest locked palette without adding history', () => {
    for (const slot of ['base', 'secondary'] as const) {
      const locked = { ...initialPalette, locked: { ...initialPalette.locked, [slot]: true } };
      const state: History = { past: [], present: locked, future: [] };
      expect(paletteHistory(state, { type: 'edit', edit: palette => setSlotColor(palette, slot, '#ABC') })).toBe(state);
    }
    expect(setSlotColor(initialPalette, 'eyes', '#abc').colors.eyes).toBe('#AABBCC');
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
      cardBackground: cardBackgrounds.charcoal,
    };
    const history: History = { past: [], present: custom, future: [] };
    const switched = paletteHistory(history, { type: 'edit', edit: palette => selectTemplate(palette, 'shark') });
    expect(switched.past).toEqual([custom]);
    expect(switched.present).toEqual({
      ...createPalette('shark'), name: custom.name, description: custom.description, cardBackground: custom.cardBackground,
    });
    const reverted = paletteHistory(switched, { type: 'undo' });
    expect(reverted.present).toEqual(custom);
    expect(paletteHistory(reverted, { type: 'redo' })).toEqual(switched);
    expect(selectTemplate(custom, 'wolf')).toBe(custom);
  });

  it('explores all five random harmonies and changes the lightness hierarchy', () => {
    const palette: Palette = { ...createPalette('dragon'), style: 'random' };
    const results = [0.1, 0.3, 0.5, 0.7, 0.9].map((harmony, index) => {
      const rolls = [harmony, [0.1, 0.33, 0.43, 0.6, 0.9][index], 0.7];
      const result = regenerate(palette, () => rolls.shift() ?? 0.5);
      expect(result.template).toBe('dragon');
      expect(result.colors.base).not.toBe(palette.colors.base);
      expect(Object.values(result.colors).every(hex => /^#[A-F0-9]{6}$/.test(hex))).toBe(true);
      return result.colors;
    });
    expect(new Set(results.map(colors => colors.accent)).size).toBe(5);
    const lightness = (hex: string) => relativeLuminance(rgb(hex));
    expect(lightness(results[0].base)).toBeGreaterThan(lightness(results[0].markings));
    expect(lightness(results[2].base)).toBeLessThan(lightness(results[2].markings));
    expect(lightness(results[4].base)).toBeGreaterThan(lightness(results[4].secondary));
  });

  it('uses locked colors as random references and only enables applicable regeneration', () => {
    const locked = { ...initialPalette.locked, base: true, eyes: true };
    const palette: Palette = { ...initialPalette, style: 'random', locked };
    const red = { ...palette, colors: { ...palette.colors, base: '#FF0000' } };
    const blue = { ...palette, colors: { ...palette.colors, base: '#0000FF' } };
    const first = regenerate(red, () => 0.1);
    const second = regenerate(blue, () => 0.1);
    expect(first.colors.base).toBe('#FF0000');
    expect(second.colors.base).toBe('#0000FF');
    expect(first.colors.eyes).toBe(second.colors.eyes);
    expect(first.colors.accent).not.toBe(second.colors.accent);
    const redEyes = { ...red, colors: { ...red.colors, eyes: '#FF0000' }, locked: { ...locked, base: false } };
    const blueEyes = { ...redEyes, colors: { ...redEyes.colors, eyes: '#0000FF' } };
    expect(regenerate(redEyes, () => 0.1).colors.base).not.toBe(regenerate(blueEyes, () => 0.1).colors.base);

    const allLocked = { ...palette, locked: { base: true, secondary: true, markings: true, accent: true, eyes: true, 'nose-pads': true } };
    expect(canRegenerate(allLocked)).toBe(false);
    expect(regenerate(allLocked)).toBe(allLocked);
    const onlyBaseFree = { ...allLocked, locked: { ...allLocked.locked, base: false } };
    expect(canRegenerate(onlyBaseFree)).toBe(true);
    expect(canRegenerate({ ...onlyBaseFree, style: 'classic' })).toBe(false);
  });

  it('restores actual Random colors and the card background without rerolling', () => {
    const start: History = { past: [], present: initialPalette, future: [] };
    const colors = regenerate({ ...initialPalette, style: 'random' }, () => 0.25);
    const random = paletteHistory(start, { type: 'edit', edit: () => colors });
    const custom = paletteHistory(random, { type: 'edit', edit: palette => setCardBackground(palette, '#123') });
    expect(custom.present.cardBackground).toBe('#112233');
    expect(custom.past).toEqual([initialPalette, colors]);
    expect(applyPreset(custom.present, 'royal').cardBackground).toBe('#112233');
    const undone = paletteHistory(custom, { type: 'undo' });
    expect(undone.present).toEqual(colors);
    expect(paletteHistory(undone, { type: 'redo' })).toEqual(custom);
    const url = new URL(shareUrl('https://example.test/tools/fursona-color-advisor/', custom.present));
    expect(paletteFromHash(url.hash)).toEqual(custom.present);
    expect(setCardBackground(custom.present, 'transparent')).toBe(custom.present);
    const { cardBackground: _, ...older } = initialPalette;
    const hash = new URLSearchParams({ palette: JSON.stringify(older) }).toString();
    expect(paletteFromHash('#' + hash)).toEqual(initialPalette);
  });

  it('selects readable card text and branding for both presets and middle-tone colors', () => {
    for (const background of [...Object.values(cardBackgrounds), '#777777', '#563D9F', '#BA531E']) {
      const { text, muted } = cardInk(background);
      expect(contrast(rgb(background), rgb(text))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rgb(background), rgb(muted))).toBeGreaterThanOrEqual(4.5);
    }
  });
});
