import { useRef, useState, type ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ArrowDownIcon, ArrowSquareOutIcon, CaretDownIcon, CheckCircleIcon, PencilSimpleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { Collapsible } from '../../ui/Disclosure';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { LocalError } from '../general/bounds';
import { useJob } from '../general/use-job';
import { saveBlob } from '../general/ui';
import { ZipFailure } from '../image-converter/zip';
import { defaultPackName, packBlob, packDefaults, planPack, stickerFilename, stickerStem, type PackOptions } from './pack';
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

function OutputDetails({ item, locale, t, summary = false, name = stickerFilename(item), statusFirst = false }: {
  item: StickerItem; locale: Locale; t: Translate; summary?: boolean; name?: string; statusFirst?: boolean;
}) {
  const { output } = item;
  if (!output) return null;
  const status = <span data-sticker-status={output.status}>{stickerStatus(item, t)}</span>;
  const statusLine = output.status === 'ready'
    ? <div className={s.readyStatus} role="status"><CheckCircleIcon size={16} aria-hidden />{status}</div>
    : statusFirst
      ? <div className={s.warningStatus} role="status"><WarningCircleIcon size={16} aria-hidden />{status}</div>
      : <InlineAlert tone="warning" announce="polite">{status}</InlineAlert>;
  return <>
    {!summary && <strong className={s.filename} aria-label={t('telegram-sticker-maker.filename')} title={name}>{name}</strong>}
    {statusFirst && statusLine}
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
    {!statusFirst && statusLine}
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

export function SingleStickerResult({ item, session, t, locale, delivery, encoding, chooseClip }: {
  item: StickerItem; session: StickerSession; t: Translate; locale: Locale; delivery: StickerDeliveryState;
  encoding?: ReactNode; chooseClip?: () => void;
}) {
  const { options, setOptions, job } = delivery;
  const ids = new Set([item.id]);
  const plan = delivery.plan(ids, true);
  const details = <>
    {chooseClip && <strong className={s.filename}>{item.file.name}</strong>}
    <StickerFeedback item={item} session={session} t={t} locale={locale} />
    <OutputDetails item={item} locale={locale} t={t} name={stickerFilename(item, options)} summary={!!encoding} statusFirst />
    {(encoding || item.output) && <StickerNaming options={options} setOptions={setOptions} t={t} />}
  </>;
  return <aside className={encoding ? s.singleOutput : s.quickResult} aria-label={t('telegram-sticker-maker.result')}>
    {encoding ? <div className={s.singleOutputFields}>
      <div className={s.singleOutputDetails}>{details}</div>
      {encoding}
    </div> : details}
    <div className={encoding ? s.download : `${s.download} ${s.quickResultActions}`}>
      <DeliveryFeedback job={job} t={t} />
      {chooseClip ? <Button variant="primary" size="sm" onClick={chooseClip}>{t('telegram-sticker-maker.chooseClip')}</Button>
        : <Button variant="primary" size="sm" disabled={!plan.count || job.busy} onClick={() => delivery.start(ids, true)}>
          {t('telegram-sticker-maker.export')}
        </Button>}
    </div>
  </aside>;
}

export function StickerAssetName({ item, t, options, onRename }: {
  item: StickerItem; t: Translate; options?: PackOptions; onRename: (name: string) => void;
}) {
  const name = stickerFilename(item, options);
  const label = t('telegram-sticker-maker.editFilename');
  const [draft, setDraft] = useState<{ initial: string; value: string }>();
  const restoreFocus = useRef(false);
  if (draft) {
    const finish = (save: boolean, focus: boolean) => {
      restoreFocus.current = focus;
      setDraft(undefined);
      const next = draft.value.trim();
      if (save && next !== draft.initial) onRename(next);
    };
    return <input className={s.assetNameInput} aria-label={label} value={draft.value}
      autoFocus onFocus={event => event.currentTarget.select()}
      onChange={event => setDraft({ ...draft, value: event.currentTarget.value })}
      onBlur={() => finish(true, false)}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
        event.preventDefault();
        event.stopPropagation();
        finish(event.key === 'Enter', true);
      }} />;
  }
  return <Button size="compact" variant="ghost" className={s.assetName} aria-label={label} aria-description={name} title={name}
    ref={button => {
      if (!button || !restoreFocus.current) return;
      restoreFocus.current = false;
      button.focus();
    }}
    onClick={() => {
      const base = item.output ? name.slice(0, -item.output.format.length - 1) : stickerStem(item);
      setDraft({ initial: base, value: base });
    }}>
    <span>{name}</span><PencilSimpleIcon size={14} aria-hidden />
  </Button>;
}

export function useStickerDelivery(session: StickerSession, locale: Locale) {
  const [options, setOptions] = useState(packDefaults);
  const job = useJob<void>(locale);
  const plan = (ids?: ReadonlySet<number>, fileOnly = false) => {
    const current = session.view;
    const items = ids ? current.items.filter(item => ids.has(item.id)) : current.items;
    return planPack(items, current.target, fileOnly ? { ...options, csv: false } : options, current.workflow === 'animation');
  };
  const start = (ids?: ReadonlySet<number>, fileOnly = false) => {
    const prepared = plan(ids, fileOnly);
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

function StickerNaming({ options, setOptions, t, example }: {
  options: PackOptions; setOptions: (next: PackOptions) => void; t: Translate; example?: string;
}) {
  const label = t('telegram-sticker-maker.naming');
  return <div className={s.fields}>
    <div className={s.outputField}>
      <span>{label}</span>
      <SegmentedControl<PackOptions['naming']> label={label} value={options.naming} density="compact" layout="fill" className={s.outputTrack}
        items={[
          { value: 'original', label: t('telegram-sticker-maker.keepOriginalName') },
          { value: 'numbered', label: t('telegram-sticker-maker.addNumber') },
          { value: 'prefix', label: t('telegram-sticker-maker.usePrefix') },
        ]} onValueChange={naming => setOptions({ ...options, naming })} />
    </div>
    {options.naming === 'prefix' && <TextField label={t('telegram-sticker-maker.prefix')} value={options.prefix}
      onChange={prefix => setOptions({ ...options, prefix })} />}
    {example && <p className={s.hint}>{t('telegram-sticker-maker.namingExample', { name: example })}</p>}
  </div>;
}

function DeliveryFields({ target, animation, options, setOptions, t, current, example }: {
  target: StickerView['target']; animation: boolean; options: PackOptions; setOptions: (next: PackOptions) => void;
  t: Translate; current: boolean; example?: string;
}) {
  return <div className={s.fields}>
    {current ? <>
      <SelectField label={t('telegram-sticker-maker.naming')} value={options.naming} options={[
        { value: 'original', label: t('telegram-sticker-maker.keepOriginalName') },
        { value: 'numbered', label: t('telegram-sticker-maker.numbered') },
        { value: 'prefix', label: t('telegram-sticker-maker.prefixNumber') },
      ]} onValueChange={naming => { if (naming) setOptions({ ...options, naming: naming as PackOptions['naming'] }); }} />
      {options.naming === 'prefix' && <TextField label={t('telegram-sticker-maker.prefix')} value={options.prefix}
        onChange={prefix => setOptions({ ...options, prefix })} />}
    </> : <StickerNaming options={options} setOptions={setOptions} t={t} example={example} />}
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
  const label = current ? t('telegram-sticker-maker.downloadCurrent')
    : t(ids ? 'telegram-sticker-maker.exportSelected' : 'telegram-sticker-maker.exportAll', { count: plan.count });
  const kind = plan.format && stickerFormatLabels[plan.format];
  const [open, setOpen] = useState(false);
  const all = open && batch && ids ? delivery.plan() : undefined;
  const picked = open && current && selected?.size ? delivery.plan(selected) : undefined;
  const [help, setHelp] = useState(false);
  return <div className={s.download}>
    <div className={s.downloadControls}>
      <Button variant="primary" size="sm" disabled={!plan.count || job.busy} onClick={() => start(ids)}>
        {current && <ArrowDownIcon size={16} aria-hidden />}{label}
        {current && kind && <span className={s.downloadKind}>{kind}</span>}
      </Button>
      <Popover.Root onOpenChange={next => { setOpen(next); if (!next) setHelp(false); }}>
        <Popover.Trigger render={<IconButton variant="secondary" size="sm" label={t('telegram-sticker-maker.delivery')}>
          <CaretDownIcon size={16} aria-hidden />
        </IconButton>} />
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" collisionPadding={12} className={s.colorPositioner}>
            <Popover.Popup className={s.downloadPopup}>
              <Popover.Title className={s.downloadTitle}>{t('telegram-sticker-maker.delivery')}</Popover.Title>
              {current && plan.count > 0 && <p className={s.hint}>{plan.name}</p>}
              {current && all && <Button size="sm" disabled={!all.count || job.busy} onClick={() => start()}>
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
                setOptions={setOptions} t={t} current={current} example={plan.count ? plan.entries[0].name : undefined} />
              {!current && all && <Button size="sm" disabled={!all.count || job.busy} onClick={() => start()}>
                {t('telegram-sticker-maker.exportAll', { count: all.count })}
              </Button>}
              {current && <Collapsible label={t('telegram-sticker-maker.publishHelp')} open={help} onOpenChange={setHelp}>
                <PublishingHelp target={view.target} animation={view.workflow === 'animation'} zip={!!plan.count && plan.zip} t={t} />
              </Collapsible>}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
    {!current && batch && plan.skipped > 0 && <p className={s.hint} role="status">{t('telegram-sticker-maker.excludedCount', { count: plan.skipped })}</p>}
    <DeliveryFeedback job={job} t={t} />
  </div>;
}

function DeliveryFeedback({ job, t }: { job: StickerDeliveryState['job']; t: Translate }) {
  return <>
    {job.busy && <div className={s.actionRow}>
      <Progress label={t('telegram-sticker-maker.packing')} density="compact" />
      <Button size="compact" onClick={job.invalidate}>{t('telegram-sticker-maker.cancelZip')}</Button>
    </div>}
    {job.error && <InlineAlert tone="warning" announce="polite">{job.error}</InlineAlert>}
  </>;
}
