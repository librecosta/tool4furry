import { useState } from 'react';
import { ArrowDownIcon, ArrowSquareOutIcon, FolderOpenIcon, TrashIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { Collapsible } from '../../ui/Disclosure';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { useJob } from '../general/use-job';
import { saveBlob } from '../general/ui';
import { ZipFailure } from '../image-converter/zip';
import { defaultPackName, packBlob, packDefaults, planPack, stickerFilename, type PackOptions } from './pack';
import { RangeEditor } from './AnimationTimeline';
import type { VideoSettings } from './animation-spec';
import { formatBytes } from './preview';
import { downloadSticker } from './StickerCollection';
import { StickerFeedback, stickerStatus } from './StickerFeedback';
import type { StickerItem, StickerSession, StickerView } from './session';
import s from './TelegramStickerMaker.module.scss';

const uploadInstructions = {
  sticker: 'telegram-sticker-maker.uploadSticker', emoji: 'telegram-sticker-maker.uploadEmoji', icon: 'telegram-sticker-maker.uploadIcon',
} as const;
const uploadVideoInstructions = {
  sticker: 'telegram-sticker-maker.uploadVideoSticker', emoji: 'telegram-sticker-maker.uploadVideoEmoji', icon: 'telegram-sticker-maker.uploadVideoIcon',
} as const;

export function StickerDownload({ item, session, t, locale, edit, video }: {
  item: StickerItem; session: StickerSession; t: Translate; locale: Locale; edit?: () => void; video?: VideoSettings;
}) {
  const { output } = item;
  return <div className={s.output}>
    <StickerFeedback item={item} session={session} t={t} locale={locale} />
    {edit && video && item.media && (item.issue === 'rangeLong' || item.issue === 'rangeShort') &&
      <RangeEditor key={item.revision} item={item} session={session} video={video} t={t} quick />}
    {output && <>
      <strong className={s.filename} aria-label={t('telegram-sticker-maker.filename')} title={stickerFilename(item)}>{stickerFilename(item)}</strong>
      <dl className={s.details}>
        <div><dt>{t('telegram-sticker-maker.dimensions')}</dt><dd data-output-dimensions>{output.width} × {output.height} px</dd></div>
        <div><dt>{t('telegram-sticker-maker.format')}</dt><dd data-output-format>
          {output.format === 'webm' ? 'VP9 WebM' : output.format === 'png' ? 'PNG' : 'WebP'}</dd></div>
        {output.format === 'webm' && <>
          <div><dt>{t('telegram-sticker-maker.duration')}</dt><dd data-output-duration>{Number(output.duration.toFixed(3))} s</dd></div>
          <div><dt>{t('telegram-sticker-maker.frameRate')}</dt><dd data-output-fps>{Number(output.fps.toFixed(2))} FPS</dd></div>
        </>}
        <div><dt>{t('telegram-sticker-maker.size')}</dt><dd data-output-bytes={output.bytes} title={String(output.bytes)}>
          {formatBytes(output.bytes, locale)} / {formatBytes(output.byteBudget, locale)}</dd></div>
      </dl>
      <Progress label={t('telegram-sticker-maker.size')} density="compact" value={Math.min(output.bytes, output.byteBudget)}
        max={output.byteBudget} showLabel={false} showValue={false} />
      <InlineAlert tone={output.status === 'ready' ? 'positive' : 'warning'} announce="polite">
        <span data-sticker-status={output.status}>{stickerStatus(item, t)}</span>
      </InlineAlert>
    </>}
    <Button variant="primary" disabled={output?.status !== 'ready'} onClick={() => downloadSticker(session, item.id)}>
      <ArrowDownIcon size={18} aria-hidden />{t('telegram-sticker-maker.download')}
    </Button>
    {edit && <Button onClick={edit} disabled={!(video ? item.media : item.source)}>{t('telegram-sticker-maker.edit')}</Button>}
  </div>;
}

export function StickerItemDetails({ item, session, target, t }: {
  item: StickerItem; session: StickerSession; target: StickerView['target']; t: Translate;
}) {
  const [open, setOpen] = useState(false);
  return <Collapsible label={t('telegram-sticker-maker.itemDetails')} open={open} onOpenChange={setOpen}>
    <div className={s.fields}>
      <TextField label={t('telegram-sticker-maker.filename')} value={item.name}
        placeholder={item.file.name.replace(/\.[^.]+$/, '')} onChange={name => session.details(item.id, { name })} />
      {target !== 'icon' && <TextField label={t('telegram-sticker-maker.emojiLabel')} value={item.emoji}
        hint={t('telegram-sticker-maker.emojiHint')} onChange={emoji => session.details(item.id, { emoji })} />}
    </div>
  </Collapsible>;
}

export function StickerDelivery({ view, session, selected, locale, t, add, remove }: {
  view: StickerView; session: StickerSession; selected: ReadonlySet<number>; locale: Locale; t: Translate;
  add: () => void; remove: (ids: ReadonlySet<number>) => void;
}) {
  const [options, setOptions] = useState(packDefaults);
  const [open, setOpen] = useState(false);
  const [guide, setGuide] = useState(false);
  const job = useJob<{ count: number; skipped: number; name: string }>(locale);
  const [packError, setPackError] = useState<string>();
  const animation = view.workflow === 'animation';
  const ready = view.items.filter(item => item.output?.status === 'ready');
  const picked = ready.filter(item => selected.has(item.id));
  const available = selected.size ? picked : ready;
  const bytes = available.reduce((sum, item) => sum + (item.output?.bytes ?? 0), 0);
  const excluded = (selected.size || view.items.length) - available.length;
  const batch = view.items.length > 1;

  const start = (scope: 'selected' | 'all') => {
    if (job.busy) return;
    const current = session.view;
    const rows = scope === 'selected' ? current.items.filter(item => selected.has(item.id)) : current.items;
    const plan = planPack(rows, current.target, options, current.workflow === 'animation');
    if (!plan.count || !plan.name) return;
    const { count, skipped, name } = plan;
    setPackError(undefined);
    void job.run(async signal => {
      try {
        const blob = await packBlob(plan, signal);
        signal.throwIfAborted();
        saveBlob(blob, name);
        return { count, skipped, name };
      } catch (error) {
        if (!signal.aborted) setPackError(t(error instanceof ZipFailure && error.code === 'budget'
          ? 'telegram-sticker-maker.zipBudget' : 'telegram-sticker-maker.zipFailed'));
        throw error;
      }
    });
  };
  if (!view.items.length && !job.busy) return null;
  return <section className={s.delivery} aria-label={t('telegram-sticker-maker.delivery')}>
    {batch && <div className={s.collectionBar}>
      <div className={s.actionRow}>
        <Button size="sm" variant="ghost" onClick={add}><FolderOpenIcon size={16} aria-hidden />{t('telegram-sticker-maker.add')}</Button>
        <Button size="sm" variant="ghost" disabled={!selected.size} onClick={() => remove(selected)}>
          <TrashIcon size={16} aria-hidden />{t('telegram-sticker-maker.removeSelected')}
        </Button>
      </div>
      <span className={s.hint}>{t('telegram-sticker-maker.deliverableCount', { count: available.length, size: formatBytes(bytes, locale) })}
        {selected.size > 0 && <span> · {t('telegram-sticker-maker.selectedCount', { count: selected.size })}</span>}
      </span>
      <div className={s.actionRow}>
        <Button size="sm" disabled={!ready.length || job.busy} onClick={() => start('all')}>
          {t('telegram-sticker-maker.downloadAll', { count: ready.length })}
        </Button>
        <Button size="sm" variant="primary" disabled={!picked.length || job.busy} onClick={() => start('selected')}>
          <ArrowDownIcon size={16} aria-hidden />{t('telegram-sticker-maker.downloadSelected', { count: picked.length })}
        </Button>
      </div>
    </div>}
    {batch && excluded > 0 && <p className={s.hint}>{t('telegram-sticker-maker.excludedCount', { count: excluded })}</p>}
    {!batch && options.csv && <div className={s.actionRow}>
      <Button size="sm" disabled={!ready.length || job.busy} onClick={() => start('all')}>
        {t('telegram-sticker-maker.downloadWithCsv')}
      </Button>
    </div>}
    {job.busy && <div className={s.collectionJobs}>
      <Progress label={t('telegram-sticker-maker.packing')} density="compact" />
      <Button size="sm" onClick={() => job.invalidate()}>{t('telegram-sticker-maker.cancelZip')}</Button>
    </div>}
    {(packError || job.result) && <InlineAlert tone={packError ? 'warning' : 'positive'} announce="polite">
      {packError ?? (job.result && t('telegram-sticker-maker.downloadedCount', job.result))}
    </InlineAlert>}
    <Collapsible label={t('telegram-sticker-maker.delivery')} open={open} onOpenChange={setOpen}>
      <div className={s.deliveryFields}>
        <SelectField label={t('telegram-sticker-maker.naming')} value={options.naming} options={[
          { value: 'original', label: t('telegram-sticker-maker.keepOriginalName') },
          { value: 'numbered', label: t('telegram-sticker-maker.numbered') },
          { value: 'prefix', label: t('telegram-sticker-maker.prefixNumber') },
        ]} onValueChange={naming => { if (naming) setOptions({ ...options, naming: naming as PackOptions['naming'] }); }} />
        {options.naming === 'prefix' && <TextField label={t('telegram-sticker-maker.prefix')} value={options.prefix}
          onChange={prefix => setOptions({ ...options, prefix })} />}
        <TextField label={t('telegram-sticker-maker.zipName')} value={options.zipName} placeholder={defaultPackName(view.target, animation)}
          onChange={zipName => setOptions({ ...options, zipName })} />
        <CheckboxField label={t('telegram-sticker-maker.includeCsv')} checked={options.csv}
          onCheckedChange={csv => setOptions({ ...options, csv })} />
      </div>
    </Collapsible>
    <Collapsible label={t('telegram-sticker-maker.publishHelp')} open={guide} onOpenChange={setGuide}>
      <div className={s.telegram}>
        <p>{t((animation ? uploadVideoInstructions : uploadInstructions)[view.target])}</p>
        <p>{t('telegram-sticker-maker.unzipHelp')}</p>
        {view.target === 'emoji' && <p>{t('telegram-sticker-maker.premiumHelp')}</p>}
        <a href="https://t.me/Stickers" target="_blank" rel="noopener noreferrer">
          {t('telegram-sticker-maker.bot')} <ArrowSquareOutIcon size={14} aria-hidden />
        </a>
      </div>
    </Collapsible>
  </section>;
}
