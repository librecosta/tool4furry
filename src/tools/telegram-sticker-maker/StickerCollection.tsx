import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DragDropProvider } from '@dnd-kit/react';
import { isSortable, useSortable } from '@dnd-kit/react/sortable';
import {
  DotsSixVerticalIcon, DotsThreeIcon, FolderOpenIcon, ImageIcon, PauseIcon, PlayIcon, PlusIcon, TrashIcon,
} from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { DropdownMenu, MenuItem } from '../../ui/ActionMenu';
import { Button, IconButton } from '../../ui/Button';
import { ConfirmDialog, type ConfirmDialogProps } from '../../ui/ConfirmDialog';
import { Tooltip } from '../../ui/Tooltip';
import { stickerFilename } from './pack';
import { formatBytes, stickerFormatLabels, usePreviewUrl, type PreviewBackground } from './preview';
import { canRetry, StickerFeedback, stickerStatus } from './StickerFeedback';
import { needsClip } from './QuickClipEditor';
import { PreviewBackdropControl, PreviewBackdropMenu } from './StickerCanvas';
import type { StickerDeliveryState } from './StickerDelivery';
import type { StickerItem, StickerSession, StickerView } from './session';
import s from './TelegramStickerMaker.module.scss';

function StickerThumbnail({ item, animate, stop, media }: {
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

function SortableSticker({ item, index, count, session, t, active, children }: {
  item: StickerItem; index: number; count: number; session: StickerSession; t: Translate;
  active: boolean; children: ReactNode;
}) {
  const { ref, handleRef, isDragSource } = useSortable({ id: item.id, index });
  const label = t('telegram-sticker-maker.reorder', { name: stickerFilename(item) });
  return <li ref={ref} className={s.stickerCard} data-sticker-id={item.id}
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

function Sortables({ view, session, t, children }: {
  view: StickerView; session: StickerSession; t: Translate;
  children: (item: StickerItem) => ReactNode;
}) {
  return <DragDropProvider onDragEnd={event => {
    const { source } = event.operation;
    if (!event.canceled && isSortable(source)) session.move(Number(source.id), source.index);
  }}>
    <ul className={s.stickerGrid} aria-label={t('telegram-sticker-maker.collection')}>
      {view.items.map((item, index) => <SortableSticker key={item.id} item={item} index={index} count={view.items.length}
        session={session} t={t} active={item.id === view.current?.id}>{children(item)}</SortableSticker>)}
    </ul>
  </DragDropProvider>;
}

export function StickerRail({ view, t, add, activate }: {
  view: StickerView; t: Translate; add: () => void; activate: (id: number) => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  const currentId = view.current?.id;
  useEffect(() => {
    const track = list.current;
    const current = track?.querySelector<HTMLElement>('[data-current]');
    if (!track || !current) return;
    const viewport = track.getBoundingClientRect();
    const active = current.getBoundingClientRect();
    if (active.left < viewport.left) track.scrollBy({ left: active.left - viewport.left });
    else if (active.right > viewport.right) track.scrollBy({ left: active.right - viewport.right });
  }, [currentId]);

  const addLabel = t('telegram-sticker-maker.addAssets');
  return <div className={s.rail} data-sticker-rail>
    <ul ref={list} className={s.railList} aria-label={t('telegram-sticker-maker.collection')}>
      {view.items.map(item => {
        const name = stickerFilename(item);
        const status = stickerStatus(item, t);
        const overridden = Object.keys(item.local.fields).length > 0;
        return <li key={item.id} className={s.railItem} data-sticker-id={item.id} data-current={currentId === item.id || undefined}>
          <Tooltip content={name}>
            <button type="button" className={s.railButton} aria-current={currentId === item.id || undefined}
              aria-label={name} aria-description={overridden ? status + ' · ' + t('telegram-sticker-maker.overrides') : status}
              onClick={() => activate(item.id)}>
              <span className={s.railPreview}><StickerThumbnail item={item} media={view.workflow === 'animation'} /></span>
              <span className={s.railStatus} data-state={item.state} aria-hidden />
              {overridden && <span className={s.overrideDot} aria-hidden />}
            </button>
          </Tooltip>
        </li>;
      })}
    </ul>
    <Tooltip content={addLabel}><IconButton size="compact" label={addLabel} onClick={add}>
      <PlusIcon size={20} aria-hidden />
    </IconButton></Tooltip>
  </div>;
}

const stateLabels = {
  queued: 'telegram-sticker-maker.queued', processing: 'telegram-sticker-maker.processing', ready: 'telegram-sticker-maker.packReady',
  adjustment: 'telegram-sticker-maker.adjustment', failed: 'telegram-sticker-maker.failed', cancelled: 'telegram-sticker-maker.cancelled',
} as const;
const running = ({ state }: StickerItem) => state === 'queued' || state === 'processing';

export function StickerRemoveConfirmation({ item, t, onConfirm, ...dialog }: Pick<ConfirmDialogProps, 'open' | 'onOpenChange' | 'finalFocus' | 'onConfirm'> & {
  item: StickerItem; t: Translate;
}) {
  const label = t('telegram-sticker-maker.removeAsset');
  return <ConfirmDialog {...dialog} danger title={label} confirmLabel={label}
    description={t('telegram-sticker-maker.confirmRemoveAsset', { name: item.file.name })}
    cancelLabel={t('telegram-sticker-maker.cancelAction')} onConfirm={onConfirm} />;
}

export function StickerActionsMenu({ item, t, replace, remove, children, collectionActions }: {
  item: StickerItem; t: Translate; replace: () => void; remove: () => void; children?: ReactNode; collectionActions?: ReactNode;
}) {
  const [confirm, setConfirm] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = t('telegram-sticker-maker.stickerActions', { name: stickerFilename(item) });
  return <>
    <DropdownMenu trigger={<IconButton ref={trigger} size="compact" label={label} title={label} variant="ghost">
      <DotsThreeIcon size={20} weight="bold" aria-hidden />
    </IconButton>}>
      {children}
      <MenuItem label={t('telegram-sticker-maker.replaceAsset')} onSelect={replace} />
      <MenuItem label={t('telegram-sticker-maker.removeAsset')} onSelect={() => setConfirm(true)} intent="danger" />
      {collectionActions}
    </DropdownMenu>
    <StickerRemoveConfirmation item={item} t={t} open={confirm} onOpenChange={setConfirm} finalFocus={trigger} onConfirm={remove} />
  </>;
}

export function StickerCollection({ view, session, t, locale, add, edit, replace, remove, selected, onSelect,
  selecting, setSelecting, delivery, download, trim, staticQuick }: {
  view: StickerView; session: StickerSession; t: Translate; locale: string;
  add: () => void; edit: (id: number) => void; replace: (id: number) => void; remove: (ids: ReadonlySet<number>) => void;
  selected: ReadonlySet<number>; onSelect: (ids: Set<number>) => void; selecting: boolean; setSelecting: (on: boolean) => void;
  delivery: StickerDeliveryState; download: ReactNode; trim?: (item: StickerItem) => void; staticQuick: boolean;
}) {
  const [background, setBackground] = useState<PreviewBackground>('checker');
  const [scene, setScene] = useState(false);
  const [confirm, setConfirm] = useState<'all' | 'selected'>();
  const collectionTrigger = useRef<HTMLButtonElement>(null);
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
  const states = stateOrder.filter(state => counts[state] > 0 && (!staticQuick || state !== 'ready'));
  const toggle = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelect(next);
  };

  return <section className={s.collectionGrid} data-sticker-grid data-selecting={selecting || undefined}
    aria-label={t('telegram-sticker-maker.collection')}>
    <div className={s.collectionGridHeader}>
      <div className={s.collectionSummary}>
        <strong>{t('telegram-sticker-maker.itemCount', { count: itemCount })}</strong>
        {!!states.length && <p className={s.collectionStatus} role="status">
          {states.map(state => <span key={state} data-state={state}>
            {t(stateLabels[state])} {counts[state]}
          </span>)}
        </p>}
      </div>
      <div className={s.actionRow}>
        <Button size="compact" variant="ghost" onClick={add}>
          <FolderOpenIcon size={16} aria-hidden />{t('telegram-sticker-maker.addAssets')}
        </Button>
        <Button size="compact" variant={selecting ? 'secondary' : 'ghost'} onClick={() => {
          if (selecting) onSelect(new Set());
          setSelecting(!selecting);
        }}>{selectionLabel}</Button>
        {staticQuick ? <Tooltip content={t('telegram-sticker-maker.scene')}>
          <IconButton size="compact" variant={scene ? 'secondary' : 'ghost'} label={t('telegram-sticker-maker.scene')}
            aria-pressed={scene} onClick={() => setScene(!scene)}><ImageIcon size={18} aria-hidden /></IconButton>
        </Tooltip> : <>
          <PreviewBackdropMenu value={background} onChange={setBackground} t={t} />
          <DropdownMenu trigger={<IconButton ref={collectionTrigger} size="compact" variant="ghost" label={collectionActions} title={collectionActions}>
            <DotsThreeIcon size={20} weight="bold" aria-hidden />
          </IconButton>}>
            <MenuItem label={t('telegram-sticker-maker.scene')} onSelect={() => setScene(!scene)} />
            <MenuItem label={t('telegram-sticker-maker.clearCollection')} onSelect={() => setConfirm('all')} intent="danger" />
          </DropdownMenu>
        </>}
        <ConfirmDialog open={confirm === 'all'} onOpenChange={open => setConfirm(open ? 'all' : undefined)} danger
          title={t('telegram-sticker-maker.clearCollection')}
          description={t('telegram-sticker-maker.confirmClear', { count: all.size })}
          confirmLabel={t('telegram-sticker-maker.clearCollection')} cancelLabel={t('telegram-sticker-maker.cancelAction')}
          onConfirm={() => remove(all)} finalFocus={staticQuick ? undefined : collectionTrigger}
          trigger={staticQuick ? <IconButton size="compact" variant="ghost"
            label={t('telegram-sticker-maker.clearCollection')} title={t('telegram-sticker-maker.clearCollection')}>
            <TrashIcon size={18} aria-hidden />
          </IconButton> : undefined} />
      </div>
      {download}
    </div>
    {staticQuick && <div className={s.collectionBackdropRow}>
      <span>{t('telegram-sticker-maker.background')}</span>
      <PreviewBackdropControl value={background} onChange={setBackground} t={t} />
    </div>}
    {selecting && <div className={s.collectionSelection}>
      <span role="status">{t('telegram-sticker-maker.selectedCount', { count: selected.size })}</span>
      <Button size="compact" variant="ghost" onClick={() => onSelect(selected.size === itemCount ? new Set() : all)}>
        {t(selected.size === itemCount ? 'telegram-sticker-maker.deselectAll' : 'telegram-sticker-maker.selectAll')}
      </Button>
      <ConfirmDialog open={confirm === 'selected'} onOpenChange={open => setConfirm(open ? 'selected' : undefined)} danger
        title={t('telegram-sticker-maker.removeSelected')}
        description={t('telegram-sticker-maker.confirmRemoveSelected', { count: selected.size })}
        confirmLabel={t('telegram-sticker-maker.removeSelected')} cancelLabel={t('telegram-sticker-maker.cancelAction')}
        onConfirm={() => remove(selected)} trigger={staticQuick ? <IconButton size="compact" variant="ghost" disabled={!selected.size}
          label={t('telegram-sticker-maker.removeSelected')} title={t('telegram-sticker-maker.removeSelected')}>
          <TrashIcon size={18} aria-hidden />
        </IconButton> : <Button size="compact" variant="ghost" disabled={!selected.size}>
          {t('telegram-sticker-maker.removeSelected')}
        </Button>} />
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
        const needsRange = needsClip(item);
        const openClip = () => { setPlaying(undefined); trim?.(item); };
        return <>
          <div className={s.tilePreview} data-backdrop={background} data-scene={sceneTarget}>
            <StickerThumbnail item={item} media={animating} animate={video && isPlaying}
              stop={() => setPlaying(previous => previous === item.id ? undefined : previous)} />
          </div>
          {selecting && <label className={s.tileSelectTarget}>
            <input className={s.tileSelect} type="checkbox" checked={selected.has(item.id)}
              aria-label={t('telegram-sticker-maker.selectItem', { name })} onChange={() => toggle(item.id)} />
          </label>}
          <div className={s.tileInfo}>
            <span className={s.tileName} title={name}>{name}</span>
            <span className={s.tileMeta} data-sticker-status={item.output?.status ?? item.issue ?? item.state}>
              {item.state === 'ready' && item.output ? formatBytes(item.output.bytes, locale) : stickerStatus(item, t)}
            </span>
          </div>
          {trim && needsRange && <Button className={s.clipCardAction} size="compact" variant="ghost" onClick={openClip}>
            {t('telegram-sticker-maker.chooseClip')}
          </Button>}
          <div className={s.tileActions}>
            {video && <IconButton size="compact" variant="ghost" label={playLabel} title={playLabel} aria-pressed={isPlaying}
              onClick={() => setPlaying(isPlaying ? undefined : item.id)}>
              {isPlaying ? <PauseIcon size={16} aria-hidden /> : <PlayIcon size={16} aria-hidden />}
            </IconButton>}
            <StickerActionsMenu item={item} t={t} replace={() => replace(item.id)} remove={() => remove(ids)}>
              {item.state === 'ready' && item.output && <MenuItem
                label={staticQuick ? t('telegram-sticker-maker.export')
                  : t('telegram-sticker-maker.downloadFileType', { type: stickerFormatLabels[delivery.options.csv ? 'zip' : item.output.format] })}
                disabled={delivery.job.busy} onSelect={() => delivery.start(ids)} />}
              {!!(animating ? item.media : item.source) && <MenuItem label={t('telegram-sticker-maker.edit')} onSelect={() => edit(item.id)} />}
              {trim && item.media && !needsRange && <MenuItem label={t('telegram-sticker-maker.chooseClip')} onSelect={openClip} />}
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
