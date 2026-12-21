import { motion, useReducedMotion } from 'motion/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { formatBytes } from './preview';
import type { StickerItem, StickerSession } from './session';
import s from './TelegramStickerMaker.module.scss';

const workLabels = {
  decoding: 'telegram-sticker-maker.decoding', composing: 'telegram-sticker-maker.composing', encoding: 'telegram-sticker-maker.encodingStatus', validating: 'telegram-sticker-maker.validating',
} as const;
const issueLabels = {
  heif: 'image.heif',
  animated: 'telegram-sticker-maker.animated',
  staticOnly: 'telegram-sticker-maker.staticOnly',
  mediaDecode: 'telegram-sticker-maker.mediaDecode',
  rangeLong: 'telegram-sticker-maker.rangeLong',
  rangeShort: 'telegram-sticker-maker.rangeShort',
  videoEncode: 'telegram-sticker-maker.videoEncode',
  tooLarge: 'telegram-sticker-maker.tooLarge',
  decodeError: 'telegram-sticker-maker.decodeError',
  foreground: 'telegram-sticker-maker.foreground',
  compositionError: 'telegram-sticker-maker.compositionError',
  inferenceError: 'telegram-sticker-maker.inferenceError',
  encodeError: 'telegram-sticker-maker.encodeError',
  cancelled: 'telegram-sticker-maker.cancelled',
} as const;
export function StickerFeedback({ item: view, session, t, locale }: {
  item: StickerItem; session: StickerSession; t: Translate; locale: string;
}) {
  const reduceMotion = useReducedMotion();
  const progress = view.progress;
  if (view.issue) {
    const retry = canRetry(view);
    return <div className={s.status} data-sticker-status={view.issue}>
      <InlineAlert tone={view.issue === 'cancelled' ? 'info' : 'warning'} announce="polite">{t(issueLabels[view.issue])}</InlineAlert>
      {(retry || view.wasmRetry) && <div className={s.actionRow}>
        {retry && <Button size="sm" onClick={() => session.retry(new Set([view.id]))}>{t('telegram-sticker-maker.retry')}</Button>}
        {view.wasmRetry && <Button size="sm" onClick={() => session.rerun(view.id, true)}>{t('telegram-sticker-maker.wasm')}</Button>}
      </div>}
    </div>;
  }
  if (!progress) return view.state === 'queued'
    ? <p className={s.hint} data-sticker-status="queued">{t('telegram-sticker-maker.queued')}</p> : null;
  const infer = progress.phase === 'segmenting' ? progress.inference : undefined;
  const resource = infer?.progress;
  const preparing = infer?.phase === 'preparing-resources' || infer?.phase === 'initializing-model';
  const labelKey = progress.phase === 'segmenting'
    ? preparing ? 'telegram-sticker-maker.resources' : 'telegram-sticker-maker.segmenting'
    : workLabels[progress.phase];
  const label = t(labelKey);
  return <motion.div className={s.status} data-sticker-status={labelKey.split('.')[1]}
    initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
    <Progress label={label} locale={locale} density="compact" value={resource?.totalBytesRead} max={resource?.totalBytes}
      segments={resource && resource.segments.length > 1 ? resource.segments : undefined}
      description={resource && `${formatBytes(resource.totalBytesRead, locale)} / ${formatBytes(resource.totalBytes, locale)}`} />
    <Button size="sm" onClick={() => session.cancel(new Set([view.id]))}>{t('telegram-sticker-maker.cancel')}</Button>
  </motion.div>;
}


export function canRetry(item: StickerItem) {
  return item.issue === 'cancelled' || item.issue === 'inferenceError' || item.issue === 'encodeError' ||
    item.issue === 'videoEncode' || item.issue === 'compositionError';
}

export function stickerStatus(item: StickerItem, t: Translate, showAdvice = false) {
  if (item.issue) return t(issueLabels[item.issue]);
  if (item.state === 'queued') return t('telegram-sticker-maker.queued');
  if (item.state === 'processing') return t('telegram-sticker-maker.processing');
  if (item.output?.status === 'over-budget') {
    if (!showAdvice) return t('telegram-sticker-maker.overBudget');
    return t(item.output.format === 'webm' ? 'telegram-sticker-maker.overBudgetVideo' : 'telegram-sticker-maker.overBudgetImage');
  }
  if (item.output?.status === 'missing-transparency') {
    return t(showAdvice ? 'telegram-sticker-maker.transparentAdvice' : 'telegram-sticker-maker.transparent');
  }
  return t('telegram-sticker-maker.ready');
}
