import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ArrowsClockwiseIcon, FlipHorizontalIcon, FlipVerticalIcon, ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import { Button } from '../../ui/Button';
import { Accordion } from '../../ui/Disclosure';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import { rotate } from '../background-remover/composition';
import { stickerTargets, type StickerComposition, type StickerEncoding, type StickerSettings } from './spec';
import type { StickerSession, StickerView } from './session';
import type { Translate } from '../../i18n/runtime';
import s from './TelegramStickerMaker.module.scss';

const sections = ['removal', 'composition', 'appearance', 'encoding', 'fine'] as const;
type Section = typeof sections[number];
const modelOptions = ['original', 'u2netp', 'birefnet'] as const;
const modelLabels = { original: 'telegram-sticker-maker.original', u2netp: 'telegram-sticker-maker.quickRemoval', birefnet: 'telegram-sticker-maker.detailedRemoval' } as const;

function ColorField({ label, value, change, commit }: {
  label: string; value: string; change: (value: string) => void; commit: () => void;
}) {
  return <Popover.Root onOpenChange={open => { if (!open) commit(); }}>
    <Popover.Trigger render={<Button variant="secondary" size="sm" className={s.colorField} aria-label={label}>
      <span className={s.colorSample} style={{ backgroundColor: value }} />{label}<span className={s.hex}>{value.toUpperCase()}</span>
    </Button>} />
    <Popover.Portal>
      <Popover.Positioner className={s.colorPositioner} sideOffset={6} collisionPadding={12}>
        <Popover.Popup className={s.colorPopover} aria-label={label}>
          <div onPointerUp={commit} onKeyUp={commit}>
            <HexColorPicker color={value} onChange={change} label={label} />
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

export function StickerInspector({ view, session, t, cropping, toggleCrop }: {
  view: StickerView; session: StickerSession; t: Translate; cropping: boolean; toggleCrop: () => void;
}) {
  const [expanded, setExpanded] = useState<Section[]>(() =>
    view.workflow === 'photo' ? ['removal', 'composition', 'appearance'] : ['composition', 'appearance']);
  const { settings } = view;
  const { composition, target, encoding, removal } = settings;
  const { outline, shadow } = composition;
  const factor = stickerTargets[target].edge / stickerTargets.sticker.edge;
  const update = (patch: Partial<StickerSettings>, live = false) => session.update({ ...settings, ...patch }, live);
  const patchComposition = (patch: Partial<StickerComposition>, live = false) =>
    update({ composition: { ...composition, ...patch } }, live);
  const patchOutline = (patch: Partial<StickerComposition['outline']>, live = false) =>
    patchComposition({ outline: { ...outline, ...patch } }, live);
  const patchShadow = (patch: Partial<StickerComposition['shadow']>, live = false) =>
    patchComposition({ shadow: { ...shadow, ...patch } }, live);
  const commit = () => session.commitGesture();
  const quality = encoding.format === 'webp' ? encoding.quality : undefined;
  const pixelMax = (limit: number) => Math.round(limit * factor);
  const pixels = (value: number) => Math.round(value * factor);
  const rotateBy = (direction: -1 | 1) => {
    const rotated = rotate(composition, direction);
    patchComposition({ turns: rotated.turns, flipX: rotated.flipX, flipY: rotated.flipY });
  };
  return <Accordion<Section> label={t('telegram-sticker-maker.settings')} value={expanded} onValueChange={setExpanded} multiple items={[
    { value: 'removal', title: t('telegram-sticker-maker.removal'), content: <div className={s.fields}>
      <SelectField label={t('telegram-sticker-maker.model')} value={removal.model} options={modelOptions.map(value => ({ value, label: t(modelLabels[value]) }))}
        onValueChange={value => { if (value && value !== removal.model) update({ removal: { model: value as typeof removal.model } }); }} />
      {removal.model !== 'original' && <Button size="sm" disabled={!!view.progress} onClick={() => session.rerun()}>{t('telegram-sticker-maker.rerun')}</Button>}
    </div> },
    { value: 'composition', title: t('telegram-sticker-maker.composition'), content: <div className={s.fields}>
      <SwitchField label={t('telegram-sticker-maker.trim')} checked={composition.autoTrim} onCheckedChange={autoTrim => patchComposition({ autoTrim })} />
      {target === 'sticker' && <SegmentedControl label={t('telegram-sticker-maker.canvas')} layout="fill" density="compact" value={composition.square}
        items={[{ value: false, label: t('telegram-sticker-maker.autoRatio') }, { value: true, label: t('telegram-sticker-maker.square') }]}
        onValueChange={square => { if (square !== composition.square) patchComposition({ square }); }} />}
      <SliderField label={t('telegram-sticker-maker.padding')} max={30} value={Math.round(composition.padding * 100)} unit="%"
        onValueChange={value => patchComposition({ padding: value / 100 }, true)} onValueCommitted={commit} />
      <SliderField label={t('telegram-sticker-maker.positionX')} value={Math.round(composition.position.x * 100)} unit="%"
        onValueChange={value => patchComposition({ position: { ...composition.position, x: value / 100 } }, true)} onValueCommitted={commit} />
      <SliderField label={t('telegram-sticker-maker.positionY')} value={Math.round(composition.position.y * 100)} unit="%"
        onValueChange={value => patchComposition({ position: { ...composition.position, y: value / 100 } }, true)} onValueCommitted={commit} />
      <div className={s.transformButtons}>
        <Button size="sm" onClick={() => rotateBy(-1)}><ArrowCounterClockwiseIcon size={16} aria-hidden />{t('telegram-sticker-maker.rotateLeft')}</Button>
        <Button size="sm" onClick={() => rotateBy(1)}><ArrowsClockwiseIcon size={16} aria-hidden />{t('telegram-sticker-maker.rotateRight')}</Button>
        <Button size="sm" aria-pressed={composition.flipX} onClick={() => patchComposition({ flipX: !composition.flipX })}>
          <FlipHorizontalIcon size={16} aria-hidden />{t('telegram-sticker-maker.flipX')}</Button>
        <Button size="sm" aria-pressed={composition.flipY} onClick={() => patchComposition({ flipY: !composition.flipY })}>
          <FlipVerticalIcon size={16} aria-hidden />{t('telegram-sticker-maker.flipY')}</Button>
      </div>
      <div className={s.transformButtons}>
        <Button size="sm" aria-pressed={cropping} onClick={toggleCrop}>{t(cropping ? 'telegram-sticker-maker.finishCrop' : 'telegram-sticker-maker.crop')}</Button>
        {composition.crop && <Button size="sm" onClick={() => patchComposition({ crop: undefined })}>{t('telegram-sticker-maker.fullCrop')}</Button>}
      </div>
    </div> },
    { value: 'appearance', title: t('telegram-sticker-maker.appearance'), content: <div className={s.fields}>
      <SwitchField label={t('telegram-sticker-maker.outline')} checked={outline.enabled} onCheckedChange={enabled => patchOutline({ enabled })} />
      {outline.enabled && <>
        <SliderField label={t('telegram-sticker-maker.width')} max={pixelMax(26)} value={pixels(outline.width)} unit=" px"
          onValueChange={width => patchOutline({ width: width / factor }, true)} onValueCommitted={commit} />
        <ColorField label={t('telegram-sticker-maker.outlineColor')} value={outline.color} change={color => patchOutline({ color }, true)} commit={commit} />
      </>}
      <SwitchField label={t('telegram-sticker-maker.shadow')} checked={shadow.enabled} onCheckedChange={enabled => patchShadow({ enabled })} />
      {shadow.enabled && <SliderField label={t('telegram-sticker-maker.opacity')} value={Math.round(shadow.opacity * 100)} unit="%"
        onValueChange={opacity => patchShadow({ opacity: opacity / 100 }, true)} onValueCommitted={commit} />}
    </div> },
    { value: 'encoding', title: t('telegram-sticker-maker.encoding'), content: <div className={s.fields}>
      <SegmentedControl<StickerEncoding['format']> label={t('telegram-sticker-maker.format')} value={encoding.format} layout="fill" density="compact"
        items={[{ value: 'auto', label: t('telegram-sticker-maker.auto') }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' }]}
        onValueChange={format => { if (format !== encoding.format) update({ encoding: { format } }); }} />
      {encoding.format === 'webp' && <>
        <SegmentedControl label={t('telegram-sticker-maker.qualityMode')} value={quality !== undefined} layout="fill" density="compact"
          items={[{ value: false, label: t('telegram-sticker-maker.auto') }, { value: true, label: t('telegram-sticker-maker.manual') }]}
          onValueChange={manual => {
            if (manual !== (quality !== undefined)) update({ encoding: { format: 'webp', quality: manual ? 0.95 : undefined } });
          }} />
        {quality !== undefined && <SliderField label={t('telegram-sticker-maker.quality')} value={Math.round(quality * 100)} unit="%"
          onValueChange={value => update({ encoding: { format: 'webp', quality: value / 100 } }, true)} onValueCommitted={commit} />}
      </>}
    </div> },
    { value: 'fine', title: t('telegram-sticker-maker.fine'), content: <div className={s.fields}>
      <SliderField label={t('telegram-sticker-maker.alpha')} min={1} max={255} value={composition.alphaThreshold} disabled={!composition.autoTrim}
        onValueChange={alphaThreshold => patchComposition({ alphaThreshold }, true)} onValueCommitted={commit} />
      {shadow.enabled && <>
        <ColorField label={t('telegram-sticker-maker.shadowColor')} value={shadow.color} change={color => patchShadow({ color }, true)} commit={commit} />
        <SliderField label={t('telegram-sticker-maker.shadowX')} value={pixels(shadow.x)} min={-pixelMax(28)} max={pixelMax(28)} unit=" px" zeroOrigin
          onValueChange={x => patchShadow({ x: x / factor }, true)} onValueCommitted={commit} />
        <SliderField label={t('telegram-sticker-maker.shadowY')} value={pixels(shadow.y)} min={-pixelMax(28)} max={pixelMax(28)} unit=" px" zeroOrigin
          onValueChange={y => patchShadow({ y: y / factor }, true)} onValueCommitted={commit} />
        <SliderField label={t('telegram-sticker-maker.blur')} value={pixels(shadow.blur)} max={pixelMax(18)} unit=" px"
          onValueChange={blur => patchShadow({ blur: blur / factor }, true)} onValueCommitted={commit} />
      </>}
    </div> },
  ]} />;
}
