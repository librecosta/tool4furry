import { useId, useState } from 'react';
import {
  ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ArrowsHorizontalIcon, ArrowsVerticalIcon, CheckerboardIcon, ImageSquareIcon,
} from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Collapsible } from '../../ui/Disclosure';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import type { OutputBackground } from './composition';
import type { Brush } from './mask-edits';
import type { ExportOptions } from './removal-image';
import { brushLimits, magicDirection, type EditingTool } from './editing-tools';
import s from './BackgroundRemover.module.scss';

export type ColorScope = 'connected' | 'all';
export type ColorSettings = { scope: ColorScope; tolerance: number };

function ApplyActions({ t, action, apply, cancel, disabled }: {
  t: Translate; action: string; apply: () => void; cancel: () => void; disabled?: boolean;
}) {
  return <div className={s.actions}>
    <Button size="sm" variant="secondary" onClick={cancel}>{t('background-remover.cancel')}</Button>
    <Button size="sm" variant="primary" disabled={disabled} onClick={apply}>{action}</Button>
  </div>;
}

export function MaskControls({ t, tool, brush, onBrush, color, colorPending, colorSettings, onColorSettings, samplingOriginal, onSampleOriginal, adjustment, onAdjustment,
  onApply, onCancel, onReset, modified, disabled }: {
  t: Translate; tool: EditingTool; brush: Omit<Brush, 'restore'>; onBrush: (value: Omit<Brush, 'restore'>) => void;
  color?: string; colorPending: boolean; colorSettings: ColorSettings; onColorSettings: (settings: ColorSettings) => void;
  samplingOriginal: boolean; onSampleOriginal: () => void;
  adjustment: number; onAdjustment: (value: number) => void;
  onApply: () => void; onCancel: () => void; onReset: () => void; modified: boolean; disabled: boolean;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const painting = tool === 'erase' || tool === 'restore';
  const magic = magicDirection(tool);
  if (!painting && !magic && tool !== 'adjust') return null;
  return <section className={s.controlSection}>
    <h2>{t(painting ? tool === 'erase' ? 'background-remover.erase' : 'background-remover.restore'
      : magic === 'erase' ? 'background-remover.magicErase' : magic === 'restore' ? 'background-remover.magicRestore' : 'background-remover.adjust')}</h2>
    {painting && <>
      <SliderField label={t('background-remover.brushSize')} value={brush.size} {...brushLimits.size} unit=" px" disabled={disabled}
        onValueChange={size => onBrush({ ...brush, size })} accent="lavender" />
      <SliderField label={t('background-remover.hardness')} value={brush.hardness} {...brushLimits.hardness} unit="%" disabled={disabled}
        onValueChange={hardness => onBrush({ ...brush, hardness })} accent="lavender" />
    </>}
    {magic && <>
      <p className={s.note}>{t('background-remover.pickHint')}</p>
      {!samplingOriginal && <Button size="sm" variant="secondary" disabled={disabled}
        onClick={onSampleOriginal}>{t('background-remover.sampleOriginal')}</Button>}
      {color && <div className={s.colorReadout}><span className={s.swatch} style={{ backgroundColor: color }} aria-hidden />{color}</div>}
      <SelectField label={t('background-remover.colorScope')} value={colorSettings.scope} disabled={disabled}
        options={[{ value: 'connected', label: t('background-remover.connected') }, { value: 'all', label: t('background-remover.allColors') }]}
        onValueChange={value => { if (value === 'connected' || value === 'all') onColorSettings({ ...colorSettings, scope: value }); }} />
      <SliderField label={t('background-remover.tolerance')} value={colorSettings.tolerance} unit="%" disabled={disabled}
        onValueChange={tolerance => onColorSettings({ ...colorSettings, tolerance })} accent="lavender" />
      {(color || colorPending) && <ApplyActions t={t} action={t(magic === 'erase' ? 'background-remover.applyMagicErase' : 'background-remover.applyMagicRestore')} apply={onApply}
        cancel={onCancel} disabled={disabled || colorPending} />}
    </>}
    {tool === 'adjust' && <>
      <SliderField label={t('background-remover.retention')} value={adjustment} min={-100} max={100} unit="%" disabled={disabled}
        onValueChange={onAdjustment} accent="lavender" />
      <p className={s.note}>{t('background-remover.retentionHint')}</p>
      {adjustment !== 0 && <ApplyActions t={t} action={t('background-remover.applyMask')} apply={onApply} cancel={onCancel} disabled={disabled} />}
      <ConfirmDialog open={confirmReset} onOpenChange={setConfirmReset} title={t('background-remover.resetMask')}
        description={t('background-remover.resetHint')} confirmLabel={t('background-remover.resetMask')}
        cancelLabel={t('background-remover.cancel')} onConfirm={onReset}
        trigger={<Button size="sm" variant="secondary" disabled={disabled || !modified}>{t('background-remover.resetMask')}</Button>} />
    </>}
  </section>;
}

export type TransformAction = 'left' | 'right' | 'horizontal' | 'vertical';
const transforms = [
  ['left', 'background-remover.rotateLeft', ArrowCounterClockwiseIcon],
  ['right', 'background-remover.rotateRight', ArrowClockwiseIcon],
  ['horizontal', 'background-remover.flipHorizontal', ArrowsHorizontalIcon],
  ['vertical', 'background-remover.flipVertical', ArrowsVerticalIcon],
] as const;

export function CropControls({ t, selecting, valid, onTransform, onApply, onCancel, onNew, onReset, onTrim, cropped, disabled }: {
  t: Translate; selecting: boolean; valid: boolean; cropped: boolean; disabled: boolean;
  onTransform: (action: TransformAction) => void; onApply: () => void; onCancel: () => void;
  onNew: () => void; onReset: () => void; onTrim: () => void;
}) {
  return <section className={s.controlSection}>
    <h2>{t('background-remover.crop')}</h2>
    <div className={s.transformButtons}>
      {transforms.map(([action, key, Icon]) => <Tooltip key={action} content={t(key)}>
        <IconButton variant="secondary" label={t(key)} disabled={disabled} onClick={() => onTransform(action)}><Icon size={19} aria-hidden /></IconButton>
      </Tooltip>)}
    </div>
    {selecting ? <>
      <p className={s.note}>{t('background-remover.cropHint')}</p>
      <Button size="sm" variant="secondary" onClick={onNew}>{t('background-remover.newCrop')}</Button>
      <ApplyActions t={t} action={t('background-remover.applyCrop')} apply={onApply} cancel={onCancel} disabled={!valid || disabled} />
    </> : <Button size="sm" variant="secondary" disabled={disabled} onClick={onNew}>{t('background-remover.newCrop')}</Button>}
    {cropped && <Button size="sm" variant="secondary" disabled={disabled} onClick={onReset}>{t('background-remover.resetCrop')}</Button>}
    <Button size="sm" variant="secondary" disabled={disabled} onClick={onTrim}>{t('background-remover.trim')}</Button>
  </section>;
}

const hex = /^#[0-9a-f]{6}$/i;
const backgrounds = [
  ['transparent', 'background-remover.transparent'], ['solid', 'background-remover.solid'],
  ['blur', 'background-remover.blur'], ['image', 'background-remover.customImage'],
] as const;
export type BackgroundKind = OutputBackground['kind'];
const previewBackdrops = [
  ['checker', 'background-remover.checker'], ['white', 'background-remover.white'], ['black', 'background-remover.black'],
] as const;
export type PreviewBackdrop = typeof previewBackdrops[number][0];

export function OutputControls({ t, background, draft, invalidHex, onInvalidHex, choosingImage, onKind, onDraft, onApply, onCancel, onImage, onFit,
  backdrop, onBackdrop, backdropDisabled, options, onOptions, dimensions, disabled }: {
  t: Translate; background: OutputBackground; draft?: OutputBackground; choosingImage: boolean;
  invalidHex?: string; onInvalidHex: (value?: string) => void;
  onKind: (kind: BackgroundKind) => void; onDraft: (value: OutputBackground) => void;
  onApply: () => void; onCancel: () => void; onImage: (file: File) => void; onFit: (fit: 'cover' | 'contain') => void;
  backdrop: PreviewBackdrop; onBackdrop: (value: PreviewBackdrop) => void; backdropDisabled: boolean;
  options: ExportOptions; onOptions: (value: ExportOptions) => void; dimensions: string; disabled: boolean;
}) {
  const input = useId();
  const picker = useId();
  const backdropLabel = useId();
  const [backgroundOpen, setBackgroundOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const preview = draft ?? background;
  const pending = !!draft || invalidHex !== undefined;
  const resetText = () => onInvalidHex(undefined);
  const imageMode = background.kind === 'image' || choosingImage;

  return <>
    <div className={s.runtime}>
      <Collapsible label={t('background-remover.outputBg')} open={backgroundOpen} onOpenChange={setBackgroundOpen}>
        <div className={s.controlSection}>
          <div>
            <div id={backdropLabel}>{t('background-remover.background')}</div>
            <div className={s.backdrops} role="group" aria-labelledby={backdropLabel}>
              {previewBackdrops.map(([value, key]) => <Tooltip key={value} content={t(key)}>
                <IconButton label={t(key)} variant="ghost" aria-pressed={backdrop === value} disabled={backdropDisabled}
                  onClick={() => onBackdrop(value)}>
                  {value === 'checker' ? <CheckerboardIcon size={18} aria-hidden /> : <span className={s.swatch} data-swatch={value} aria-hidden />}
                </IconButton>
              </Tooltip>)}
            </div>
          </div>
          <SelectField label={t('background-remover.outputBgKind')} value={imageMode ? 'image' : background.kind} disabled={disabled}
            options={backgrounds.map(([value, key]) => ({ value, label: t(key) }))}
            onValueChange={value => {
              const match = backgrounds.find(([kind]) => kind === value);
              if (!match) return;
              resetText();
              setPickerOpen(false);
              if (value === 'image' && background.kind !== 'image') {
                document.getElementById(input)?.click();
              } else onKind(match[0]);
            }} />
          <input id={input} hidden type="file" accept="image/*" onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) onImage(file);
          }} />
          {preview.kind === 'solid' && <>
            <Button variant="secondary" size="sm" aria-expanded={pickerOpen} aria-controls={picker} disabled={disabled}
              onClick={() => setPickerOpen(open => !open)}>
              <span className={s.swatch} style={{ backgroundColor: preview.color }} aria-hidden />{t('background-remover.chooseColor')}
            </Button>
            <div id={picker} hidden={!pickerOpen} inert={disabled || undefined}>
              {pickerOpen && <HexColorPicker color={preview.color} label={t('background-remover.chooseColor')}
                onChange={color => { resetText(); onDraft({ kind: 'solid', color }); }} />}
            </div>
            <TextField label="HEX" value={invalidHex ?? preview.color.toUpperCase()} disabled={disabled}
              maxLength={7} spellCheck={false} autoComplete="off" autoCapitalize="off" placeholder="#RRGGBB"
              error={invalidHex !== undefined ? t('background-remover.colorHex') : undefined}
              onChange={color => {
                if (hex.test(color)) { resetText(); onDraft({ kind: 'solid', color }); }
                else onInvalidHex(color);
              }} />
          </>}
          {preview.kind === 'blur' && <SliderField label={t('background-remover.blurAmount')} value={preview.radius}
            min={1} max={80} unit=" px" disabled={disabled} accent="lavender" onValueChange={radius => onDraft({ kind: 'blur', radius })} />}
          {imageMode && <>
            <Button variant="secondary" size="sm" loading={choosingImage} disabled={disabled}
              onClick={() => document.getElementById(input)?.click()}>
              <ImageSquareIcon size={18} aria-hidden />{t('background-remover.openBackground')}
            </Button>
            {background.kind === 'image' && <>
              <span className={s.backgroundFile} title={background.file.name}>{background.file.name}</span>
              <SelectField label={t('background-remover.imageFit')} value={background.fit} disabled={disabled || choosingImage}
                options={[{ value: 'cover', label: t('background-remover.cover') }, { value: 'contain', label: t('background-remover.contain') }]}
                onValueChange={value => { if (value === 'cover' || value === 'contain') onFit(value); }} />
            </>}
          </>}
          {pending && <ApplyActions t={t} action={t('background-remover.applyBackground')} disabled={disabled || invalidHex !== undefined || !draft}
            apply={() => { resetText(); onApply(); }} cancel={() => { resetText(); onCancel(); }} />}
        </div>
      </Collapsible>
    </div>
    <div className={s.runtime}>
      <Collapsible label={t('background-remover.exportOptions')} open={exportOpen} onOpenChange={setExportOpen}>
        <div className={s.controlSection}>
          <SelectField label={t('background-remover.format')} value={options.format}
            options={[{ value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' }, { value: 'jpeg', label: 'JPEG' }]}
            onValueChange={format => {
              if (format === 'png' || format === 'webp' || format === 'jpeg') onOptions({ ...options, format });
            }} />
          {options.format !== 'png' && <SliderField label={t('background-remover.quality')} value={options.quality} min={1}
            unit="%" onValueChange={quality => onOptions({ ...options, quality })} accent="lavender" />}
          <CheckboxField label={t('background-remover.trim')} checked={options.trim} onCheckedChange={trim => onOptions({ ...options, trim })} />
          {options.format === 'jpeg' && <p className={s.note}>{t('background-remover.jpegHint')}</p>}
          <p className={s.note}>{t('background-remover.outputDimensions', { dimensions })}</p>
        </div>
      </Collapsible>
    </div>
  </>;
}
