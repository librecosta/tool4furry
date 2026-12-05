import {
  ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ArrowsHorizontalIcon, ArrowsVerticalIcon,
  DownloadSimpleIcon,
} from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { Tooltip } from '../../ui/Tooltip';
import type { Brush } from './mask-edits';
import type { ExportSettings } from './removal-image';
import { brushLimits, magicDirection, type EditingTool } from './editing-tools';
import s from './BackgroundRemover.module.scss';

export type ColorScope = 'connected' | 'all';
export type ColorSettings = { scope: ColorScope; tolerance: number };

export function ApplyActions({ t, apply, cancel, disabled }: {
  t: Translate; apply: () => void; cancel: () => void; disabled?: boolean;
}) {
  return <div className={s.pairedActions}>
    <Button size="sm" variant="secondary" onClick={cancel}>{t('background-remover.cancel')}</Button>
    <Button size="sm" variant="primary" disabled={disabled} onClick={apply}>{t('background-remover.apply')}</Button>
  </div>;
}

export function MaskControls({ t, tool, brush, onBrush, colorSettings, onColorSettings, pending, disabled }: {
  t: Translate; tool: EditingTool; brush: Omit<Brush, 'restore'>; onBrush: (value: Omit<Brush, 'restore'>) => void;
  colorSettings: ColorSettings; onColorSettings: (settings: ColorSettings) => void;
  pending: boolean; disabled: boolean;
}) {
  const painting = tool === 'erase' || tool === 'restore';
  const magic = magicDirection(tool);
  if (!painting && !magic) return null;
  return <section className={s.controlSection} aria-busy={magic && pending || undefined}>
    <h2>{t(painting ? tool === 'erase' ? 'background-remover.erase' : 'background-remover.restore'
      : magic === 'erase' ? 'background-remover.magicErase' : 'background-remover.magicRestore')}</h2>
    {painting && <>
      <SliderField label={t('background-remover.brushSize')} value={brush.size} {...brushLimits.size} unit=" px" disabled={disabled}
        onValueChange={size => onBrush({ ...brush, size })} accent="lavender" />
      <SliderField label={t('background-remover.hardness')} value={brush.hardness} {...brushLimits.hardness} unit="%" disabled={disabled}
        onValueChange={hardness => onBrush({ ...brush, hardness })} accent="lavender" />
    </>}
    {magic && <>
      <SegmentedControl<ColorScope> label={t('background-remover.colorScope')} value={colorSettings.scope} disabled={disabled}
        density="compact" className={s.removalTrack} itemClassName={s.removalSegment}
        items={[{ value: 'connected', label: t('background-remover.connected') }, { value: 'all', label: t('background-remover.allColors') }]}
        onValueChange={scope => onColorSettings({ ...colorSettings, scope })} />
      <SliderField label={t('background-remover.tolerance')} value={colorSettings.tolerance} unit="%" disabled={disabled}
        onValueChange={tolerance => onColorSettings({ ...colorSettings, tolerance })} accent="lavender" />
    </>}
  </section>;
}

export function MaskAdjustment({ t, adjustment, onAdjustment, onApply, onCancel, onReset, modified, disabled }: {
  t: Translate; adjustment: number; onAdjustment: (value: number) => void;
  onApply: () => void; onCancel: () => void; onReset: () => void; modified: boolean; disabled: boolean;
}) {
  const reset = t('background-remover.resetMask');
  return <section className={s.controlSection}>
    <div className={s.controlHeading}>
      <h2>{t('background-remover.mask')}</h2>
      <Tooltip content={reset}>
        <IconButton label={reset} variant="ghost" size="sm" className={s.resetMask}
          disabled={disabled || !modified && adjustment === 0} onClick={onReset}>
          <ArrowCounterClockwiseIcon size={16} aria-hidden />
        </IconButton>
      </Tooltip>
    </div>
    <SliderField label={t('background-remover.retention')} value={adjustment} min={-100} max={100} zeroOrigin unit="%" disabled={disabled}
      onValueChange={onAdjustment} accent="lavender" />
    {adjustment !== 0 && <ApplyActions t={t} apply={onApply} cancel={onCancel} disabled={disabled} />}
  </section>;
}

export type TransformAction = 'left' | 'right' | 'horizontal' | 'vertical';
const transforms = [
  ['left', 'background-remover.rotateLeft', ArrowCounterClockwiseIcon],
  ['right', 'background-remover.rotateRight', ArrowClockwiseIcon],
  ['horizontal', 'background-remover.flipHorizontal', ArrowsHorizontalIcon],
  ['vertical', 'background-remover.flipVertical', ArrowsVerticalIcon],
] as const;

export function CropControls({ t, onTransform, onSelectAll, onApply, onCancel, disabled }: {
  t: Translate; disabled: boolean;
  onTransform: (action: TransformAction) => void;
  onSelectAll: () => void; onApply: () => void; onCancel: () => void;
}) {
  return <section className={s.controlSection}>
    <h2>{t('background-remover.crop')}</h2>
    <div className={s.transformButtons}>
      {transforms.map(([action, key, Icon]) => <Button key={action} variant="secondary" size="sm"
        disabled={disabled} onClick={() => onTransform(action)}>
        <Icon size={17} aria-hidden />{t(key)}
      </Button>)}
    </div>
    <Button size="sm" variant="secondary" disabled={disabled} onClick={onSelectAll}>{t('background-remover.selectAll')}</Button>
    <ApplyActions t={t} apply={onApply} cancel={onCancel} disabled={disabled} />
  </section>;
}

const exportFormats = [
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
  { value: 'jpeg', label: 'JPEG' },
] as const;

export function ExportControls({ t, options, onOptions, dimensions, canTrim, disabled, saving, onExport, error }: {
  t: Translate; options: ExportSettings; onOptions: (value: ExportSettings) => void;
  dimensions: string; canTrim: boolean; disabled: boolean; saving: boolean; onExport: () => void; error?: string;
}) {
  const label = exportFormats.find(item => item.value === options.format)!.label;
  return <div className={s.controlSection}>
    <SegmentedControl<ExportSettings['format']> label={t('background-remover.exportFormatChoice')} value={options.format}
      density="compact" className={s.removalTrack} itemClassName={s.removalSegment}
      items={exportFormats} disabled={saving} onValueChange={format => onOptions({ ...options, format })} />
    {options.format !== 'png' && <SliderField label={t('background-remover.quality')} value={options.quality}
      min={1} unit="%" disabled={saving} onValueChange={quality => onOptions({ ...options, quality })} accent="lavender" />}
    <div>
      <SliderField label={t('background-remover.scale')} value={options.scale} min={1} unit="%" disabled={saving}
        onValueChange={scale => onOptions({ ...options, scale })} accent="lavender" />
      <p className={s.exportSize}>{dimensions}</p>
    </div>
    {canTrim && <CheckboxField label={t('background-remover.trim')} checked={options.trim} disabled={saving}
      onCheckedChange={trim => onOptions({ ...options, trim })} />}
    {error && <InlineAlert tone="danger" announce="assertive">{error}</InlineAlert>}
    <Button size="sm" variant="primary" disabled={disabled} loading={saving} onClick={onExport}>
      <DownloadSimpleIcon size={17} aria-hidden />{t('background-remover.exportFormat', { format: label })}
    </Button>
  </div>;
}
