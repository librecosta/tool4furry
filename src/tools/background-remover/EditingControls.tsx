import {
  ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ArrowsHorizontalIcon, ArrowsVerticalIcon,
  FileImageIcon, FileJpgIcon, FilePngIcon,
} from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { Tooltip } from '../../ui/Tooltip';
import type { Brush } from './mask-edits';
import type { ExportOptions } from './removal-image';
import { brushLimits, magicDirection, type EditingTool } from './editing-tools';
import s from './BackgroundRemover.module.scss';

export type ColorScope = 'connected' | 'all';
export type ColorSettings = { scope: ColorScope; tolerance: number };

export function ApplyActions({ t, apply, cancel, disabled, equalWidth }: {
  t: Translate; apply: () => void; cancel: () => void; disabled?: boolean; equalWidth?: boolean;
}) {
  return <div className={equalWidth ? s.pairedActions : s.actions}>
    <Button size="sm" variant="secondary" onClick={cancel}>{t('background-remover.cancel')}</Button>
    <Button size="sm" variant="primary" disabled={disabled} onClick={apply}>{t('background-remover.apply')}</Button>
  </div>;
}

export function MaskControls({ t, tool, brush, onBrush, color, pending, colorPending, colorSettings, onColorSettings,
  onApply, onCancel, disabled }: {
  t: Translate; tool: EditingTool; brush: Omit<Brush, 'restore'>; onBrush: (value: Omit<Brush, 'restore'>) => void;
  color?: string; pending: boolean; colorPending: boolean; colorSettings: ColorSettings; onColorSettings: (settings: ColorSettings) => void;
  onApply: () => void; onCancel: () => void; disabled: boolean;
}) {
  const painting = tool === 'erase' || tool === 'restore';
  const magic = magicDirection(tool);
  if (!painting && !magic) return null;
  return <section className={s.controlSection}>
    <h2>{t(painting ? tool === 'erase' ? 'background-remover.erase' : 'background-remover.restore'
      : magic === 'erase' ? 'background-remover.magicErase' : 'background-remover.magicRestore')}</h2>
    {painting && <>
      <SliderField label={t('background-remover.brushSize')} value={brush.size} {...brushLimits.size} unit=" px" disabled={disabled}
        onValueChange={size => onBrush({ ...brush, size })} accent="lavender" />
      <SliderField label={t('background-remover.hardness')} value={brush.hardness} {...brushLimits.hardness} unit="%" disabled={disabled}
        onValueChange={hardness => onBrush({ ...brush, hardness })} accent="lavender" />
    </>}
    {magic && <>
      {color && <div className={s.colorReadout}><span className={s.swatch} style={{ backgroundColor: color }} aria-hidden />{color}</div>}
      <SegmentedControl<ColorScope> label={t('background-remover.colorScope')} value={colorSettings.scope} disabled={disabled}
        density="compact" className={s.removalTrack} itemClassName={s.removalSegment}
        items={[{ value: 'connected', label: t('background-remover.connected') }, { value: 'all', label: t('background-remover.allColors') }]}
        onValueChange={scope => onColorSettings({ ...colorSettings, scope })} />
      <SliderField label={t('background-remover.tolerance')} value={colorSettings.tolerance} unit="%" disabled={disabled}
        onValueChange={tolerance => onColorSettings({ ...colorSettings, tolerance })} accent="lavender" />
      {pending && <ApplyActions t={t} apply={onApply}
        cancel={onCancel} disabled={disabled || colorPending || !color} />}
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
    {adjustment !== 0 && <ApplyActions t={t} apply={onApply} cancel={onCancel} disabled={disabled} equalWidth />}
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
    <ApplyActions t={t} apply={onApply} cancel={onCancel} disabled={disabled} equalWidth />
  </section>;
}

export type ExportSettings = Omit<ExportOptions, 'format'>;

const exportFormats = [
  ['png', 'PNG', FilePngIcon],
  ['webp', 'WebP', FileImageIcon],
  ['jpeg', 'JPEG', FileJpgIcon],
] as const;

export function ExportControls({ t, options, onOptions, dimensions, trimmedDimensions, canTrim, disabled, onExport, error }: {
  t: Translate; options: ExportSettings; onOptions: (value: ExportSettings) => void;
  dimensions: string; trimmedDimensions?: string; canTrim: boolean; disabled: boolean; onExport: (format: ExportOptions['format']) => void; error?: string;
}) {
  return <div className={s.controlSection}>
    <p className={s.note}>{trimmedDimensions
      ? t('background-remover.outputDimensionsByFormat', { dimensions: trimmedDimensions, fullDimensions: dimensions })
      : t('background-remover.outputDimensions', { dimensions })}</p>
    <SliderField label={t('background-remover.lossyQuality')} value={options.quality} min={1}
      unit="%" onValueChange={quality => onOptions({ ...options, quality })} accent="lavender" />
    <CheckboxField label={t('background-remover.trim')} checked={canTrim && options.trim} disabled={!canTrim}
      onCheckedChange={trim => onOptions({ ...options, trim })} />
    {error && <InlineAlert tone="danger" announce="assertive">{error}</InlineAlert>}
    <div className={s.exportDownloads}>
      {exportFormats.map(([format, label, Icon]) => <Button key={format} size="sm" variant="secondary" disabled={disabled}
        aria-label={t('background-remover.exportFormat', { format: label })} onClick={() => onExport(format)}>
        <Icon size={17} aria-hidden /> {label}
      </Button>)}
    </div>
  </div>;
}
