import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { XIcon } from '@phosphor-icons/react';
import motion from '../../styles/motion.module.scss';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import { canEncodeRange, outputDuration, selectedRange } from './animation-spec';
import { seconds } from './animation-time';
import { ClipRangeFields } from './ClipRangeFields';
import { AnimationWorkbench } from './AnimationWorkbench';
import { mediaKey, type StickerItem, type StickerSession, type StickerView } from './session';
import s from './TelegramStickerMaker.module.scss';

export function needsClip(item?: StickerItem) {
  return !!item?.media && (item.issue === 'rangeLong' || item.issue === 'rangeShort');
}

export function StickerClipDialog({ item, view, session, t, close, onUse }: {
  item?: StickerItem; view: StickerView; session: StickerSession; t: Translate;
  close: () => void; onUse?: () => void;
}) {
  return <Dialog.Root open={!!item} onOpenChange={open => { if (!open) close(); }}>
    <Dialog.Portal>
      <Dialog.Backdrop className={[s.collectionBackdrop, motion.backdrop].join(' ')} />
      <Dialog.Popup className={[s.collectionDialog, s.clipDialog, motion.dialog].join(' ')}>
        <header className={s.collectionBar}>
          <Dialog.Title>{t('telegram-sticker-maker.chooseClip')}</Dialog.Title>
          <Dialog.Close render={<IconButton variant="ghost" size="compact" label={t('telegram-sticker-maker.closeClip')}>
            <XIcon size={20} aria-hidden />
          </IconButton>} />
        </header>
        <div className={s.collectionScroll}>
          {item && <QuickClipEditor key={mediaKey(item)} item={item} view={view} session={session}
            t={t} onCancel={close} onUse={() => { close(); onUse?.(); }} />}
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function QuickClipEditor({ item, view, session, t, onCancel, onUse }: {
  item: StickerItem; view: StickerView; session: StickerSession; t: Translate;
  onCancel: () => void; onUse?: () => void;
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
  return <div className={s.quickWorkspace} data-clip-editor>
    <AnimationWorkbench item={item} view={view} session={session} t={t} advanced={false}
      draft={{ range, speed, changeRange }} />
    <aside className={s.quickResult} aria-label={t('telegram-sticker-maker.chooseClip')}>
      <strong className={s.filename}>{item.file.name}</strong>
      <ClipRangeFields t={t} range={range} duration={duration} changeRange={changeRange} />
      <SliderField label={t('telegram-sticker-maker.speed')} min={.25} max={4} step={.05}
        unit="×" value={speed} onValueChange={setSpeed} />
      <span className={s.hint} data-clip-length={outputDuration(range, speed)}>
        {t('telegram-sticker-maker.outputDuration', { seconds: seconds(outputDuration(range, speed)) })}
      </span>
      <Button className={s.fullClip} size="compact" variant="ghost" onClick={() => changeRange({ start: 0, end: duration })}>
        {t('telegram-sticker-maker.fullLength')}
      </Button>
      {issue && <p className={s.warningStatus} role="status" data-clip-issue={issue}>{t(`telegram-sticker-maker.${issue}`)}</p>}
      <div className={s.clipActions}>
        <Button size="sm" variant="primary" disabled={!!issue} onClick={() => {
          session.setRange(item.id, range.start === 0 && range.end === duration ? undefined : range, speed);
          onUse?.();
        }}>{t('telegram-sticker-maker.useRange')}</Button>
        <Button size="sm" variant="secondary" onClick={onCancel}>{t('telegram-sticker-maker.cancelAction')}</Button>
      </div>
    </aside>
  </div>;
}
