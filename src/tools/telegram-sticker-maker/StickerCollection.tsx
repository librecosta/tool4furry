import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DragDropProvider } from '@dnd-kit/react';
import { isSortable, useSortable } from '@dnd-kit/react/sortable';
import {
  ArrowClockwiseIcon, ArrowDownIcon, DotsSixVerticalIcon, DotsThreeIcon, FolderOpenIcon, ImageIcon, PauseIcon, PencilSimpleIcon, PlayIcon, TrashIcon, XIcon,
} from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { DropdownMenu, MenuItem } from '../../ui/ActionMenu';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Tooltip } from '../../ui/Tooltip';
import { saveBlob } from '../general/ui';
import { stickerFilename } from './pack';
import { backdrops, formatBytes, stickerFormatLabels, usePreviewUrl, type PreviewBackground } from './preview';
import { canRetry, StickerFeedback, stickerStatus } from './StickerFeedback';
import { RangeEditor } from './AnimationTimeline';
import { PreviewBackdropMenu } from './StickerCanvas';
import type { StickerDeliveryState } from './StickerDelivery';
import type { StickerItem, StickerSession, StickerView } from './session';
import type { StickerTarget } from './spec';
import s from './TelegramStickerMaker.module.scss';

export function downloadSticker(session: StickerSession, id: number) {
  const item = session.view.items.find(item => item.id === id);
  if (item?.output?.status === 'ready') saveBlob(item.output.blob, stickerFilename(item));
}

export function StickerThumbnail({ item, animate, stop, media }: {
  item: StickerItem; animate?: boolean; stop?: () => void; media?: boolean;
}) {
  const url = usePreviewUrl(item.preview ?? (media ? item.media?.poster : undefined));
  const videoUrl = usePreviewUrl(animate && item.output?.format === 'webm' ? item.output.blob : undefined);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!videoUrl || !video.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop?.(); });
    const hidden = () => { if (document.hidden) stop?.(); };
    observer.observe(video.current);
    document.addEventListener('visibilitychange', hidden);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', hidden); };
  }, [videoUrl, stop]);
  if (videoUrl) return <video ref={video} src={videoUrl} poster={url} autoPlay muted loop playsInline />;
  return url ? <img src={url} alt="" draggable={false} loading="lazy" decoding="async" />
    : <ImageIcon size={25} aria-hidden />;
}

function SortableSticker({ item, index, count, session, t, rail, active, children }: {
  item: StickerItem; index: number; count: number; session: StickerSession; t: Translate;
  rail?: boolean; active: boolean; children: ReactNode;
}) {
  const { ref, handleRef, isDragSource } = useSortable({ id: item.id, index });
  const label = t('telegram-sticker-maker.reorder', { name: stickerFilename(item) });
  return <li ref={ref} className={rail ? s.railItem : s.stickerCard} data-sticker-id={item.id}
    data-current={active || undefined} data-dragging={isDragSource || undefined} data-sticker-state={item.state}>
    <Tooltip content={t('telegram-sticker-maker.dragReorder')}>
      <IconButton ref={handleRef} size="compact" variant="ghost" className={s.dragGrip} label={label}
        onKeyDown={event => {
          if (isDragSource) return;
          const offset = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1
            : event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : 0;
          if (!offset) return;
          event.preventDefault();
          session.move(item.id, Math.max(0, Math.min(count - 1, index + offset)));
        }}>
        <DotsSixVerticalIcon size={17} aria-hidden />
      </IconButton>
    </Tooltip>
    {children}
  </li>;
}

function Sortables({ view, session, t, rail, listRef, children }: {
  view: StickerView; session: StickerSession; t: Translate; rail?: boolean;
  listRef?: React.Ref<HTMLUListElement>;
  children: (item: StickerItem) => ReactNode;
}) {
  return <DragDropProvider onDragEnd={event => {
    const { source } = event.operation;
    if (!event.canceled && isSortable(source)) session.move(Number(source.id), source.index);
  }}>
    <ul className={rail ? s.railList : s.stickerGrid} aria-label={t('telegram-sticker-maker.collection')} ref={listRef}>
      {view.items.map((item, index) => <SortableSticker key={item.id} item={item} index={index} count={view.items.length}
        session={session} t={t} rail={rail} active={item.id === view.current?.id}>{children(item)}</SortableSticker>)}
    </ul>
  </DragDropProvider>;
}

export function StickerRail({ view, session, t, add, grid, activate }: {
  view: StickerView; session: StickerSession; t: Translate; add: () => void; grid: () => void; activate: (id: number) => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  return <div className={s.rail} data-sticker-rail>
    <div className={s.collectionBar}>
      <strong>{t('telegram-sticker-maker.collection')}</strong>
      <div className={s.actionRow}>
        <Button size="sm" variant="ghost" onClick={() => list.current?.querySelector('[data-current]')?.scrollIntoView({
          block: 'nearest', inline: 'center',
        })}>{t('telegram-sticker-maker.locateCurrent')}</Button>
        <Button size="sm" variant="ghost" onClick={grid}>{t('telegram-sticker-maker.grid')}</Button>
        <Button size="sm" variant="ghost" onClick={add}>{t('telegram-sticker-maker.add')}</Button>
      </div>
    </div>
    <Sortables rail view={view} session={session} t={t} listRef={list}>
      {item => <button type="button" className={s.railButton}
        aria-current={view.current?.id === item.id ? 'true' : undefined}
        aria-label={stickerFilename(item)} title={stickerFilename(item)} onClick={() => activate(item.id)}>
        <span className={s.railPreview}><StickerThumbnail item={item} media={view.workflow === 'animation'} /></span>
        <span className={s.railLabel}>{stickerFilename(item)}</span>
        <span className={s.railStatus} title={stickerStatus(item, t)}>
          {t(stateLabels[item.state])}
          {!!Object.keys(item.local.fields).length && <span className={s.overrideDot} role="img"
            aria-label={t('telegram-sticker-maker.overrides')} title={t('telegram-sticker-maker.overrides')} />}
        </span>
      </button>}
    </Sortables>
  </div>;
}

const stateLabels = {
  queued: 'telegram-sticker-maker.queued', processing: 'telegram-sticker-maker.processing', ready: 'telegram-sticker-maker.packReady',
  adjustment: 'telegram-sticker-maker.adjustment', failed: 'telegram-sticker-maker.failed', cancelled: 'telegram-sticker-maker.cancelled',
} as const;
const running = ({ state }: StickerItem) => state === 'queued' || state === 'processing';

export function AdvancedStickerGrid({ view, session, selected, onSelect, edit, remove, t, locale, back }: {
  view: StickerView; session: StickerSession; selected: ReadonlySet<number>; onSelect: (ids: Set<number>) => void;
  edit: (id: number) => void; remove: (ids: ReadonlySet<number>) => void; t: Translate; locale: string; back?: () => void;
}) {
  const [background, setBackground] = useState<PreviewBackground>('checker');
  const [scene, setScene] = useState(false);
  const [playing, setPlaying] = useState<number>();
  const animating = view.workflow === 'animation';
  const queued = view.items.filter(item => item.state === 'queued');
  const retryable = view.items.filter(canRetry);
  const count = view.items.length;
  const finished = count - view.items.filter(running).length;
  const toggle = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelect(next);
  };
  const icon = (label: string, onClick: () => void, child: ReactNode) =>
    <Tooltip content={label}><IconButton size="compact" label={label} variant="ghost" onClick={onClick}>{child}</IconButton></Tooltip>;
  const sceneTarget: StickerTarget | undefined = scene ? view.target : undefined;
  return <section className={s.collectionPanel} data-sticker-grid aria-label={t('telegram-sticker-maker.collection')}>
    <div className={s.collectionBar}>
      <div className={s.actionRow}>
        {back && <Button size="sm" onClick={back}>{t('telegram-sticker-maker.backEditor')}</Button>}
        <strong>{t('telegram-sticker-maker.itemCount', { count })}</strong>
        <CheckboxField label={t('telegram-sticker-maker.selectAll')} checked={selected.size === count}
          onCheckedChange={on => onSelect(on ? new Set(view.items.map(item => item.id)) : new Set())} />
        {selected.size > 0 && <span className={s.hint}>{t('telegram-sticker-maker.selectedCount', { count: selected.size })}</span>}
      </div>
      <div className={s.actionRow}>
        <SegmentedControl label={t('telegram-sticker-maker.background')} value={background} density="compact"
          items={(Object.keys(backdrops) as PreviewBackground[]).map(value => ({ value, label: t(backdrops[value]) }))}
          onValueChange={setBackground} />
        <Button size="compact" aria-pressed={scene} onClick={() => setScene(value => !value)}>
          {t('telegram-sticker-maker.scene')}
        </Button>
      </div>
    </div>
    <Progress label={t('telegram-sticker-maker.processedCount', { finished, count })} value={finished} max={count}
      locale={locale} density="compact" showValue={false} />
    {(view.active?.progress || queued.length > 0 || retryable.length > 0) && <div className={s.collectionJobs}>
      {view.active?.progress && <StickerFeedback item={view.active} session={session} t={t} locale={locale} />}
      {queued.length > 0 && <Button size="sm" onClick={() => session.cancel(new Set(queued.map(item => item.id)))}>
        {t('telegram-sticker-maker.cancelQueued')}
      </Button>}
      {retryable.length > 0 && <Button size="sm" onClick={() => session.retry(new Set(retryable.map(item => item.id)))}>
        {t('telegram-sticker-maker.retryUnfinished')}
      </Button>}
    </div>}
    <Sortables view={view} session={session} t={t}>
      {item => <>
        <div className={s.tilePreview} data-backdrop={background} data-scene={sceneTarget}>
          <input className={s.tileSelect} type="checkbox" checked={selected.has(item.id)}
            aria-label={t('telegram-sticker-maker.selectItem', { name: stickerFilename(item) })} onChange={() => toggle(item.id)} />
          <StickerThumbnail item={item} media={animating} animate={animating && playing === item.id}
            stop={() => setPlaying(previous => previous === item.id ? undefined : previous)} />
        </div>
        <span className={s.tileName} title={stickerFilename(item)}>{stickerFilename(item)}</span>
        <span className={s.tileMeta} data-sticker-status={item.output?.status ?? item.issue ?? item.state}>
          {item.state === 'ready' && item.output ? t('telegram-sticker-maker.packReady') + ' · ' + formatBytes(item.output.bytes, locale) : stickerStatus(item, t)}
        </span>
        {animating && item.media && (item.issue === 'rangeLong' || item.issue === 'rangeShort') &&
          <RangeEditor key={item.revision} item={item} session={session} video={{ ...view.global, ...item.local.fields }} t={t} quick />}
        <div className={s.tileActions}>
          {item.output?.format === 'webm' && icon(t(playing === item.id ? 'telegram-sticker-maker.pause' : 'telegram-sticker-maker.play'),
            () => setPlaying(playing === item.id ? undefined : item.id),
            playing === item.id ? <PauseIcon size={16} aria-hidden /> : <PlayIcon size={16} aria-hidden />)}
          {item.state === 'ready' && icon(t('telegram-sticker-maker.download'), () => downloadSticker(session, item.id), <ArrowDownIcon size={16} aria-hidden />)}
          {((animating ? item.media : item.source) || running(item)) &&
            icon(t('telegram-sticker-maker.edit'), () => edit(item.id), <PencilSimpleIcon size={16} aria-hidden />)}
          {running(item) && icon(t('telegram-sticker-maker.cancel'), () => session.cancel(new Set([item.id])), <XIcon size={16} aria-hidden />)}
          {canRetry(item) && icon(t('telegram-sticker-maker.retry'), () => session.retry(new Set([item.id])), <ArrowClockwiseIcon size={16} aria-hidden />)}
          {icon(t('telegram-sticker-maker.remove'), () => remove(new Set([item.id])), <TrashIcon size={16} aria-hidden />)}
        </div>
      </>}
    </Sortables>
  </section>;
}

export function StickerActionsMenu({ item, t, replace, remove, children }: {
  item: StickerItem; t: Translate; replace: () => void; remove: () => void; children?: ReactNode;
}) {
  const label = t('telegram-sticker-maker.stickerActions', { name: stickerFilename(item) });
  return <DropdownMenu trigger={<IconButton size="compact" label={label} title={label} variant="ghost">
    <DotsThreeIcon size={20} weight="bold" aria-hidden />
  </IconButton>}>
    {children}
    <MenuItem label={t('telegram-sticker-maker.replaceAsset')} onSelect={replace} />
    <MenuItem label={t('telegram-sticker-maker.removeAsset')} onSelect={remove} intent="danger" />
  </DropdownMenu>;
}

export function QuickStickerCollection({ view, session, t, locale, add, edit, replace, remove, selected, onSelect,
  selecting, setSelecting, delivery, download }: {
  view: StickerView; session: StickerSession; t: Translate; locale: string;
  add: () => void; edit: (id: number) => void; replace: (id: number) => void; remove: (ids: ReadonlySet<number>) => void;
  selected: ReadonlySet<number>; onSelect: (ids: Set<number>) => void; selecting: boolean; setSelecting: (on: boolean) => void;
  delivery: StickerDeliveryState; download: ReactNode;
}) {
  const [background, setBackground] = useState<PreviewBackground>('checker');
  const [scene, setScene] = useState(false);
  const [playing, setPlaying] = useState<number>();
  const itemCount = view.items.length;
  const counts = { queued: 0, processing: 0, ready: 0, adjustment: 0, failed: 0, cancelled: 0 };
  for (const item of view.items) counts[item.state]++;
  const stateOrder = ['ready', 'processing', 'queued', 'adjustment', 'failed', 'cancelled'] as const;
  const queued = view.items.filter(item => item.state === 'queued');
  const retryable = view.items.filter(canRetry);
  const all = new Set(view.items.map(item => item.id));
  const animating = view.workflow === 'animation';
  const sceneTarget = scene ? view.target : undefined;
  const selectionLabel = t(selecting ? 'telegram-sticker-maker.doneSelecting' : 'telegram-sticker-maker.select');
  const collectionActions = t('telegram-sticker-maker.collectionActions');
  const toggle = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelect(next);
  };

  return <section className={s.quickCollection} data-sticker-grid data-selecting={selecting || undefined}
    aria-label={t('telegram-sticker-maker.collection')}>
    <div className={s.quickCollectionHeader}>
      <div className={s.collectionSummary}>
        <strong>{t('telegram-sticker-maker.itemCount', { count: itemCount })}</strong>
        <p className={s.collectionStatus} role="status">
          {stateOrder.filter(state => counts[state] > 0).map(state => <span key={state} data-state={state}>
            {t(stateLabels[state])} {counts[state]}
          </span>)}
        </p>
      </div>
      <div className={s.actionRow}>
        <Button size="compact" variant="ghost" onClick={add}>
          <FolderOpenIcon size={16} aria-hidden />{t('telegram-sticker-maker.addAssets')}
        </Button>
        <Button size="compact" variant={selecting ? 'secondary' : 'ghost'} onClick={() => {
          if (selecting) onSelect(new Set());
          setSelecting(!selecting);
        }}>{selectionLabel}</Button>
        <PreviewBackdropMenu value={background} onChange={setBackground} t={t} />
        <DropdownMenu trigger={<IconButton size="compact" variant="ghost" label={collectionActions} title={collectionActions}>
          <DotsThreeIcon size={20} weight="bold" aria-hidden />
        </IconButton>}>
          <MenuItem label={t('telegram-sticker-maker.scene')} onSelect={() => setScene(!scene)} />
          <MenuItem label={t('telegram-sticker-maker.clearCollection')} onSelect={() => remove(all)} intent="danger" />
        </DropdownMenu>
      </div>
      {download}
    </div>
    {selecting && <div className={s.quickSelection}>
      <span role="status">{t('telegram-sticker-maker.selectedCount', { count: selected.size })}</span>
      <Button size="compact" variant="ghost" onClick={() => onSelect(selected.size === itemCount ? new Set() : all)}>
        {t(selected.size === itemCount ? 'telegram-sticker-maker.deselectAll' : 'telegram-sticker-maker.selectAll')}
      </Button>
      <Button size="compact" variant="ghost" disabled={!selected.size} onClick={() => remove(selected)}>
        {t('telegram-sticker-maker.removeSelected')}
      </Button>
    </div>}
    {(view.active?.progress || queued.length > 0 || retryable.length > 0) && <div className={s.collectionJobs}>
      {view.active?.progress && <StickerFeedback item={view.active} session={session} t={t} locale={locale} />}
      {queued.length > 0 && <Button size="compact" onClick={() => session.cancel(new Set(queued.map(item => item.id)))}>
        {t('telegram-sticker-maker.cancelQueued')}
      </Button>}
      {retryable.length > 0 && <Button size="compact" onClick={() => session.retry(new Set(retryable.map(item => item.id)))}>
        {t('telegram-sticker-maker.retryUnfinished')}
      </Button>}
    </div>}
    <Sortables view={view} session={session} t={t}>
      {item => {
        const name = stickerFilename(item);
        const ids = new Set([item.id]);
        const isPlaying = playing === item.id;
        const video = item.output?.format === 'webm';
        const playLabel = t(isPlaying ? 'telegram-sticker-maker.pause' : 'telegram-sticker-maker.play');
        const range = animating && item.media && (item.issue === 'rangeLong' || item.issue === 'rangeShort');
        return <>
          <div className={s.tilePreview} data-backdrop={background} data-scene={sceneTarget}>
            <StickerThumbnail item={item} media={animating} animate={video && isPlaying}
              stop={() => setPlaying(previous => previous === item.id ? undefined : previous)} />
          </div>
          {selecting && <label className={s.quickTileSelect}>
            <input className={s.tileSelect} type="checkbox" checked={selected.has(item.id)}
              aria-label={t('telegram-sticker-maker.selectItem', { name })} onChange={() => toggle(item.id)} />
          </label>}
          <div className={s.quickTileInfo}>
            <span className={s.tileName} title={name}>{name}</span>
            <span className={s.tileMeta} data-sticker-status={item.output?.status ?? item.issue ?? item.state}>
              {item.state === 'ready' && item.output ? formatBytes(item.output.bytes, locale) : stickerStatus(item, t)}
            </span>
          </div>
          {range && <div className={s.quickRange}>
            <RangeEditor key={item.revision} item={item} session={session} video={{ ...view.global, ...item.local.fields }} t={t} quick />
          </div>}
          <div className={s.quickTileActions}>
            {video && <IconButton size="compact" variant="ghost" label={playLabel} title={playLabel} aria-pressed={isPlaying}
              onClick={() => setPlaying(isPlaying ? undefined : item.id)}>
              {isPlaying ? <PauseIcon size={16} aria-hidden /> : <PlayIcon size={16} aria-hidden />}
            </IconButton>}
            <StickerActionsMenu item={item} t={t} replace={() => replace(item.id)} remove={() => remove(ids)}>
              {item.state === 'ready' && item.output && <MenuItem
                label={t('telegram-sticker-maker.downloadFileType', { type: stickerFormatLabels[delivery.options.csv ? 'zip' : item.output.format] })}
                disabled={delivery.job.busy} onSelect={() => delivery.start(ids)} />}
              {!!(animating ? item.media : item.source) && <MenuItem label={t('telegram-sticker-maker.edit')} onSelect={() => edit(item.id)} />}
              {running(item) && <MenuItem label={t('telegram-sticker-maker.cancel')} onSelect={() => session.cancel(ids)} />}
              {canRetry(item) && <MenuItem label={t('telegram-sticker-maker.retry')} onSelect={() => session.retry(ids)} />}
              {item.wasmRetry && <MenuItem label={t('telegram-sticker-maker.wasm')} onSelect={() => session.rerun(item.id, true)} />}
            </StickerActionsMenu>
          </div>
        </>;
      }}
    </Sortables>
  </section>;
}
