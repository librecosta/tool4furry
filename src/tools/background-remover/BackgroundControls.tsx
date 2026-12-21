import { imageAccept } from '../image/formats';
import { lazy, Suspense, useId, useRef, useState } from 'react';
import { CaretRightIcon, CheckerboardIcon, EyedropperIcon, ImagesIcon } from '@phosphor-icons/react';
import type { CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import type { OutputBackground } from './composition';
import { ApplyActions } from './EditingControls';
import s from './BackgroundRemover.module.scss';

const CreativeAssetPicker = lazy(() => import('../../ui/creative-assets/CreativeAssetPicker'));
const hex = /^#[0-9a-f]{6}$/i;
const presets = ['#FFFFFF', '#151518', '#9DA0A8', '#F0E5D5', '#E5DDF5', '#CDE2F1', '#F3A65D', '#E5A9C0'];
const backgrounds = [
  ['transparent', 'background-remover.transparent'], ['solid', 'background-remover.solid'],
  ['blur', 'background-remover.blur'], ['image', 'background-remover.customImage'],
] as const;
const previewBackdrops = [
  ['checker', 'background-remover.checker'], ['dark-checker', 'background-remover.darkChecker'],
  ['white', 'background-remover.white'], ['black', 'background-remover.black'],
  ['gray', 'background-remover.gray'], ['green', 'background-remover.green'],
  ['blue', 'background-remover.blue'], ['pink', 'background-remover.pink'],
] as const;

export type BackgroundKind = OutputBackground['kind'];
export type BackgroundFit = Extract<OutputBackground, { kind: 'image' }>['fit'];
export type PreviewBackdrop = typeof previewBackdrops[number][0];

export function BackgroundControls({ t, locale, background, draft, invalidHex, onInvalidHex, selectingImage, onKind, onDraft,
  onApply, onCancel, onImage, onFit, backdrop, onBackdrop, backdropDisabled, disabled }: {
  t: Translate; locale: Locale; background: OutputBackground; draft?: OutputBackground;
  invalidHex?: string; onInvalidHex: (value?: string) => void; selectingImage: boolean;
  onKind: (kind: BackgroundKind) => void; onDraft: (value: OutputBackground) => void;
  onApply: () => void; onCancel: () => void;
  onImage: (input: File | CreativeAsset, fit: BackgroundFit) => void; onFit: (fit: BackgroundFit) => void;
  backdrop: PreviewBackdrop; onBackdrop: (value: PreviewBackdrop) => void; backdropDisabled: boolean;
  disabled: boolean;
}) {
  const picker = useId();
  const backdropLabel = useId();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [assetsOpen, setAssetsOpen] = useState<boolean>();
  const [newImageFit, setNewImageFit] = useState<BackgroundFit>('cover');
  const assetButton = useRef<HTMLButtonElement>(null);
  const preview = draft ?? background;
  const photo = background.kind === 'image' ? background : undefined;
  const fit = photo?.fit ?? newImageFit;
  const kind = selectingImage ? 'image' : preview.kind;
  const setColor = (color: string) => {
    onInvalidHex(undefined);
    onDraft({ kind: 'solid', color });
  };

  return <div className={s.controlSection}>
    <div className={s.previewBackgrounds}>
      <div id={backdropLabel}>{t('background-remover.previewBackground')}</div>
      <div className={s.palette} role="group" aria-labelledby={backdropLabel}>
        {previewBackdrops.map(([value, key]) => <Tooltip key={value} content={t(key)}>
          <IconButton size="compact" label={t(key)} className={s.paletteButton} data-background={value} variant="ghost"
            aria-pressed={backdrop === value} disabled={backdropDisabled} onClick={() => onBackdrop(value)}>
            {value.endsWith('checker') ? <CheckerboardIcon size={14} aria-hidden /> : null}
          </IconButton>
        </Tooltip>)}
      </div>
    </div>
    <SegmentedControl<BackgroundKind> label={t('background-remover.background')} value={kind} disabled={disabled}
      density="compact" layout="fill"
      items={backgrounds.map(([value, key]) => ({ value, label: t(key) }))}
      onValueChange={value => {
        setPickerOpen(false);
        onKind(value);
      }} />
    {kind === 'solid' && preview.kind === 'solid' && <>
      <div className={s.palette} role="group" aria-label={t('background-remover.solid')}>
        {presets.map(color => <Tooltip key={color} content={color}>
          <IconButton label={color} size="compact" variant="ghost" className={s.paletteButton} style={{ backgroundColor: color }}
            disabled={disabled} aria-pressed={preview.color.toUpperCase() === color} onClick={() => setColor(color)} children={null} />
        </Tooltip>)}
      </div>
      <div className={s.customColor}>
        <TextField label="HEX" value={invalidHex ?? preview.color.toUpperCase()} disabled={disabled}
          maxLength={7} spellCheck={false} autoComplete="off" autoCapitalize="off" placeholder="#RRGGBB"
          error={invalidHex !== undefined ? t('background-remover.colorHex') : undefined}
          onChange={color => { if (hex.test(color)) setColor(color); else onInvalidHex(color); }} />
        <Tooltip content={t('background-remover.chooseColor')}>
          <IconButton label={t('background-remover.chooseColor')} className={s.colorPickerToggle} variant="ghost" size="sm" disabled={disabled}
            aria-expanded={pickerOpen} aria-controls={picker} onClick={() => setPickerOpen(open => !open)}>
            <EyedropperIcon size={17} aria-hidden />
          </IconButton>
        </Tooltip>
      </div>
      <div id={picker} hidden={!pickerOpen} inert={disabled || undefined}>
        {pickerOpen && <HexColorPicker color={preview.color} label={t('background-remover.chooseColor')} onChange={setColor} />}
      </div>
    </>}
    {kind === 'blur' && preview.kind === 'blur' && <SliderField label={t('background-remover.blurAmount')} value={preview.radius}
      min={1} max={80} unit=" px" disabled={disabled} accent="lavender" onValueChange={radius => onDraft({ kind: 'blur', radius })} />}
    {kind === 'image' && <>
      <FileDropzone label={t(photo ? 'background-remover.replace' : 'background-remover.openBackground')}
        appearance="condensed" accent="lavender" accept={imageAccept} disabled={disabled}
        issueMessages={{ type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.tooManyFiles') }}
        onFilesReceived={([file]) => { if (file) onImage(file, fit); }} />
      {photo && <span className={s.backgroundFile} title={photo.file.name}>{photo.file.name}</span>}
      <Button ref={assetButton} variant="ghost" size="sm" className={s.assetButton} aria-haspopup="dialog"
        disabled={disabled} onClick={() => setAssetsOpen(true)}>
        <ImagesIcon size={17} aria-hidden />{t('background-remover.featuredAssets')}<CaretRightIcon size={14} className={s.assetChevron} aria-hidden />
      </Button>
      <SegmentedControl<BackgroundFit> label={t('background-remover.imageFit')} value={fit} disabled={disabled}
        density="compact" layout="fill"
        items={[{ value: 'cover', label: t('background-remover.cover') }, { value: 'contain', label: t('background-remover.contain') }]}
        onValueChange={value => { if (photo) onFit(value); else setNewImageFit(value); }} />
      {assetsOpen !== undefined && <Suspense fallback={null}>
        <CreativeAssetPicker open={assetsOpen} onOpenChange={setAssetsOpen} locale={locale} target="canvas"
          accept={imageAccept} finalFocus={() => assetButton.current}
          onSelect={asset => onImage(asset, fit)} onImport={file => onImage(file, fit)} />
      </Suspense>}
    </>}
    {(draft || invalidHex !== undefined) && <ApplyActions t={t} disabled={disabled || invalidHex !== undefined || !draft}
      apply={onApply} cancel={onCancel} />}
  </div>;
}
