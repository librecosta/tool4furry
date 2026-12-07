import { useState } from 'react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import { canEncodeRange, outputDuration, selectedRange } from './animation-spec';
import { seconds } from './animation-time';
import { PreciseRange, rangeText } from './AnimationTimeline';
import { AnimationWorkbench } from './AnimationWorkbench';
import type { StickerItem, StickerSession, StickerView } from './session';
import s from './TelegramStickerMaker.module.scss';

export function needsClip(item?: StickerItem) {
  return !!item?.media && (item.issue === 'rangeLong' || item.issue === 'rangeShort');
}

export function QuickClipEditor({ item, view, session, t, close }: {
  item: StickerItem; view: StickerView; session: StickerSession; t: Translate; close?: () => void;
}) {
  const duration = item.media!.duration;
  const { speed: initialSpeed, fps, bitrate } = { ...view.global, ...item.local.fields };
  const committed = selectedRange(duration, item.local.geometry.range);
  const suggested = needsClip(item)
    ? { start: Math.min(committed.start, Math.max(0, duration - initialSpeed / fps)),
      end: Math.min(duration, item.issue === 'rangeShort' ? committed.start + initialSpeed / fps : committed.start + 3 * initialSpeed) }
    : committed;
  const [range, changeRange] = useState(suggested);
  const [speed, setSpeed] = useState(initialSpeed);
  const issue = canEncodeRange(range, { speed, fps, bitrate }, duration);
  const reset = () => { changeRange(suggested); setSpeed(initialSpeed); };
  const changed = range.start !== suggested.start || range.end !== suggested.end || speed !== initialSpeed;
  return <div className={s.quickWorkspace} data-clip-editor>
    <AnimationWorkbench item={item} view={view} session={session} t={t} advanced={false}
      draft={{ range, speed, changeRange }} />
    <aside className={s.quickResult} aria-label={t('telegram-sticker-maker.chooseClip')}>
      <strong className={s.filename}>{item.file.name}</strong>
      <p className={s.hint} role="status" data-clip-issue={issue}>{t(issue
        ? `telegram-sticker-maker.${issue}` : 'telegram-sticker-maker.clipHint')}</p>
      <div className={s.clipRange}>
        <span>{t('telegram-sticker-maker.selectedRange')}</span>
        <PreciseRange t={t} range={range} duration={duration} changeRange={changeRange} label={rangeText(range)} />
      </div>
      <SliderField label={t('telegram-sticker-maker.speed')} min={.25} max={4} step={.05}
        unit="×" value={speed} onValueChange={setSpeed} />
      <span className={s.hint} data-clip-length={outputDuration(range, speed)}>
        {t('telegram-sticker-maker.outputDuration', { seconds: seconds(outputDuration(range, speed)) })}
      </span>
      <div className={s.actionRow}>
        <Button size="compact" variant="ghost" onClick={() => changeRange({ start: 0, end: duration })}>{t('telegram-sticker-maker.fullLength')}</Button>
        {close ? <Button size="compact" variant="ghost" onClick={close}>{t('telegram-sticker-maker.cancelClip')}</Button>
          : changed && <Button size="compact" variant="ghost" onClick={reset}>{t('telegram-sticker-maker.resetClip')}</Button>}
      </div>
      <Button className={s.quickResultActions} size="sm" variant="primary" disabled={!!issue} onClick={() => {
        session.setRange(item.id, range.start === 0 && range.end === duration ? undefined : range, speed);
        close?.();
      }}>{t('telegram-sticker-maker.useRange')}</Button>
    </aside>
  </div>;
}
