import { describe, expect, it } from 'vitest';
import { defaultTheme, resolveTheme, resolvePageTheme, type ThemeSelection } from '../src/styles/theme';

describe('static theme selection contract', () => {
  it('defaults to Dark Lavender and resolves either appearance from the same palette', () => {
    expect(defaultTheme).toEqual({ colorTheme: 'lavender', appearance: 'dark' });
    expect(resolveTheme()).toEqual(defaultTheme);
    expect(resolveTheme({ ...defaultTheme })).toEqual(defaultTheme);
    expect(resolveTheme({ ...defaultTheme, appearance: 'light' })).toEqual({ colorTheme: 'lavender', appearance: 'light' });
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

  it('rejects unimplemented static combinations', () => {
    expect(() => resolveTheme({ ...defaultTheme, colorTheme: 'ocean' } as unknown as ThemeSelection)).toThrow(RangeError);
    expect(() => resolveTheme({ ...defaultTheme, appearance: 'system' } as unknown as ThemeSelection)).toThrow(RangeError);
  });
});
