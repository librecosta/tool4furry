import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { ArrowCounterClockwiseIcon, ArrowRightIcon, ArrowsLeftRightIcon, ArrowUDownLeftIcon, ArrowUDownRightIcon,
  CaretDownIcon, FolderOpenIcon, GridFourIcon, TrashIcon, XIcon } from '@phosphor-icons/react';
import { MenuItem, MenuSeparator } from '../../ui/ActionMenu';
import motion from '../../styles/motion.module.scss';
import { Button, IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Tooltip } from '../../ui/Tooltip';
import type { ToolProps } from '../types';
import { translator } from '../../i18n/runtime';
import type { StickerScope } from './settings';
import { mediaKey, StickerSession, type StickerView } from './session';
import { StickerCanvas, type StickerCanvasEditing, type StickerPreviewState } from './StickerCanvas';
import { needsClip, QuickClipEditor } from './QuickClipEditor';
import { AnimationWorkbench, type AnimationView } from './AnimationWorkbench';
import { SingleStickerEncoding, StickerInspector, StickerRemovalTools } from './StickerInspector';
import { StickerCollection, StickerActionsMenu, StickerRail, StickerRemoveConfirmation } from './StickerCollection';
import { SingleStickerResult, StickerAssetName, StickerDelivery, StickerOutputSummary, useStickerDelivery } from './StickerDelivery';
import { usePreviewUrl } from './preview';
import mediaNotice from '../video-frame-extractor/mediabunny.NOTICE.txt?url&no-inline';
import animationNotice from './animation.NOTICE.txt?url&no-inline';
import s from './TelegramStickerMaker.module.scss';

const targets = { sticker: 'telegram-sticker-maker.sticker', emoji: 'telegram-sticker-maker.emoji', icon: 'telegram-sticker-maker.icon' } as const;
const workflows = { photo: 'telegram-sticker-maker.photo', artwork: 'telegram-sticker-maker.artwork',
  animation: 'telegram-sticker-maker.animation' } as const;
const accept = 'image/*,.apng,.avif,video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';

export default function TelegramStickerMaker({ locale }: ToolProps) {
  const t = translator(locale);
  const [updated, setUpdated] = useState<StickerView>();
  const [session] = useState(() => new StickerSession(setUpdated));
  const view = updated ?? session.view;
  const { current } = view;
  const delivery = useStickerDelivery(session, locale);
  const [mode, setMode] = useState<'quick' | 'advanced'>('quick');
  const [scope, setScope] = useState<StickerScope>('current');
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [clipId, setClipId] = useState<number>();
  const [dismissedClip, setDismissedClip] = useState<string>();
  const [parametersOpen, setParametersOpen] = useState(false);
  const parametersId = useId();
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [cropOpen, setCropOpen] = useState(false);
  const addInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const removeTrigger = useRef<HTMLButtonElement>(null);
  const replacing = useRef<number>(undefined);
  const previews = useRef(new Map<number, StickerPreviewState>());
  const animationPreviews = useRef(new Map<number, AnimationView>());
  const animating = view.workflow === 'animation';
  const original = usePreviewUrl(current?.source?.blob);
  const encoded = usePreviewUrl(animating ? undefined : current?.output?.blob ?? (current?.composition ? undefined : current?.preview));
  const advanced = mode === 'advanced';
  const batch = view.items.length > 1;
  const advancedSingleStatic = advanced && !batch && !animating;
  const position = view.items.findIndex(item => item.id === current?.id) + 1;
  const quickCollection = batch && !advanced;
  const clipItem = !advanced && animating ? view.items.find(item => item.id === clipId && item.media) : undefined;
  const clipRequired = !advanced && !batch && animating && current && needsClip(current) ? mediaKey(current) : undefined;
  const inlineClip = clipRequired !== undefined && dismissedClip !== clipRequired;
  const awaitingClip = clipRequired !== undefined && !inlineClip;
  const cropping = advanced && cropOpen;
  const inspectorScope = batch ? scope : 'current';
  const selection = new Set(view.items.filter(item => selected.has(item.id)).map(item => item.id));
  const downloadIds = quickCollection ? (selection.size ? selection : undefined) : current && new Set([current.id]);
  const download = current && ((advanced && !advancedSingleStatic) || quickCollection) && <StickerDelivery
    delivery={delivery} plan={delivery.plan(downloadIds)} ids={downloadIds}
    view={view} t={t} current={advanced} selected={advanced ? selection : undefined} />;
  const add = () => addInput.current?.click();
  const replace = (id: number) => {
    replacing.current = id;
    replaceInput.current?.click();
  };
  const receive = (files: File[]) => session.add(files);
  const activate = (id: number) => {
    setCropOpen(false);
    session.select(id);
  };
  const edit = (id: number) => {
    session.commitGesture();
    activate(id);
    if (!advanced) {
      setScope('current');
      setMode('advanced');
    }
    setCollectionOpen(false);
  };
  const remove = (ids: ReadonlySet<number>) => {
    if (current && ids.has(current.id)) setCropOpen(false);
    if (clipId !== undefined && ids.has(clipId)) setClipId(undefined);
    for (const id of ids) {
      previews.current.delete(id);
      animationPreviews.current.delete(id);
    }
    setSelected(previous => new Set([...previous].filter(id => !ids.has(id))));
    const remaining = view.items.filter(item => !ids.has(item.id)).length;
    if (remaining <= 1) setCollectionOpen(false);
    if (!remaining) setSelecting(false);
    session.remove(ids);
  };

  useEffect(() => () => session.dispose(), [session]);
  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable]')) return;
      const files = Array.from(event.clipboardData?.files ?? []).filter(file => /^(image|video)\//.test(file.type));
      if (!files.length) return;
      event.preventDefault();
      session.add(files);
    };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  }, [session]);
  const toggleCrop = () => {
    session.commitGesture();
    setCropOpen(value => !value);
  };
  const drop = (event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    receive(Array.from(event.dataTransfer.files));
  };
  const onCrop: StickerCanvasEditing['crop'] = crop => {
    const last = session.view.current?.local.geometry.crop;
    if (last && last.x === crop.x && last.y === crop.y && last.width === crop.width && last.height === crop.height) return;
    session.setGeometry({ crop }, true);
  };

  const editing: StickerCanvasEditing | undefined = advanced && current ? {
    geometry: current.local.geometry, cropping, crop: onCrop, toggleCrop,
    endCrop: () => session.commitGesture(),
    changeGeometry: geometry => session.setGeometry(geometry),
  } : undefined;
  const collection = <StickerCollection view={view} session={session} t={t} locale={locale} add={add} edit={edit}
    replace={replace} remove={remove} selected={selection} onSelect={setSelected} selecting={selecting}
    setSelecting={setSelecting} delivery={delivery} download={quickCollection ? download : undefined} quick={!advanced}
    trim={quickCollection && animating ? item => setClipId(item.id) : undefined} />;

  const singleAssetActions = current && <>
    <Tooltip content={t('telegram-sticker-maker.replaceAsset')}>
      <IconButton variant="ghost" size="compact" label={t('telegram-sticker-maker.replaceAsset')} onClick={() => replace(current.id)}>
        <ArrowsLeftRightIcon size={18} aria-hidden />
      </IconButton>
    </Tooltip>
    <Tooltip content={t('telegram-sticker-maker.removeAsset')}>
      <IconButton ref={removeTrigger} variant="ghost" size="compact" label={t('telegram-sticker-maker.removeAsset')} onClick={() => setRemoveOpen(true)}>
        <TrashIcon size={18} aria-hidden />
      </IconButton>
    </Tooltip>
    <StickerRemoveConfirmation item={current} t={t} open={removeOpen} onOpenChange={setRemoveOpen}
      finalFocus={removeTrigger} onConfirm={() => remove(new Set([current.id]))} />
  </>;

  return <section data-telegram-sticker-maker data-mode={mode} aria-labelledby="tool-heading" className={s.shell}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }} onDrop={drop}>
    {animating && <><link rel="license" href={mediaNotice} /><link rel="license" href={animationNotice} /></>}
    <header className={s.toolbar}>
      <div className={s.choices}>
        <SegmentedControl label={t('telegram-sticker-maker.workflow')} value={view.workflow} density="compact" itemClassName={s.toolbarSegment}
          items={(Object.keys(workflows) as (keyof typeof workflows)[]).map(value => ({ value, label: t(workflows[value]) }))}
          onValueChange={value => {
            if (view.workflow === value) return;
            setCropOpen(false);
            setClipId(undefined);
            session.setWorkflow(value);
          }} />
        <div className={s.outputChoices}>
          <ArrowRightIcon size={18} aria-hidden />
          <SegmentedControl label={t('telegram-sticker-maker.target')} value={view.target} density="compact" itemClassName={s.toolbarSegment}
            items={(Object.keys(targets) as (keyof typeof targets)[]).map(value => ({ value, label: t(targets[value]) }))}
            onValueChange={value => session.setTarget(value)} />
        </div>
      </div>
      <SegmentedControl className={s.modeChoices} label={t('telegram-sticker-maker.mode')} value={mode} density="compact"
        itemClassName={s.toolbarSegment} items={[
        { value: 'quick', label: t('telegram-sticker-maker.quick') }, { value: 'advanced', label: t('telegram-sticker-maker.advanced') },
      ]} onValueChange={next => {
        if (next === mode) return;
        session.commitGesture();
        setMode(next);
        setCollectionOpen(false);
        setClipId(undefined);
        setCropOpen(false);
        if (next === 'advanced') setScope('current');
      }} />
    </header>
    {!current && <div className={s.intake}>
      <FileDropzone label={t(animating ? 'telegram-sticker-maker.mediaIntake' : 'telegram-sticker-maker.intake')}
        hint={t(animating ? 'telegram-sticker-maker.mediaPaste' : 'telegram-sticker-maker.paste')} accent="lavender"
        accept={accept} multiple onFilesReceived={receive}
        issueMessages={{ type: t('telegram-sticker-maker.unsupported'), size: t('telegram-sticker-maker.tooLarge'), count: '' }} />
    </div>}
    {quickCollection && collection}
    {inlineClip && current && <QuickClipEditor key={mediaKey(current)} item={current} view={view} session={session} t={t}
      onCancel={() => setDismissedClip(mediaKey(current))} />}
    {current && !quickCollection && !inlineClip && <div className={advanced ? s.workspace : s.quickWorkspace}>
      <div className={s.canvasColumn}>
        {advanced && <header className={s.assetHeader}>
          <div className={s.assetIdentity}>
            <StickerAssetName key={mediaKey(current)} item={current} t={t}
              options={advancedSingleStatic ? delivery.options : undefined}
              onRename={name => {
                if (advancedSingleStatic && delivery.options.naming !== 'original') {
                  delivery.setOptions({ ...delivery.options, naming: 'original' });
                }
                session.rename(current.id, name);
              }} />
            {batch && <span className={s.assetPosition}
              aria-label={t('telegram-sticker-maker.assetPosition', { index: position, count: view.items.length })}>
              {position} / {view.items.length}
            </span>}
          </div>
          <div className={s.assetActions}>
            <Tooltip content={t('telegram-sticker-maker.undo')}><IconButton size="compact" label={t('telegram-sticker-maker.undo')}
              variant="ghost" disabled={!view.canUndo} onClick={() => session.undo()}><ArrowUDownLeftIcon size={18} aria-hidden /></IconButton></Tooltip>
            <Tooltip content={t('telegram-sticker-maker.redo')}><IconButton size="compact" label={t('telegram-sticker-maker.redo')}
              variant="ghost" disabled={!view.canRedo} onClick={() => session.redo()}><ArrowUDownRightIcon size={18} aria-hidden /></IconButton></Tooltip>
            {batch ? <Dialog.Root open={collectionOpen} onOpenChange={setCollectionOpen}>
              <Dialog.Trigger render={<Button size="compact" variant="ghost" aria-label={t('telegram-sticker-maker.browseCollection')}
                title={t('telegram-sticker-maker.browseCollection')}
                aria-description={selection.size ? t('telegram-sticker-maker.selectedCount', { count: selection.size }) : undefined} />}>
                <GridFourIcon size={18} aria-hidden />
                {selection.size > 0 && <span className={s.assetPosition} aria-hidden>
                  {selection.size}
                </span>}
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Backdrop className={[s.collectionBackdrop, motion.backdrop].join(' ')} />
                <Dialog.Popup className={[s.collectionDialog, motion.dialog].join(' ')}>
                  <header className={s.collectionBar}>
                    <Dialog.Title>{t('telegram-sticker-maker.collection')}</Dialog.Title>
                    <Dialog.Close render={<IconButton variant="ghost" size="compact" label={t('telegram-sticker-maker.closeCollection')}>
                      <XIcon size={20} aria-hidden />
                    </IconButton>} />
                  </header>
                  <div className={s.collectionScroll}>{collection}</div>
                </Dialog.Popup>
              </Dialog.Portal>
            </Dialog.Root> : <Tooltip content={t('telegram-sticker-maker.addAssets')}>
              <IconButton size="compact" variant="ghost" label={t('telegram-sticker-maker.addAssets')} onClick={add}>
                <FolderOpenIcon size={18} aria-hidden />
              </IconButton>
            </Tooltip>}
            {advancedSingleStatic ? singleAssetActions : <StickerActionsMenu item={current} t={t} replace={() => replace(current.id)} remove={() => remove(new Set([current.id]))}
              collectionActions={batch && <><MenuSeparator />
                <MenuItem label={t('telegram-sticker-maker.resetAll')} onSelect={() => { setCropOpen(false); session.reset('all'); }} />
              </>} />}
          </div>
        </header>}
        {animating && current.media ? <AnimationWorkbench key={`${current.id}:${current.revision}`} item={current}
          view={view} session={session} advanced={advanced} editing={editing} suspended={!!clipItem || collectionOpen} t={t}
          chooseClip={advanced || awaitingClip ? undefined : () => setClipId(current.id)}
          saved={previews.current.get(current.id)} onPreviewChange={state => { previews.current.set(current.id, state); }}
          animation={animationPreviews.current.get(current.id)}
          onAnimationChange={state => { animationPreviews.current.set(current.id, state); }} />
          : !animating && current.source && original ? <StickerCanvas key={`${current.id}:${current.revision}`} source={current.source}
          original={original} encoded={encoded} pixels={current.composition} outputSize={current.output} editing={editing} t={t}
          updating={current.state === 'queued' || current.state === 'processing'}
          saved={previews.current.get(current.id)} onPreviewChange={state => { previews.current.set(current.id, state); }} />
          : <div className={s.canvasEmpty}><span>{current.file.name}</span></div>}
        {advancedSingleStatic && <SingleStickerResult item={current} session={session} t={t} locale={locale} delivery={delivery}
          encoding={<SingleStickerEncoding view={view} session={session} t={t} />} />}
        {batch && advanced && <StickerRail view={view} t={t} add={add} activate={activate} />}
      </div>
      {advanced ? <aside aria-label={t('telegram-sticker-maker.settings')} className={advancedSingleStatic ? `${s.inspector} ${s.singleInspector}` : s.inspector}
        data-sticker-inspector data-scope={inspectorScope} data-parameters-open={parametersOpen || undefined}>
        <header className={s.inspectorHeader}>
          {batch && <SegmentedControl<StickerScope> className={s.inspectorScope} label={t('telegram-sticker-maker.settingsScope')} value={scope}
            layout="fill" density="compact" items={[
              { value: 'current', label: t('telegram-sticker-maker.currentSticker') },
              { value: 'global', label: t('telegram-sticker-maker.globalSettings') },
            ]} onValueChange={value => { session.commitGesture(); setScope(value); }} />}
          <Tooltip content={t(inspectorScope === 'current' ? 'telegram-sticker-maker.resetCurrent' : 'telegram-sticker-maker.resetGlobal')}>
            <IconButton size="compact" variant="ghost" label={t(inspectorScope === 'current' ? 'telegram-sticker-maker.resetCurrent' : 'telegram-sticker-maker.resetGlobal')}
              onClick={() => { if (inspectorScope === 'current') setCropOpen(false); session.reset(inspectorScope); }}>
              <ArrowCounterClockwiseIcon size={18} aria-hidden />
            </IconButton>
          </Tooltip>
          {!advancedSingleStatic && <Button className={s.parametersToggle} size="compact" variant="ghost" aria-expanded={parametersOpen} aria-controls={parametersId}
            onClick={() => setParametersOpen(!parametersOpen)}>
            {t('telegram-sticker-maker.settings')}<CaretDownIcon size={14} aria-hidden />
          </Button>}
          {advancedSingleStatic && <StickerRemovalTools view={view} session={session} t={t} />}
        </header>
        <div className={s.inspectorScroll} id={parametersId}>
          <StickerInspector key={view.workflow} view={view} scope={inspectorScope} t={t} session={session} singleStatic={advancedSingleStatic} />
        </div>
        {!advancedSingleStatic && <StickerOutputSummary item={current} session={session} t={t} locale={locale}>{download}</StickerOutputSummary>}
      </aside> : <SingleStickerResult item={current} session={session} t={t} locale={locale} delivery={delivery}
        chooseClip={awaitingClip ? () => setDismissedClip(undefined) : undefined} />}
    </div>}
    {!advanced && current && !batch && <div className={s.quickFooter}>
      <div className={s.actionRow}>
        <Button size="compact" variant="ghost" onClick={add}>
          <FolderOpenIcon size={16} aria-hidden />{t('telegram-sticker-maker.addAssets')}
        </Button>
        {singleAssetActions}
      </div>
      <span className={s.publishPreview}>{t('telegram-sticker-maker.publishPreview')}</span>
    </div>}
    <Dialog.Root open={!!clipItem} onOpenChange={open => { if (!open) setClipId(undefined); }}>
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
            {clipItem && <QuickClipEditor key={`${clipItem.id}:${clipItem.revision}`} item={clipItem} view={view} session={session}
              t={t} onCancel={() => setClipId(undefined)} onUse={() => setClipId(undefined)} />}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <input hidden multiple type="file" ref={addInput} accept={accept} data-sticker-intake="add" aria-label={t('telegram-sticker-maker.add')}
      onChange={event => {
        receive(Array.from(event.currentTarget.files ?? []));
        event.currentTarget.value = '';
      }} />
    <input hidden type="file" ref={replaceInput} accept={accept} data-sticker-intake="replace" aria-label={t('telegram-sticker-maker.replace')}
      onChange={event => {
        const file = event.currentTarget.files?.[0];
        const id = replacing.current ?? session.view.current?.id;
        if (file && id !== undefined) {
          previews.current.delete(id);
          animationPreviews.current.delete(id);
          setCropOpen(false);
          session.replace(id, file);
        }
        replacing.current = undefined;
        event.currentTarget.value = '';
      }} />
  </section>;
}
