import { useAvifSupport } from '../image/use-avif-support';
import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { ComboboxField } from '../../ui/ComboboxField';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { TextField } from '../../ui/TextField';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import { validFilenameLabel } from '../file-naming';
import {
  avatarSizes, maxAvatarSize, normalizedAngle, quickSizes, shapes,
  type AvatarStyle, type Framing,
} from './avatar';
import { platformSizes, type AvatarPlatform } from './platform-sizes';
import s from './AvatarCropper.module.scss';

export const formatNames = { png: 'PNG', webp: 'WebP', jpeg: 'JPEG', avif: 'AVIF' } as const;
const formats = ['png', 'webp', 'jpeg', 'avif'] as const;
export const avatarShapeLabels = { square: 'avatar-cropper.square', rounded: 'avatar-cropper.rounded', circle: 'avatar-cropper.circle' } as const;

function AvatarColor({ label, color, onChange }: { label: string; color: string; onChange: (color: string) => void }) {
  return <div className={s.colorRow}>
    <span>{label}</span>
    <Popover.Root>
      <Popover.Trigger render={<Button size="compact" variant="secondary" aria-label={label}>
        <span className={s.swatch} style={{ backgroundColor: color }} aria-hidden />{color.toUpperCase()}
      </Button>} />
      <Popover.Portal>
        <Popover.Positioner className={s.positioner} align="end" collisionPadding={12} sideOffset={6}>
          <Popover.Popup className={`${s.popup} ${s.colorPopup}`} aria-label={label}>
            <HexColorPicker color={color} onChange={onChange} label={label} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  </div>;
}

function FramingField({ label, value, commit }: { label: string; value: number; commit: (value: number) => void }) {
  const [draft, setDraft] = useState<string>();
  const finish = () => {
    if (draft === undefined) return;
    const next = Number(draft.trim());
    if (draft.trim() && Number.isFinite(next)) commit(next);
    setDraft(undefined);
  };
  return <TextField label={label} inputMode="decimal" value={draft ?? String(Number(value.toFixed(2)))}
    onChange={setDraft} onBlur={finish}
    onKeyDown={event => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === 'Enter') { event.preventDefault(); finish(); }
      if (event.key === 'Escape' && draft !== undefined) { event.stopPropagation(); setDraft(undefined); }
    }} />;
}

export function AvatarSettings({
  advanced, style, changeStyle, framing, changeFraming, size, platform, sizeDraft, invalidSize, chooseSize, editSize,
  filename, setFilename, t,
}: {
  advanced: boolean; style: AvatarStyle; changeStyle: (patch: Partial<AvatarStyle>) => void;
  framing: Framing; changeFraming: (patch: Partial<Framing>) => void;
  size: number; platform?: AvatarPlatform; sizeDraft: string | undefined; invalidSize: boolean;
  chooseSize: (value: number, platform?: AvatarPlatform) => void;
  editSize: (value: string) => void; filename: string; setFilename: (value: string) => void; t: Translate;
}) {
  const avif = useAvifSupport();
  const sizes = advanced ? avatarSizes : quickSizes;
  return <>
    <section className={s.section} aria-label={t('avatar-cropper.shape')}>
      <h2>{t('avatar-cropper.shape')}</h2>
      <SegmentedControl label={t('avatar-cropper.shape')} value={style.shape} layout="fill" density="compact"
        items={shapes.map(value => ({ value, label: t(avatarShapeLabels[value]) }))}
        onValueChange={shape => changeStyle({ shape })} />
      {advanced && style.shape === 'rounded' && <SliderField label={t('avatar-cropper.rounding')} unit="%" min={0} max={50}
        density="compact" value={style.rounding} onValueChange={rounding => changeStyle({ rounding })} />}
    </section>
    <section className={s.section} aria-label={t('avatar-cropper.sizes')}>
      <h2>{t('avatar-cropper.sizes')}</h2>
      <div className={s.presets} role="group" aria-label={t('avatar-cropper.sizes')}>
        {sizes.map(value => <Button key={value} size="compact" variant="secondary" aria-pressed={!invalidSize && value === size}
          onClick={() => chooseSize(value)}>{value}</Button>)}
      </div>
      {advanced && <>
        <TextField inputMode="numeric" label={t('avatar-cropper.size')} value={sizeDraft ?? String(size)} onChange={editSize}
          error={invalidSize ? t('avatar-cropper.sizeError', { max: maxAvatarSize }) : undefined} />
        <ComboboxField label={t('avatar-cropper.platform')} value={platform ?? ''} placeholder={t('avatar-cropper.choosePlatform')}
          searchLabel={t('avatar-cropper.searchPlatforms')} clearLabel={t('avatar-cropper.clearSearch')}
          emptyLabel={t('avatar-cropper.noPlatforms')}
          options={platformSizes.map(({ id, name, size }) => ({ value: id, label: `${t(name)} · ${size} × ${size}` }))}
          onValueChange={id => {
            const preset = platformSizes.find(option => option.id === id);
            if (preset) chooseSize(preset.size, preset.id);
          }} />
      </>}
    </section>
    {advanced && <>
      <section className={s.section} aria-label={t('avatar-cropper.composition')}>
        <h2>{t('avatar-cropper.composition')}</h2>
        <SegmentedControl label={t('avatar-cropper.composition')} value={framing.composition} layout="fill" density="compact"
          items={[
            { value: 'cover', label: t('avatar-cropper.cover') },
            { value: 'padding', label: t('avatar-cropper.padding') },
          ]} onValueChange={composition => changeFraming({ composition })} />
        <div className={s.fieldPair}>
          <FramingField label={`${t('avatar-cropper.horizontal')} (%)`} value={framing.x * 100}
            commit={value => changeFraming({ x: value / 100 })} />
          <FramingField label={`${t('avatar-cropper.vertical')} (%)`} value={framing.y * 100}
            commit={value => changeFraming({ y: value / 100 })} />
          <FramingField label={`${t('avatar-cropper.zoom')} (%)`} value={framing.scale * 100}
            commit={value => changeFraming({ scale: value / 100 })} />
          <FramingField label={`${t('avatar-cropper.angle')} (°)`} value={framing.angle}
            commit={value => changeFraming({ angle: normalizedAngle(value) })} />
        </div>
        <SwitchField label={t('avatar-cropper.border')} checked={style.border} onCheckedChange={border => changeStyle({ border })} />
        {style.border && <>
          <SliderField label={t('avatar-cropper.borderWidth')} unit="%" min={.5} max={20} step={.5} density="compact"
            value={style.borderWidth} onValueChange={borderWidth => changeStyle({ borderWidth })} />
          <AvatarColor label={t('avatar-cropper.borderColor')} color={style.borderColor} onChange={borderColor => changeStyle({ borderColor })} />
        </>}
        {style.format !== 'jpeg' && <SegmentedControl label={t('avatar-cropper.background')} value={style.solid} layout="fill" density="compact"
          items={[{ value: false, label: t('avatar-cropper.transparent') }, { value: true, label: t('avatar-cropper.solid') }]}
          onValueChange={solid => changeStyle({ solid })} />}
        {(style.solid || style.format === 'jpeg') && <AvatarColor
          label={t(style.format === 'jpeg' ? 'avatar-cropper.jpegBackground' : 'avatar-cropper.backgroundColor')}
          color={style.background} onChange={background => changeStyle({ background })} />}
      </section>
      <section className={s.section} aria-label={t('avatar-cropper.format')}>
        <h2>{t('avatar-cropper.format')}</h2>
        <SegmentedControl label={t('avatar-cropper.format')} value={style.format} density="compact" layout="fill"
          items={formats.filter(value => value !== 'avif' || avif).map(value => ({ value, label: formatNames[value] }))} onValueChange={format => changeStyle({ format })} />
        {style.format !== 'png' && <SliderField label={t('avatar-cropper.quality')} unit="%" min={1} max={100} density="compact"
          value={style.quality} onValueChange={quality => changeStyle({ quality })} />}
        <TextField label={t('avatar-cropper.filename')} placeholder="avatar" value={filename} onChange={setFilename}
          error={!validFilenameLabel(filename) ? t('avatar-cropper.filenameError') : undefined} />
      </section>
    </>}
  </>;
}
