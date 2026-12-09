import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { PackageIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { avatarSizes, packSizes, shapes, type AvatarShape } from './avatar';
import { avatarShapeLabels } from './AvatarSettings';
import s from './AvatarCropper.module.scss';

const presetLabels = { standard: 'avatar-cropper.standard', small: 'avatar-cropper.small', large: 'avatar-cropper.large' } as const;
const packPresets = Object.keys(presetLabels) as (keyof typeof presetLabels)[];
const toggle = <T,>(items: readonly T[], value: T, checked: boolean) =>
  checked ? [...items, value] : items.filter(item => item !== value);

export function AvatarPack({ t, disabled, download }: {
  t: Translate; disabled: boolean; download: (shapes: readonly AvatarShape[], sizes: readonly number[]) => void;
}) {
  const [selectedShapes, setShapes] = useState<readonly AvatarShape[]>(['square', 'circle']);
  const [sizes, setSizes] = useState<readonly number[]>(packSizes.standard);
  const [open, setOpen] = useState(false);
  const preset = packPresets.find(key => {
    const items: readonly number[] = packSizes[key];
    return items.length === sizes.length && sizes.every(size => items.includes(size));
  });
  const count = selectedShapes.length * sizes.length;
  return <Popover.Root open={open} onOpenChange={setOpen}>
    <Popover.Trigger render={<Button type="button" size="sm" variant="secondary" disabled={disabled} aria-label={t('avatar-cropper.exportSettings')}>
      <PackageIcon size={18} aria-hidden />{t('avatar-cropper.exportPack')}
    </Button>} />
    <Popover.Portal>
      <Popover.Positioner className={s.positioner} align="end" collisionPadding={12} sideOffset={8}>
        <Popover.Popup className={s.popup}>
          <Popover.Title render={<h2 />}>{t('avatar-cropper.exportSettings')}</Popover.Title>
          <div className={s.checks} role="group" aria-label={t('avatar-cropper.packShapes')}>
            {shapes.map(shape => <CheckboxField key={shape} label={t(avatarShapeLabels[shape])}
              checked={selectedShapes.includes(shape)} onCheckedChange={checked => setShapes(current => toggle(current, shape, checked))} />)}
          </div>
          <SegmentedControl label={t('avatar-cropper.packPresets')} density="compact" layout="fill" value={preset ?? ''}
            items={packPresets.map(value => ({ value, label: t(presetLabels[value]) }))}
            onValueChange={value => { if (value) setSizes(packSizes[value]); }} />
          <div className={s.checks} role="group" aria-label={t('avatar-cropper.packSizes')}>
            {avatarSizes.map(size => <CheckboxField key={size} label={String(size)}
              checked={sizes.includes(size)} onCheckedChange={checked => setSizes(current => toggle(current, size, checked))} />)}
          </div>
          <p className={s.summary} aria-live="polite">
            {t('avatar-cropper.shapeCount', { count: selectedShapes.length })} · {t('avatar-cropper.sizeCount', { count: sizes.length })} · {t('avatar-cropper.fileCount', { count })}
          </p>
          <Button variant="primary" disabled={disabled || count === 0} onClick={() => {
            setOpen(false);
            download(selectedShapes, sizes);
          }}>{t(count < 2 ? 'avatar-cropper.export' : 'avatar-cropper.downloadZip')}</Button>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
