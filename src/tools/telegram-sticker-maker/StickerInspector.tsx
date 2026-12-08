import type { ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ArrowCounterClockwiseIcon, LightningIcon, MagicWandIcon, SparkleIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import { Tooltip } from '../../ui/Tooltip';
import { defaultStickerTarget, stickerTargets } from './spec';
import { selectedRange, videoRates } from './animation-spec';
import { ClipRangeFields } from './ClipRangeFields';
import { type StickerField, type StickerFields, type StickerScope } from './settings';
import { mediaKey, type StickerSession, type StickerView } from './session';
import type { Translate } from '../../i18n/runtime';
import s from './TelegramStickerMaker.module.scss';

function ColorField({ label, value, change, commit, inlineLabel }: {
  label: string; value: string; change: (value: string) => void; commit: () => void; inlineLabel: string;
}) {
  return <div className={s.inlineColor}>
    <span>{inlineLabel}</span>
    <Popover.Root onOpenChange={open => { if (!open) commit(); }}>
      <Popover.Trigger render={<Button variant="secondary" size="compact" className={s.colorField} aria-label={label}>
        <span className={s.colorSample} style={{ backgroundColor: value }} />
        <span className={s.hex}>{value.toUpperCase()}</span>
      </Button>} />
      <Popover.Portal>
        <Popover.Positioner className={s.colorPositioner} align="end" sideOffset={6} collisionPadding={12}>
          <Popover.Popup className={s.colorPopover} aria-label={label}>
            <div onPointerUp={commit} onKeyUp={commit}>
              <HexColorPicker color={value} onChange={change} label={label} />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  </div>;
}

type InspectorProps = { view: StickerView; scope: StickerScope; session: StickerSession; t: Translate };

function fieldOverrides({ view, scope, session, t }: InspectorProps) {
  return (field: StickerField, label: string, control: ReactNode) => {
    const overridden = scope === 'current' && !!view.current && Object.hasOwn(view.current.local.fields, field);
    const restore = t('telegram-sticker-maker.restoreField', { name: label });
    return <div className={s.fieldOverride} data-overridden={overridden ? field : undefined}>
      {control}
      {overridden && <Tooltip content={restore}><IconButton size="compact" variant="ghost" className={s.inherit}
        label={restore} onClick={() => session.inherit(field)}><ArrowCounterClockwiseIcon size={16} aria-hidden /></IconButton></Tooltip>}
    </div>;
  };
}

export function StickerEncoding({ view, scope, session, t }: InspectorProps) {
  const { format, quality, bitrate } = scope === 'global' ? view.global : { ...view.global, ...view.current?.local.fields };
  const withOverride = fieldOverrides({ view, scope, session, t });
  const animation = view.workflow === 'animation';
  const label = t(animation ? 'telegram-sticker-maker.bitrate' : 'telegram-sticker-maker.format');
  const qualityLabel = t('telegram-sticker-maker.quality');
  const commit = () => session.commitGesture();
  return <div className={s.fields}>
    {scope === 'global' && <p className={s.hint}>{t('telegram-sticker-maker.globalEncoding')}</p>}
    {animation ? withOverride('bitrate', label, <div className={s.outputField}>
      {bitrate === null && <span>{label}</span>}
      <SegmentedControl label={label} value={bitrate !== null} layout="fill" density="compact" className={s.outputTrack}
        items={[{ value: false, label: t('telegram-sticker-maker.auto') }, { value: true, label: t('telegram-sticker-maker.manual') }]}
        onValueChange={manual => session.setField(scope, 'bitrate', manual ? bitrate ?? 500 : null)} />
      {bitrate !== null && <SliderField label={label} value={bitrate} min={40} max={2400} step={10} unit=" kbps" density="compact"
        onValueChange={value => session.setField(scope, 'bitrate', value, true)} onValueCommitted={commit} />}
    </div>) : <>
      {withOverride('format', label, <div className={s.outputField}>
        <span>{label}</span>
        <SegmentedControl<StickerFields['format']> label={label} value={format} layout="fill" density="compact" className={s.outputTrack}
          items={[{ value: 'auto', label: t('telegram-sticker-maker.auto') }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' }]}
          onValueChange={value => session.setField(scope, 'format', value)} />
      </div>)}
      {format === 'webp' && withOverride('quality', qualityLabel,
        <SliderField label={qualityLabel} value={Math.round(quality * 100)} unit="%"
          onValueChange={percent => session.setField(scope, 'quality', percent / 100, true)} onValueCommitted={commit} />)}
    </>}
  </div>;
}

const removalTools = [
  { model: 'u2netp', label: 'telegram-sticker-maker.quickRemoval', Icon: LightningIcon },
  { model: 'birefnet', label: 'telegram-sticker-maker.detailedRemoval', Icon: SparkleIcon },
] as const;

export function StickerRemovalTools({ view, scope, session, t }: InspectorProps) {
  const item = view.current!;
  const model = scope === 'global' ? view.global.model : item.local.fields.model ?? view.global.model;
  const label = t('telegram-sticker-maker.removal');
  const withOverride = fieldOverrides({ view, scope, session, t });
  const removeLabel = t('telegram-sticker-maker.forceRemoval');
  return <div className={s.removalTools}>
    {withOverride('model', label, <div className={s.modelChoices} role="group" aria-label={label}>
      {removalTools.map(({ model: choice, label: modelLabel, Icon }) => {
        const label = t(modelLabel);
        const selected = model === choice;
        return <Tooltip key={choice} content={label}>
          <IconButton size="compact" variant="ghost" label={label} aria-pressed={selected}
            onClick={() => session.setField(scope, 'model', selected ? 'original' : choice)}>
            <Icon size={18} aria-hidden />
          </IconButton>
        </Tooltip>;
      })}
    </div>)}
    {scope === 'current' && <Tooltip content={removeLabel}>
      <IconButton size="compact" variant="ghost" label={removeLabel}
        disabled={!item.source || item.state === 'queued' || item.state === 'processing'} onClick={() => session.rerun(item.id)}>
        <MagicWandIcon size={18} aria-hidden />
      </IconButton>
    </Tooltip>}
  </div>;
}

export function StickerInspector({ view, scope, session, t }: InspectorProps) {
  const animating = view.workflow === 'animation';
  const item = view.current!;
  const { global, target } = view;
  const fields = scope === 'global' ? global : { ...global, ...item.local.fields };
  const geometry = item.local.geometry;
  const duration = item.media?.duration;
  const range = duration === undefined ? undefined : selectedRange(duration, geometry.range);
  const factor = stickerTargets[target].edge / stickerTargets[defaultStickerTarget].edge;
  const commit = () => session.commitGesture();
  const set = <K extends StickerField>(field: K, value: StickerFields[K], live = false) => session.setField(scope, field, value, live);
  const pixels = (n: number) => Math.round(n * factor);
  const withOverride = fieldOverrides({ view, scope, session, t });
  const switchField = (field: 'autoTrim' | 'outlineEnabled' | 'shadowEnabled', label: string) => withOverride(field, label,
    <SwitchField label={label} checked={fields[field]} onCheckedChange={value => set(field, value)} />);
  const numeric = (field: 'padding' | 'outlineWidth' | 'shadowOpacity' | 'speed', label: string,
    { min, max, step, scale = 1, unit }: { min?: number; max?: number; step?: number; scale?: number; unit?: string }) =>
    withOverride(field, label, <SliderField label={label} min={min} max={max} step={step} density="compact"
      value={field === 'speed' ? fields.speed : Math.round(fields[field] * scale)} unit={unit}
      onValueChange={value => set(field, value / scale, true)} onValueCommitted={commit} />);
  const canvas = t('telegram-sticker-maker.canvas');
  const fps = t('telegram-sticker-maker.frameRate');
  const speed = t('telegram-sticker-maker.speed');
  const animationLabel = t('telegram-sticker-maker.animation');
  const outlineLabel = t('telegram-sticker-maker.outline');
  const outlineColor = t('telegram-sticker-maker.outlineColor');
  const shadowLabel = t('telegram-sticker-maker.shadow');
  const compositionLabel = t('telegram-sticker-maker.composition');
  const ratio = target === 'sticker' && withOverride('square', canvas,
    <SegmentedControl label={canvas} layout="fill" density="compact" value={fields.square}
      items={[{ value: false, label: t('telegram-sticker-maker.autoRatio') }, { value: true, label: t('telegram-sticker-maker.square') }]}
      onValueChange={square => set('square', square)} />);
  const composition = <>
    {ratio}
    {switchField('autoTrim', t('telegram-sticker-maker.trim'))}
    {numeric('padding', t('telegram-sticker-maker.padding'), { max: 20, scale: 100, unit: '%' })}
  </>;
  const outline = <>
    {switchField('outlineEnabled', outlineLabel)}
    {fields.outlineEnabled && <>
      {numeric('outlineWidth', t('telegram-sticker-maker.width'), { max: pixels(26), scale: factor, unit: ' px' })}
      {withOverride('outlineColor', outlineColor, <ColorField label={outlineColor} value={fields.outlineColor}
        inlineLabel={t('telegram-sticker-maker.color')}
        change={value => set('outlineColor', value, true)} commit={commit} />)}
    </>}
  </>;
  const shadow = <>
    {switchField('shadowEnabled', shadowLabel)}
    {fields.shadowEnabled && numeric('shadowOpacity', t('telegram-sticker-maker.opacity'), { scale: 100, unit: '%' })}
  </>;

  return <div className={s.flatInspector}>
    {animating && <section aria-label={animationLabel}>
      <h3>{animationLabel}</h3>
      {scope === 'current' && duration !== undefined && range && <ClipRangeFields key={mediaKey(item)} t={t} range={range}
        duration={duration} changeRange={next => session.setRange(item.id, next.start === 0 && next.end === duration ? undefined : next)} />}
      {numeric('speed', speed, { min: .25, max: 4, step: .05, unit: '×' })}
      {withOverride('fps', fps, <div className={s.outputField}>
        <span>{fps}</span>
        <SegmentedControl label={fps} value={fields.fps} density="compact" layout="fill"
          items={videoRates.map(value => ({ value, label: value + ' FPS' }))}
          onValueChange={value => set('fps', value)} />
      </div>)}
    </section>}
    <section aria-label={outlineLabel}>{outline}</section>
    <section aria-label={shadowLabel}>{shadow}</section>
    <section aria-label={compositionLabel}>
      <h3>{compositionLabel}</h3>
      {composition}
    </section>
  </div>;
}
