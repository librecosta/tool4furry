import { describe, expect, it } from 'vitest';
import { darkValues, lightValues } from './fixtures/native-theme';

type Color = readonly [number, number, number, number];
function parse(value: string): Color {
  const tint = /^color-mix\(insrgb,(#[\da-f]{6})([\d.]+)%,transparent\)$/i.exec(value);
  if (tint) return mix(parse(tint[1]), Number(tint[2]) / 100, [0, 0, 0, 0]);
  if (/^#[\da-f]{6}([\da-f]{2})?$/i.test(value))
    return [1, 3, 5, 7].map((offset) => offset === 7
      ? (value.length === 9 ? parseInt(value.slice(offset), 16) / 255 : 1)
      : parseInt(value.slice(offset, offset + 2), 16)) as unknown as Color;
  const match = /^rgba?\(([^)]+)\)$/.exec(value);
  if (!match) throw new Error(`Unsupported color: ${value}`);
  const channels = match[1].split(',').map(Number);
  if (channels.length === 3) channels.push(1);
  if (channels.length !== 4 || channels.some((channel) => !Number.isFinite(channel)))
    throw new Error(`Invalid color: ${value}`);
  return channels as unknown as Color;
}
function over(foreground: Color, background: Color): Color {
  const alpha = foreground[3] + background[3] * (1 - foreground[3]);
  return [0, 1, 2].map((index) => (
    foreground[index] * foreground[3] + background[index] * background[3] * (1 - foreground[3])
  ) / alpha).concat(alpha) as unknown as Color;
}
// CSS color-mix(in srgb) interpolates premultiplied alpha, then the result is
// painted on its host. Mixing already-composited bytes hides nested-layer bugs.
function mix(a: Color, weight: number, b: Color): Color {
  const alpha = a[3] * weight + b[3] * (1 - weight);
  return [0, 1, 2].map((i) => (
    a[i] * a[3] * weight + b[i] * b[3] * (1 - weight)
  ) / alpha).concat(alpha) as unknown as Color;
}
function luminance(color: Color) {
  const channels = color.slice(0, 3).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(foreground: Color, background: Color) {
  const levels = [luminance(over(foreground, background)), luminance(background)].sort((a, b) => b - a);
  return (levels[0] + 0.05) / (levels[1] + 0.05);
}

it('composites alpha in sRGB before calculating luminance, rather than treating rgba as opaque', () => {
  expect(over(parse('rgba(229,231,235,0.14)'), parse('#1D1F22')).slice(0, 3).map(Math.round)).toEqual([57, 59, 62]);
  expect(contrast(parse('rgba(255,255,255,0.5)'), parse('#000000'))).toBeCloseTo(5.28, 2);
  expect(() => parse('not-a-color')).toThrow();
});

it('gives Light panels, white controls and interaction fills distinct luminance steps', () => {
  const c = (key: string) => parse(lightValues[key]);
  // Material separation is not a text/interactive-boundary WCAG threshold.
  expect(contrast(c('page'), c('surfacePanel'))).toBeGreaterThanOrEqual(1.07);
  expect(contrast(c('surface'), c('surfacePanel'))).toBeGreaterThanOrEqual(1.1);
  expect(contrast(c('surface'), c('surfaceHover'))).toBeGreaterThanOrEqual(1.2);
  expect(contrast(c('controlSelected'), c('inputSurface'))).toBeGreaterThanOrEqual(1.2);
});

describe.each([
  ['dark', darkValues],
  ['light', lightValues],
] as const)('%s theme contrast', (_appearance, colors) => {
  const color = (key: keyof typeof colors) => parse(colors[key]);
  // Actual painter order: cards/settings on page or workspace; portals have an
  // opaque material; selected/hover/input states are composited on those hosts.
  const page = color('page'), workspace = color('workspace');
  const hosts = {
    page, workspace,
    surface: over(color('surface'), page),
    panel: over(color('surfacePanel'), page),
    settings: over(color('surfacePanel'), workspace),
    muted: over(color('surfaceMuted'), page),
    floating: color('surfaceFloating'),
  };
  const backgrounds = Object.entries(hosts).flatMap(([name, background]) => [
    [name, background],
    [`${name}/input`, over(color('inputSurface'), background)],
  ] as const);
  backgrounds.push(['card hover', over(color('surfaceHover'), page)]);
  backgrounds.push(['task hover', over(color('surfacePanel'), page)]);
  backgrounds.push(['dropzone selected', over(color('actionTint'), page)]);
  const modeRail = over(color('inputSurface'), hosts.settings);
  backgrounds.push(['mode rail', modeRail]);

  it('keeps text, links, selected labels and feedback above AA on their real layers', () => {
    for (const [name, background] of backgrounds)
      for (const foreground of ['textPrimary', 'textSecondary', 'accent'] as const)
        expect(contrast(color(foreground), background), `${foreground} on ${name}`).toBeGreaterThanOrEqual(4.5);
    for (const [name, background] of Object.entries(hosts))
      for (const status of ['positive', 'warning', 'info', 'danger'] as const)
        expect(contrast(color(status), background), `${status} on ${name}`).toBeGreaterThanOrEqual(4.5);
    // Selected menu/format/button labels use accent or primary, never muted copy.
    for (const [name, background] of Object.entries(hosts))
      for (const foreground of ['textPrimary', 'accent'] as const)
        expect(contrast(color(foreground), over(color('actionTint'), background)), `${foreground} on ${name}/selected`).toBeGreaterThanOrEqual(4.5);
    for (const [name, background] of Object.entries(hosts).filter(([name]) => name !== 'muted'))
      expect(contrast(color('textTertiary'), background), `quiet text on ${name}`).toBeGreaterThanOrEqual(4.5);
    for (const status of ['positive', 'info', 'warning', 'danger'] as const) {
      const statusSurface = color(status + 'Surface');
      expect(contrast(color(status), statusSurface), `${status} status pair`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color('textPrimary'), statusSurface), `message text on ${status}`).toBeGreaterThanOrEqual(4.5);
    }
    for (const bg of [color('inputSurface'), color('inputOnFloating'), color('dangerSurface'), mix(color('danger'), 0.12, color('dangerSurface'))])
      expect(contrast(color('textPrimary'), bg), 'native field text').toBeGreaterThanOrEqual(4.5);
  });
  it('keeps filled action and destructive labels above AA after fill and text alpha', () => {
    for (const [name, background] of Object.entries(hosts)) {
      for (const fill of ['action', 'actionHover', 'actionPressed'] as const)
        expect(contrast(color('onAction'), over(color(fill), background)), `onAction on ${name}/${fill}`).toBeGreaterThanOrEqual(4.5);
      for (const fill of ['dangerAction', 'dangerActionHover', 'dangerActionPressed'] as const)
        expect(contrast(color('onDangerAction'), over(color(fill), background)), `onDangerAction on ${name}/${fill}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('keeps secondary and selected button labels readable across their filled states', () => {
    const isLight = _appearance === 'light';
    const accent = color('accent');
    const selected = color('controlSelected');
    const selectedText = color('controlSelectedText');
    for (const highlight of [selected, mix(accent, 0.04, selected), mix(accent, 0.06, selected)]) {
      expect(contrast(selectedText, highlight), 'selected label on Lavender fill').toBeGreaterThanOrEqual(4.5);
      expect(contrast(highlight, color('inputSurface')), 'selected fill on its control rail').toBeGreaterThanOrEqual(1.2);
    }
    const neutral = color('textSecondary'), muted = color('surfaceMuted');
    for (const [name, host] of Object.entries(hosts)) {
      const onPanel = isLight && (name === 'panel' || name === 'settings');
      const fill = onPanel ? color('secondaryOnPanel') : muted;
      const hover = isLight ? mix(accent, 0.04, fill) : color('surfaceHover');
      const pressed = isLight ? mix(accent, 0.07, fill) : mix(neutral, 0.12, fill);
      for (const state of [fill, hover, pressed])
        expect(contrast(color('textPrimary'), over(state, host)), 'secondary label on neutral fill').toBeGreaterThanOrEqual(4.5);
      if (onPanel) expect(contrast(fill, host), 'near-white fill on a Light card').toBeGreaterThanOrEqual(1.1);
      if (isLight && name === 'floating')
        expect(contrast(fill, host), 'neutral fill on a white popup').toBeGreaterThanOrEqual(1.16);
    }
  });
  it('keeps unified Hero/community CTAs readable in every state with independent focus', () => {
    const hero = parse('#080C09');
    for (const background of [hero, ...Object.values(hosts)]) {
      for (const fill of ['action', 'actionHover', 'actionPressed'] as const)
        expect(contrast(color('onAction'), over(color(fill), background)), fill).toBeGreaterThanOrEqual(4.5);
      // Disabled controls are exempt from text AA, but retain a visible fill
      // at the shared Button's 0.55 opacity rather than becoming transparent.
      const disabled = over([...color('action').slice(0, 3), 0.55] as unknown as Color, background);
      expect(contrast(disabled, background), 'disabled fill').toBeGreaterThanOrEqual(1.3);
    }
    for (const background of Object.values(hosts))
      expect(contrast(color('focus'), background), 'offset keyboard ring').toBeGreaterThanOrEqual(3);
    expect(contrast(parse('#CBD5E1'), hero), 'fixed Hero focus').toBeGreaterThanOrEqual(3);
  });
  it('keeps Lavender labels above AA on actual mixed selection surfaces, including portals', () => {
    const lavender = color('accent');
    for (const host of Object.values(hosts)) {
      for (const weight of [0.12, 0.14, 0.15, 0.16, 0.18, 0.20])
        expect(contrast(lavender, over(mix(lavender, weight, color('inputSurface')), host)), `input mix ${weight}`).toBeGreaterThanOrEqual(4.5);
    }
    for (const weight of [0.08, 0.10])
      expect(contrast(lavender, mix(lavender, weight, hosts.floating)), `selected popup ${weight}`).toBeGreaterThanOrEqual(4.5);
    // Comic's checked overlay contains an icon, not small text.
    for (const weight of [0.20, 0.30])
      expect(contrast(lavender, mix(lavender, weight, hosts.floating)), 'checked gallery icon').toBeGreaterThanOrEqual(3);
  });
  it('keeps functional boundaries, keyboard focus and progress identifiable', () => {
    for (const [name, background] of backgrounds)
      for (const foreground of ['controlBorder', 'focus', 'accent'] as const)
        expect(contrast(color(foreground), background), `${foreground} on ${name}`).toBeGreaterThanOrEqual(3);
    // Nested button/format and popup hover use primary text, not muted copy.
    for (const host of [hosts.settings, hosts.floating, modeRail]) {
      const hover = over(color('surfaceHover'), host);
      expect(contrast(color('textPrimary'), hover)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color('focus'), hover)).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(color('controlBorder'), over(color('surfaceHover'), hosts.settings))).toBeGreaterThanOrEqual(3);
    expect(contrast(color('dropzoneBorder'), hosts.surface), 'functional drop boundary').toBeGreaterThanOrEqual(3);
    for (const surface of ['surfacePanel', 'surfaceFloating', 'surfaceMuted', 'inputSurface'] as const) {
      const levels = (['scrollbarThumb', 'scrollbarThumbHover', 'scrollbarThumbActive'] as const)
        .map(thumb => contrast(color(thumb), color(surface)));
      expect(levels[0], `scroll thumb on ${surface}`).toBeGreaterThanOrEqual(3);
      expect(levels[1]).toBeGreaterThan(levels[0]);
      expect(levels[2]).toBeGreaterThan(levels[1]);
    }
    const sliderTrack = mix(color('borderStrong'), 0.80, [0, 0, 0, 0]);
    for (const host of [hosts.page, hosts.workspace, hosts.settings, hosts.floating])
      expect(contrast(color('accent'), over(sliderTrack, host)), 'Slider indicator on neutral track').toBeGreaterThanOrEqual(3);
    for (const background of [hosts.settings, hosts.floating])
      expect(contrast(color('accent'), over(color('actionTint'), background))).toBeGreaterThanOrEqual(3);
  });
  it('keeps Lavender labels and drop feedback readable independently of status colors', () => {
    for (const [name, background] of Object.entries(hosts)) {
      expect(contrast(color('accent'), background), `Lavender on ${name}`).toBeGreaterThanOrEqual(4.5);
      const dropFill = over(color('actionTint'), color('surface'));
      expect(contrast(color('textPrimary'), dropFill), `drop label on ${name}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color('accent'), dropFill), `drop boundary on ${name}`).toBeGreaterThanOrEqual(3);
    }
  });
  it('keeps Converter accents readable on selected formats and quality controls', () => {
    for (const background of [
      over(color('actionTint'), hosts.settings),
      over(color('surfaceHover'), hosts.settings),
      over(color('border'), hosts.settings),
      hosts.floating,
    ])
      expect(contrast(color('accent'), background), 'selected border / Slider').toBeGreaterThanOrEqual(3);
  });
  it('keeps navigation/footer text, icons and focus readable on their dedicated chrome', () => {
    const nav = over(color('navBackground'), page);
    for (const background of [nav, over(color('navHover'), nav), color('navFloatingBackground')]) {
      for (const foreground of ['navText', 'navSecondary'] as const)
        expect(contrast(color(foreground), background), `${foreground} on chrome`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color('navFocus'), background)).toBeGreaterThanOrEqual(3);
    }
  });
  it('checks featured-panel text and focus on the base, hover and selected surfaces', () => {
    const panel = color('featuredBackground');
    expect(contrast(color('textSecondary'), panel)).toBeGreaterThanOrEqual(4.5);
    for (const background of [panel, over(color('featuredHover'), panel), over(color('featuredSelected'), panel)]) {
      for (const foreground of ['textPrimary', 'featuredAccent'] as const)
        expect(contrast(color(foreground), background), foreground).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color('textSecondary'), background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color('focus'), background)).toBeGreaterThanOrEqual(3);
    }
  });
});
