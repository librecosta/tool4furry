import { useState, type ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ArrowDownIcon, ArrowSquareOutIcon, CaretDownIcon, CheckCircleIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { Collapsible } from '../../ui/Disclosure';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { LocalError } from '../general/bounds';
import { useJob } from '../general/use-job';
import { saveBlob } from '../general/ui';
import { ZipFailure } from '../image-converter/zip';
import { defaultPackName, packBlob, packDefaults, planPack, stickerFilename, type PackOptions } from './pack';
import { RangeEditor } from './AnimationTimeline';
import type { VideoSettings } from './animation-spec';
import { formatBytes, stickerFormatLabels } from './preview';
import { StickerFeedback, stickerStatus } from './StickerFeedback';
import type { StickerItem, StickerSession, StickerView } from './session';
import s from './TelegramStickerMaker.module.scss';

const uploadInstructions = {
  sticker: 'telegram-sticker-maker.uploadSticker', emoji: 'telegram-sticker-maker.uploadEmoji', icon: 'telegram-sticker-maker.uploadIcon',
} as const;
const uploadVideoInstructions = {
  sticker: 'telegram-sticker-maker.uploadVideoSticker', emoji: 'telegram-sticker-maker.uploadVideoEmoji', icon: 'telegram-sticker-maker.uploadVideoIcon',
} as const;

function OutputDetails({ item, locale, t, summary = false, name = stickerFilename(item) }: {
  item: StickerItem; locale: Locale; t: Translate; summary?: boolean; name?: string;
}) {
  const { output } = item;
  if (!output) return null;
  const status = <span data-sticker-status={output.status}>{stickerStatus(item, t)}</span>;
  return <>
    {!summary && <strong className={s.filename} aria-label={t('telegram-sticker-maker.filename')} title={name}>{name}</strong>}
    <dl className={summary ? s.outputSummary : s.details}>
      <div><dt>{t('telegram-sticker-maker.dimensions')}</dt><dd data-output-dimensions>{output.width} × {output.height} px</dd></div>
      <div><dt>{t('telegram-sticker-maker.format')}</dt><dd data-output-format>
        {output.format === 'webm' ? 'VP9 WebM' : stickerFormatLabels[output.format]}</dd></div>
      {output.format === 'webm' && <>
        <div><dt>{t('telegram-sticker-maker.duration')}</dt><dd data-output-duration>{Number(output.duration.toFixed(3))} s</dd></div>
        <div><dt>{t('telegram-sticker-maker.frameRate')}</dt><dd data-output-fps>{Number(output.fps.toFixed(2))} FPS</dd></div>
      </>}
      <div><dt>{t('telegram-sticker-maker.size')}</dt><dd data-output-bytes={output.bytes} title={String(output.bytes)}>
        {formatBytes(output.bytes, locale)} / {formatBytes(output.byteBudget, locale)}</dd></div>
    </dl>
    <Progress label={t('telegram-sticker-maker.size')} density="compact" value={Math.min(output.bytes, output.byteBudget)}
      max={output.byteBudget} showLabel={false} showValue={false} />
    {output.status === 'ready'
      ? <div className={s.readyStatus} role="status"><CheckCircleIcon size={16} aria-hidden />{status}</div>
      : <InlineAlert tone="warning" announce="polite">{status}</InlineAlert>}
  </>;
}

export function StickerOutputSummary({ item, session, t, locale, children }: {
  item: StickerItem; session: StickerSession; t: Translate; locale: Locale; children: ReactNode;
}) {
  return <div className={s.outputArea} aria-label={t('telegram-sticker-maker.result')}>
    <StickerFeedback item={item} session={session} t={t} locale={locale} />
    <OutputDetails item={item} locale={locale} t={t} summary />
    {children}
  </div>;
}

export function QuickStickerResult({ item, session, t, locale, edit, video, name, children }: {
  item: StickerItem; session: StickerSession; t: Translate; locale: Locale; edit: () => void;
  video?: VideoSettings; name?: string; children: ReactNode;
}) {
  return <aside className={s.quickResult} aria-label={t('telegram-sticker-maker.result')}>
    <StickerFeedback item={item} session={session} t={t} locale={locale} />
    {video && item.media && (item.issue === 'rangeLong' || item.issue === 'rangeShort') &&
      <RangeEditor key={item.revision} item={item} session={session} video={video} t={t} quick />}
    <OutputDetails item={item} locale={locale} t={t} name={name} />
    <div className={s.quickResultActions}>
      {children}
      {!!(video ? item.media : item.source) &&
        <Button size="sm" variant="ghost" onClick={edit}>{t('telegram-sticker-maker.edit')}</Button>}
    </div>
  </aside>;
}

export function StickerItemDetails({ item, session, target, t }: {
  item: StickerItem; session: StickerSession; target: StickerView['target']; t: Translate;
}) {
  const title = t(target === 'icon' ? 'telegram-sticker-maker.filename' : 'telegram-sticker-maker.itemDetails');
  const name = stickerFilename(item);
  return <Popover.Root>
    <Popover.Trigger render={<Button size="compact" variant="ghost" className={s.assetName} aria-label={title} title={name} />}>
      <span>{name}</span><CaretDownIcon size={13} aria-hidden />
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner className={s.colorPositioner} sideOffset={8} align="start" collisionPadding={12}>
        <Popover.Popup className={s.downloadPopup}>
          <Popover.Title className={s.downloadTitle}>{title}</Popover.Title>
          <div className={s.fields}>
            <TextField label={t('telegram-sticker-maker.filename')} value={item.name}
              placeholder={item.file.name.replace(/\.[^.]+$/, '')} onChange={name => session.details(item.id, { name })} />
            {target !== 'icon' && <TextField label={t('telegram-sticker-maker.emojiLabel')} value={item.emoji}
              hint={t('telegram-sticker-maker.emojiHint')} onChange={emoji => session.details(item.id, { emoji })} />}
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

export function useStickerDelivery(session: StickerSession, locale: Locale) {
  const [options, setOptions] = useState(packDefaults);
  const job = useJob<void>(locale);
  const plan = (ids?: ReadonlySet<number>) => {
    const current = session.view;
    const items = ids ? current.items.filter(item => ids.has(item.id)) : current.items;
    return planPack(items, current.target, options, current.workflow === 'animation');
  };
  const start = (ids?: ReadonlySet<number>) => {
    const prepared = plan(ids);
    const { count, name } = prepared;
    if (!count || !name) return;
    void job.run(async signal => {
      try {
        const blob = await packBlob(prepared, signal);
        signal.throwIfAborted();
        saveBlob(blob, name);
      } catch (error) {
        throw new LocalError(error instanceof ZipFailure && error.code === 'budget'
          ? 'telegram-sticker-maker.zipBudget' : 'telegram-sticker-maker.zipFailed');
      }
    });
  };
  return { options, setOptions, plan, start, job };
}
export type StickerDeliveryState = ReturnType<typeof useStickerDelivery>;

function DeliveryFields({ target, animation, options, setOptions, t, className }: {
  target: StickerView['target']; animation: boolean; options: PackOptions; setOptions: (next: PackOptions) => void;
  t: Translate; className: string;
}) {
  return <div className={className}>
    <SelectField label={t('telegram-sticker-maker.naming')} value={options.naming} options={[
      { value: 'original', label: t('telegram-sticker-maker.keepOriginalName') },
      { value: 'numbered', label: t('telegram-sticker-maker.numbered') },
      { value: 'prefix', label: t('telegram-sticker-maker.prefixNumber') },
    ]} onValueChange={naming => { if (naming) setOptions({ ...options, naming: naming as PackOptions['naming'] }); }} />
    {options.naming === 'prefix' && <TextField label={t('telegram-sticker-maker.prefix')} value={options.prefix}
      onChange={prefix => setOptions({ ...options, prefix })} />}
    <TextField label={t('telegram-sticker-maker.zipName')} value={options.zipName} placeholder={defaultPackName(target, animation)}
      onChange={zipName => setOptions({ ...options, zipName })} />
    <CheckboxField label={t('telegram-sticker-maker.includeCsv')} checked={options.csv}
      onCheckedChange={csv => setOptions({ ...options, csv })} />
  </div>;
}

function PublishingHelp({ target, animation, zip, t }: {
  target: StickerView['target']; animation: boolean; zip: boolean; t: Translate;
}) {
  return <div className={s.telegram}>
    <p>{t((animation ? uploadVideoInstructions : uploadInstructions)[target])}</p>
    {zip && <p>{t('telegram-sticker-maker.unzipHelp')}</p>}
    {target === 'emoji' && <p>{t('telegram-sticker-maker.premiumHelp')}</p>}
    <a href="https://t.me/Stickers" target="_blank" rel="noopener noreferrer">
      {t('telegram-sticker-maker.bot')} <ArrowSquareOutIcon size={14} aria-hidden />
    </a>
  </div>;
}

export function StickerDelivery({ delivery, plan, ids, view, t, current = false, selected }: {
  delivery: StickerDeliveryState; plan: ReturnType<typeof planPack>; ids?: ReadonlySet<number>;
  view: StickerView; t: Translate; current?: boolean; selected?: ReadonlySet<number>;
}) {
  const { job, options, setOptions, start } = delivery;
  const batch = view.items.length > 1;
  const label = current ? t('telegram-sticker-maker.downloadCurrent') : !batch ? t('telegram-sticker-maker.download')
    : ids ? t('telegram-sticker-maker.downloadSelected', { count: plan.count })
    : t('telegram-sticker-maker.downloadAll', { count: plan.count });
  const kind = plan.format && stickerFormatLabels[plan.format];
  const [open, setOpen] = useState(false);
  const all = open && batch && ids ? delivery.plan() : undefined;
  const picked = open && current && selected?.size ? delivery.plan(selected) : undefined;
  const [help, setHelp] = useState(false);
  return <div className={s.download}>
    <div className={s.downloadControls}>
      <Button variant="primary" size="sm" disabled={!plan.count || job.busy} onClick={() => start(ids)}>
        <ArrowDownIcon size={16} aria-hidden />{label}{kind && <span className={s.downloadKind}>{kind}</span>}
      </Button>
      <Popover.Root onOpenChange={next => { setOpen(next); if (!next) setHelp(false); }}>
        <Popover.Trigger render={<IconButton variant="secondary" size="sm" label={t('telegram-sticker-maker.delivery')}>
          <CaretDownIcon size={16} aria-hidden />
        </IconButton>} />
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" collisionPadding={12} className={s.colorPositioner}>
            <Popover.Popup className={s.downloadPopup}>
              <Popover.Title className={s.downloadTitle}>{t('telegram-sticker-maker.delivery')}</Popover.Title>
              {plan.count > 0 && <p className={s.hint}>{plan.name}</p>}
              {all && <Button size="sm" disabled={!all.count || job.busy} onClick={() => start()}>
                {t('telegram-sticker-maker.downloadAll', { count: all.count })}
                {all.format && <span className={s.downloadKind}>{stickerFormatLabels[all.format]}</span>}
              </Button>}
              {picked && <>
                <Button size="sm" disabled={!picked.count || job.busy} onClick={() => start(selected)}>
                  {t('telegram-sticker-maker.downloadSelected', { count: picked.count })}
                  {picked.format && <span className={s.downloadKind}>{stickerFormatLabels[picked.format]}</span>}
                </Button>
                {picked.skipped > 0 && <p className={s.hint}>{t('telegram-sticker-maker.excludedCount', { count: picked.skipped })}</p>}
              </>}
              <DeliveryFields target={view.target} animation={view.workflow === 'animation'} options={options}
                setOptions={setOptions} t={t} className={s.fields} />
              <Collapsible label={t('telegram-sticker-maker.publishHelp')} open={help} onOpenChange={setHelp}>
                <PublishingHelp target={view.target} animation={view.workflow === 'animation'} zip={!!plan.count && plan.zip} t={t} />
              </Collapsible>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
    {!current && batch && plan.skipped > 0 && <p className={s.hint} role="status">{t('telegram-sticker-maker.excludedCount', { count: plan.skipped })}</p>}
    {job.busy && <div className={s.actionRow}>
      <Progress label={t('telegram-sticker-maker.packing')} density="compact" />
      <Button size="compact" onClick={job.invalidate}>{t('telegram-sticker-maker.cancelZip')}</Button>
    </div>}
    {job.error && <InlineAlert tone="warning" announce="polite">{job.error}</InlineAlert>}
  </div>;
}
