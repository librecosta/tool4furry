import { useRef, useState, type ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import { CaretDownIcon, CheckCircleIcon, PencilSimpleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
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

export function StickerResult({ item, session, t, locale, delivery, encoding, collection, chooseClip }: {
  item: StickerItem; session: StickerSession; t: Translate; locale: Locale; delivery: StickerDeliveryState;
  encoding?: ReactNode; collection?: { view: StickerView; selected: ReadonlySet<number> }; chooseClip?: () => void;
}) {
  const { singleNaming, setSingleNaming, job } = delivery;
  const ids = new Set([item.id]);
  const plan = delivery.plan(ids, singleNaming);
  const details = <>
    {chooseClip && <strong className={s.filename}>{item.file.name}</strong>}
    <StickerFeedback item={item} session={session} t={t} locale={locale} />
    <OutputDetails item={item} locale={locale} t={t} name={encoding ? undefined : stickerFilename(item, singleNaming)} summary={!!encoding} statusFirst />
    {!collection && (encoding || item.output) && <StickerNaming options={singleNaming} setOptions={setSingleNaming} t={t} />}
  </>;
  return <aside className={encoding ? s.staticOutput : s.quickResult} aria-label={t('telegram-sticker-maker.result')}>
    {encoding ? <div className={s.staticOutputFields}>
      <div className={s.staticOutputDetails}>{details}</div>
      {encoding}
    </div> : details}
    {collection ? <StickerDelivery {...collection} delivery={delivery} item={item} t={t} /> : <div className={encoding ? s.download : `${s.download} ${s.quickResultActions}`}>
      <DeliveryFeedback job={job} t={t} />
      {chooseClip ? <Button variant="primary" size="sm" onClick={chooseClip}>{t('telegram-sticker-maker.chooseClip')}</Button>
        : <Button variant="primary" size="sm" disabled={!plan.count || job.busy} onClick={() => delivery.start(ids, singleNaming)}>
          {t('telegram-sticker-maker.export')}
        </Button>}
    </div>}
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
  const [singleNaming, setSingleNaming] = useState(packDefaults);
  const job = useJob<void>(locale);
  const plan = (ids?: ReadonlySet<number>, settings = options) => {
    const current = session.view;
    const items = ids ? current.items.filter(item => ids.has(item.id)) : current.items;
    return planPack(items, current.target, settings, current.workflow === 'animation');
  };
  const start = (ids?: ReadonlySet<number>, settings = options) => {
    const prepared = plan(ids, settings);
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
  return { options, setOptions, singleNaming, setSingleNaming, plan, start, job };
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

export function StickerDelivery({ delivery, item, selected, view, t }: {
  delivery: StickerDeliveryState; item?: StickerItem; selected: ReadonlySet<number>;
  view: StickerView; t: Translate;
}) {
  const { job, options, setOptions, start } = delivery;
  const selection = selected.size ? selected : undefined;
  const ids = item ? new Set([item.id]) : selection;
  const settings = item && view.workflow !== 'animation' ? packDefaults : options;
  const plan = delivery.plan(ids, settings);
  const label = item ? t('telegram-sticker-maker.exportCurrent')
    : t(selection ? 'telegram-sticker-maker.exportSelected' : 'telegram-sticker-maker.exportAll', { count: plan.count });
  const [open, setOpen] = useState(false);
  const all = open && (item || selection) ? delivery.plan() : undefined;
  const picked = open && item && selection ? delivery.plan(selection) : undefined;
  const example = (item ? picked ?? all : plan)?.entries[0]?.name;
  return <div className={s.download}>
    <div className={s.downloadControls}>
      <Button variant="primary" size="sm" disabled={!plan.count || job.busy} onClick={() => start(ids, settings)}>
        {label}
      </Button>
      <Popover.Root onOpenChange={setOpen}>
        <Popover.Trigger render={<IconButton variant="secondary" size="sm" label={t('telegram-sticker-maker.delivery')}>
          <CaretDownIcon size={16} aria-hidden />
        </IconButton>} />
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" collisionPadding={12} className={s.colorPositioner}>
            <Popover.Popup className={s.downloadPopup}>
              <Popover.Title className={s.downloadTitle}>{t('telegram-sticker-maker.delivery')}</Popover.Title>
              <StickerNaming options={options} setOptions={setOptions} t={t} example={example} />
              <TextField label={t('telegram-sticker-maker.zipName')} value={options.zipName}
                placeholder={defaultPackName(view.target, view.workflow === 'animation')}
                onChange={zipName => setOptions({ ...options, zipName })} />
              <CheckboxField label={t('telegram-sticker-maker.includeCsv')} checked={options.csv}
                onCheckedChange={csv => setOptions({ ...options, csv })} />
              {all && <Button size="sm" disabled={!all.count || job.busy} onClick={() => start()}>
                {t('telegram-sticker-maker.exportAll', { count: all.count })}
              </Button>}
              {picked && <>
                <Button size="sm" disabled={!picked.count || job.busy} onClick={() => start(selection)}>
                  {t('telegram-sticker-maker.exportSelected', { count: picked.count })}
                </Button>
                {picked.skipped > 0 && <p className={s.hint}>{t('telegram-sticker-maker.excludedCount', { count: picked.skipped })}</p>}
              </>}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
    {!item && plan.skipped > 0 && <p className={s.hint} role="status">{t('telegram-sticker-maker.excludedCount', { count: plan.skipped })}</p>}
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
