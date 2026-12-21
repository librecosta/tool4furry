import { checkDimensions, ImageFailure } from '../image/types';
import type { ImageLimits } from '../image/limits';
import { centered, proportionalSize, type Fit, type Framing, type ScaleRule, type PlacementOptions } from '../image/placement';
import { parseDimension, type Size } from './geometry';
import type { Output } from './render';

export type CanvasRule = 'fixed' | 'squareCrop' | 'squarePad';
export type BatchRule = ScaleRule | CanvasRule;
export type Sizing = Readonly<{
  rule: BatchRule | 'manual';
  value: string;
  noUpscale: boolean;
  widthText: string;
  heightText: string;
  inset: string;
  fit: Fit;
  solid: boolean;
  focus: Framing;
}>;
export type BatchSettings = Sizing & Pick<Output, 'format' | 'quality' | 'background'>;
export const initialSizing = (): Sizing => ({
  rule: 'manual', value: '1200', widthText: '512', heightText: '512',
  noUpscale: false, fit: 'fit', inset: '0', solid: false, focus: centered,
});
export const initialBatch = (): BatchSettings => ({
  ...initialSizing(), rule: 'longest', noUpscale: true,
  format: 'png', quality: 85, background: '#FFFFFF',
});

export function canvasRule(rule: Sizing['rule']): rule is CanvasRule {
  return rule === 'squareCrop' || rule === 'squarePad' || rule === 'fixed';
}
export function effectiveFit({rule, fit}: Sizing) {
  return rule === 'squareCrop' ? 'fill' : rule === 'squarePad' ? 'fit' : fit;
}
export function ruleValue(settings: Sizing, limits: ImageLimits) {
  if (!['width', 'height', 'longest', 'shortest', 'percent'].includes(settings.rule))
    throw new ImageFailure('dimensions');
  if (settings.rule !== 'percent') {
    const value = parseDimension(settings.value);
    if (value > limits.edge) throw new ImageFailure('dimensions');
    return value;
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(settings.value)) throw new ImageFailure('dimensions');
  const value = Number(settings.value);
  if (!Number.isFinite(value) || value <= 0 || value > 1_000_000)
    throw new ImageFailure('dimensions');
  return value;
}
function padding({rule, inset}: Sizing) {
  if (rule === 'squareCrop') return 0;
  if (!/^\d+$/.test(inset) || !Number.isSafeInteger(Number(inset))) throw new ImageFailure('dimensions');
  return Number(inset);
}

export function batchSize(source: Size, settings: Sizing, limits: ImageLimits): Size {
  checkDimensions(source.width, source.height, limits);
  const {rule} = settings;
  let size: Size;
  if (canvasRule(rule)) {
    const margin = padding(settings) * 2;
    const side = (rule === 'squareCrop' ? Math.min : Math.max)(source.width, source.height) + margin;
    size = rule === 'fixed'
      ? { width: parseDimension(settings.widthText), height: parseDimension(settings.heightText) }
      : { width: side, height: side };
    if (margin >= Math.min(size.width, size.height)) throw new ImageFailure('dimensions');
  } else if (rule === 'manual') throw new ImageFailure('dimensions');
  else size = proportionalSize(source, rule, ruleValue(settings, limits), settings.noUpscale);
  checkDimensions(size.width, size.height, limits);
  return size;
}

/** A manual frame belongs to its file. A change of rule never writes back its clamped zoom. */
export function canvasOptions(settings: Sizing, focus = settings.focus): PlacementOptions | undefined {
  if (!canvasRule(settings.rule)) return;
  const fit = effectiveFit(settings);
  return {
    fit, padding: padding(settings), noUpscale: settings.noUpscale,
    focus: { ...focus, zoom: settings.rule === 'squarePad' ? 1
      : fit === 'fill' ? Math.max(1, focus.zoom) : Math.min(1, focus.zoom) },
  };
}

export function batchOutput(settings: BatchSettings, target: Size, focus?: Framing): Output {
  const {format, quality, background, solid} = settings;
  return { ...target, format, quality, background, solid, placement: canvasOptions(settings, focus) };
}
