import type { Translate } from '../../i18n/runtime';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import type { Brush } from './mask-edits';
import { brushLimits, magicDirection } from './mask-tools';

export type ColorScope = 'connected' | 'all';
export type ColorSettings = { scope: ColorScope; tolerance: number };

export function MaskControls({ t, tool, brush, onBrush, colorSettings, onColorSettings, pending, disabled, className, compact }: {
  t: Translate; tool: string; brush: Omit<Brush, 'restore'>; onBrush: (value: Omit<Brush, 'restore'>) => void;
  colorSettings: ColorSettings; onColorSettings: (settings: ColorSettings) => void;
  pending: boolean; disabled: boolean; className?: string; compact?: boolean;
}) {
  const painting = tool === 'erase' || tool === 'restore';
  const magic = magicDirection(tool);
  if (!painting && !magic) return null;
  const density = compact ? 'compact' : 'regular';
  return <section className={className} aria-busy={magic && pending || undefined}>
    {!compact && <h2>{t(painting ? tool === 'erase' ? 'image-mask.erase' : 'image-mask.restore'
      : magic === 'erase' ? 'image-mask.magicErase' : 'image-mask.magicRestore')}</h2>}
    {painting && <>
      <SliderField label={t('image-mask.brushSize')} value={brush.size} {...brushLimits.size} unit=" px" disabled={disabled}
        onValueChange={size => onBrush({ ...brush, size })} density={density} accent="lavender" />
      <SliderField label={t('image-mask.hardness')} value={brush.hardness} {...brushLimits.hardness} unit="%" disabled={disabled}
        onValueChange={hardness => onBrush({ ...brush, hardness })} density={density} accent="lavender" />
    </>}
    {magic && <>
      <SegmentedControl<ColorScope> label={t('image-mask.colorScope')} value={colorSettings.scope} disabled={disabled}
        density="compact" layout="fill"
        items={[{ value: 'connected', label: t('image-mask.connected') }, { value: 'all', label: t('image-mask.allColors') }]}
        onValueChange={scope => onColorSettings({ ...colorSettings, scope })} />
      <SliderField label={t('image-mask.tolerance')} value={colorSettings.tolerance} unit="%" disabled={disabled}
        onValueChange={tolerance => onColorSettings({ ...colorSettings, tolerance })} density={density} accent="lavender" />
    </>}
  </section>;
}
