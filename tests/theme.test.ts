import { describe, expect, it } from 'vitest';
import { compile } from 'sass-embedded';
import { darkDeclarations, darkValues, lightDeclarations, lightValues } from './fixtures/native-theme';
import { defaultTheme, resolveTheme, resolvePageTheme, type ThemeSelection } from '../src/styles/theme';

describe('static theme selection contract', () => {
  it('defaults to Dark Lavender and resolves either appearance from the same palette', () => {
    expect(defaultTheme).toEqual({ colorTheme: 'lavender', appearance: 'dark' });
    expect(resolveTheme()).toEqual(defaultTheme);
    expect(resolveTheme({ ...defaultTheme })).toEqual(defaultTheme);
    expect(resolveTheme({ ...defaultTheme, appearance: 'light' })).toEqual({ colorTheme: 'lavender', appearance: 'light' });
  });

  it('loads all palette steps once and resolves genuine semantic variables for both appearances', () => {
    for (const [palette, steps] of [
      ['Neutral', [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]],
      ['Accent', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]],
    ] as const) {
      for (const step of steps) {
        const key = 'palette' + palette + step;
        expect(darkDeclarations[key], key).toMatch(/^#[0-9a-f]{6}$/i);
        expect(lightDeclarations).not.toHaveProperty(key);
        expect(lightValues[key]).toBe(darkValues[key]);
      }
    }
    expect(lightValues.colorScheme).toBe('light');
    expect(darkValues.colorScheme).toBe('dark');
    for (const key of ['overlay', 'shadowSoft', 'shadowFloating', 'danger', 'positive', 'warning', 'info'])
      expect(lightValues[key]).not.toBe(darkValues[key]);
  });

  it('maps Lavender to action, emphasis and selected roles in real controls', () => {
    expect(lightValues).toMatchObject({
      action: '#775CB0', actionHover: '#6953A1', actionPressed: '#544181', onAction: '#FAF8FF',
      accent: '#6953A1', controlSelected: '#EAE3F7', controlSelectedText: '#6953A1',
    });
    expect(darkValues).toMatchObject({
      action: '#775CB0', actionHover: '#795EB2', actionPressed: '#6953A1', onAction: '#F5F0FC',
      accent: '#B2A0DD', controlSelected: '#3C334E', controlSelectedText: '#C4B1E6',
    });
    for (const values of [lightValues, darkValues])
      for (const key of ['communityAction', 'communityActionHover', 'onCommunityAction', 'supportClay', 'supportAmber', 'supportSlate', 'supportLavender', 'dangerHover', 'onDanger'])
        expect(values).not.toHaveProperty(key);
    const css = compile('src/ui/controls.module.scss').css;
    for (const variable of ['action', 'action-hover', 'action-pressed', 'on-action', 'danger-action', 'on-danger-action'])
      expect(css).toContain('var(--t4f-' + variable + ')');
  });

  it('keeps brand, status, focus and scrollbars independent of the accent palette', () => {
    for (const [declarations, values] of [[darkDeclarations, darkValues], [lightDeclarations, lightValues]] as const) {
      expect(values.brand).toBe('#C97849');
      for (const key of ['focus', 'navFocus', 'scrollbarThumb', 'scrollbarThumbHover', 'scrollbarThumbActive'])
        expect(values[key], key).toMatch(/^#[0-9a-f]{6}$/i);
      for (const [key, value] of Object.entries(declarations)) {
        if (/^(?:brand|positive|info|warning|danger|onDanger|scrollbar|navFocus|focus)/.test(key))
          expect(value, key).not.toMatch(/accent|t4f-on-action/);
      }
      for (const status of ['positive', 'info', 'warning', 'danger']) {
        expect(values[status + 'Surface']).not.toBe(values[status]);
        expect(darkDeclarations).toHaveProperty(status + 'Surface');
      }
      expect(values.dangerAction).not.toBe(values.danger);
    }
  });

  it('limits environment preview to DEV and rejects invalid DEV appearances', () => {
    expect(resolvePageTheme(true, 'light').appearance).toBe('light');
    expect(resolvePageTheme(true, 'dark').appearance).toBe('dark');
    expect(resolvePageTheme(true).appearance).toBe('dark');
    expect(resolvePageTheme(false, 'light')).toEqual(defaultTheme);
    expect(resolvePageTheme(false, 'invalid')).toEqual(defaultTheme);
    expect(() => resolvePageTheme(true, 'invalid')).toThrow('T4F_DEV_APPEARANCE');
    expect(() => resolvePageTheme(true, '')).toThrow('T4F_DEV_APPEARANCE');
  });

  it('keeps dark navigation chrome and separate featured content layers', () => {
    expect(darkValues.featuredBackground).toBe(darkValues.surfaceFloating);
    expect(lightValues.featuredBackground).toBe(lightValues.surfacePanel);
    for (const values of [darkValues, lightValues]) {
      expect(values.featuredHover).not.toBe(values.featuredBackground);
      expect(values.featuredSelected).not.toBe(values.featuredHover);
      expect(values.featuredAccent).toBe(values.textPrimary);
      expect(values.navBackground).not.toBe(values.page);
    }
    expect(lightValues.navBackground).toBe(darkValues.surfaceFloating);
    expect(lightValues.navText).toBe(darkValues.textPrimary);
  });

  it('preserves near-white panel controls and contextual input surfaces', () => {
    expect(lightValues).toMatchObject({
      page: '#F7F7FA', workspace: '#E8E9F0', surfacePanel: '#EEEFF4', surface: '#FCFCFD', inputSurface: '#FCFCFD',
    });
    expect(lightValues.secondaryOnPanel).toBe(lightValues.surface);
    expect(lightValues.inputOnFloating).not.toBe(lightValues.surfaceFloating);
    expect(darkValues).toMatchObject({
      page: '#18191F', workspace: '#1D1F27', surfacePanel: '#22242C', surfaceFloating: '#2B2D37', inputSurface: '#191B22',
    });
    expect(darkValues.inputOnFloating).toBe(darkValues.inputSurface);
  });

  it('rejects unimplemented static combinations', () => {
    for (const colorTheme of ['ocean', 'neutral', 'other'])
      expect(() => resolveTheme({ colorTheme, appearance: 'dark' } as ThemeSelection)).toThrow(RangeError);
    expect(() => resolveTheme({ ...defaultTheme, appearance: 'system' } as unknown as ThemeSelection)).toThrow(RangeError);
  });
});
