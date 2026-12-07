import { useEffect, useRef, useState, type DragEvent } from 'react';
import { ArrowUDownLeftIcon, ArrowUDownRightIcon, FolderOpenIcon, TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { Tooltip } from '../../ui/Tooltip';
import type { ToolProps } from '../types';
import { translator } from '../../i18n/runtime';
import type { StickerTarget, StickerWorkflow } from './spec';
import type { StickerScope } from './settings';
import { StickerSession, type StickerView } from './session';
import { StickerCanvas, type StickerPreviewState } from './StickerCanvas';
import { AnimationWorkbench, type AnimationView } from './AnimationWorkbench';
import { StickerInspector } from './StickerInspector';
import { AdvancedStickerGrid, QuickStickerCollection, StickerActionsMenu, StickerRail } from './StickerCollection';
import { QuickDelivery, QuickStickerResult, StickerDelivery, StickerDownload, StickerItemDetails, useStickerDelivery } from './StickerDelivery';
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
  const [grid, setGrid] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [cropOpen, setCropOpen] = useState(false);
  const addInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<number>(undefined);
  const previews = useRef(new Map<number, StickerPreviewState>());
  const animationPreviews = useRef(new Map<number, AnimationView>());
  const animating = view.workflow === 'animation';
  const original = usePreviewUrl(current?.source?.blob);
  const encoded = usePreviewUrl(animating ? undefined : current?.output?.blob ?? (current?.composition ? undefined : current?.preview));
  const advanced = mode === 'advanced';
  const batch = view.items.length > 1;
  const showGrid = batch && (!advanced || grid);
  const cropping = advanced && cropOpen;
  const inspectorScope = batch ? scope : 'current';
  const selection = new Set(view.items.filter(item => selected.has(item.id)).map(item => item.id));
  const downloadIds = batch ? (selection.size ? selection : undefined) : current && new Set([current.id]);
  const quickPlan = !advanced && current ? delivery.plan(downloadIds) : undefined;
  const quickDownload = quickPlan && <QuickDelivery delivery={delivery} plan={quickPlan} ids={downloadIds} view={view} t={t} />;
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
    setMode('advanced');
    setScope('current');
    setGrid(false);
  };
  const remove = (ids: ReadonlySet<number>) => {
    if (current && ids.has(current.id)) setCropOpen(false);
    for (const id of ids) {
      previews.current.delete(id);
      animationPreviews.current.delete(id);
    }
    setSelected(previous => new Set([...previous].filter(id => !ids.has(id))));
    if (view.items.every(item => ids.has(item.id))) setSelecting(false);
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
  const onCrop = (crop: NonNullable<NonNullable<typeof current>['local']['geometry']['crop']>) => {
    const last = session.view.current?.local.geometry.crop;
    if (last && last.x === crop.x && last.y === crop.y && last.width === crop.width && last.height === crop.height) return;
    session.setGeometry({ crop }, true);
  };

  return <section data-telegram-sticker-maker data-mode={mode} aria-labelledby="tool-heading" className={s.shell}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }} onDrop={drop}>
    {animating && <><link rel="license" href={mediaNotice} /><link rel="license" href={animationNotice} /></>}
    <header className={s.toolbar}>
      <div className={s.choices}>
        <SelectField label={t('telegram-sticker-maker.workflow')} value={view.workflow}
          options={Object.entries(workflows).map(([value, key]) => ({ value, label: t(key) }))}
          onValueChange={value => { if (value) { setCropOpen(false); session.setWorkflow(value as StickerWorkflow); } }} />
        <SelectField label={t('telegram-sticker-maker.target')} value={view.target}
          options={Object.entries(targets).map(([value, key]) => ({ value, label: t(key) }))}
          onValueChange={value => { if (value) session.setTarget(value as StickerTarget); }} />
      </div>
      <SegmentedControl label={t('telegram-sticker-maker.mode')} value={mode} items={[
        { value: 'quick', label: t('telegram-sticker-maker.quick') }, { value: 'advanced', label: t('telegram-sticker-maker.advanced') },
      ]} onValueChange={next => {
        if (next === mode) return;
        session.commitGesture();
        setMode(next);
        setGrid(false);
        setCropOpen(false);
        if (next === 'advanced') setScope(batch ? 'global' : 'current');
      }} />
    </header>
    {!current && <div className={s.intake}>
      <FileDropzone label={t(animating ? 'telegram-sticker-maker.mediaIntake' : 'telegram-sticker-maker.intake')}
        hint={t(animating ? 'telegram-sticker-maker.mediaPaste' : 'telegram-sticker-maker.paste')} accent="lavender"
        accept={accept} multiple onFilesReceived={receive}
        issueMessages={{ type: t('telegram-sticker-maker.unsupported'), size: t('telegram-sticker-maker.tooLarge'), count: '' }} />
    </div>}
    {showGrid && (advanced
      ? <AdvancedStickerGrid view={view} session={session} selected={selection} onSelect={next => {
        setSelected(next);
        if (next.size) setSelecting(true);
      }} edit={edit} remove={remove} t={t} locale={locale} back={() => setGrid(false)} />
      : <QuickStickerCollection view={view} session={session} t={t} locale={locale} add={add} edit={edit}
        replace={replace} remove={remove} selected={selection} onSelect={setSelected} selecting={selecting}
        setSelecting={setSelecting} delivery={delivery} download={quickDownload} />)}
    {current && !showGrid && <div className={advanced ? s.workspace : s.quickWorkspace} data-collection={batch || undefined} data-animation={animating || undefined}>
      <div className={s.canvasColumn}>
        {animating && current.media ? <AnimationWorkbench key={`${current.id}:${current.revision}`} item={current}
          view={view} session={session} advanced={advanced} cropping={cropping} t={t}
          saved={previews.current.get(current.id)} onPreviewChange={state => { previews.current.set(current.id, state); }}
          animation={animationPreviews.current.get(current.id)}
          onAnimationChange={state => { animationPreviews.current.set(current.id, state); }} onCrop={onCrop} onToggleCrop={toggleCrop} />
          : !animating && current.source && original ? <StickerCanvas key={`${current.id}:${current.revision}`} source={current.source}
          original={original} encoded={encoded} pixels={current.composition} crop={current.local.geometry.crop}
          cropping={cropping} onToggleCrop={toggleCrop} t={t} advanced={advanced}
          saved={previews.current.get(current.id)} onPreviewChange={state => { previews.current.set(current.id, state); }}
          onCrop={onCrop} onEndCrop={() => session.commitGesture()} />
          : <div className={s.canvasEmpty}><span>{current.file.name}</span></div>}
        {batch && advanced && <StickerRail view={view} session={session} t={t} add={add} activate={activate}
          grid={() => { session.commitGesture(); setCropOpen(false); setGrid(true); }} />}
      </div>
      {advanced ? <aside aria-label={t('telegram-sticker-maker.settings')} className={s.inspector}>
        <div className={s.inspectorScroll} data-sticker-inspector data-scope={inspectorScope}>
          {batch && <SegmentedControl<StickerScope> label={t('telegram-sticker-maker.settingsScope')} value={scope}
            layout="fill" density="compact" items={[
              { value: 'global', label: t('telegram-sticker-maker.globalSettings') },
              { value: 'current', label: t('telegram-sticker-maker.currentSticker') },
            ]} onValueChange={value => {
              session.commitGesture();
              setCropOpen(false);
              setScope(value);
            }} />}
          <StickerInspector key={view.workflow} view={view} scope={inspectorScope} t={t} session={session}
            cropping={cropping} toggleCrop={toggleCrop} />
          {inspectorScope === 'current' && <StickerItemDetails key={current.id}
            item={current} session={session} target={view.target} t={t} />}
        </div>
        <div className={s.outputArea}>
          <StickerDownload item={current} session={session} t={t} locale={locale} />
        </div>
      </aside> : <QuickStickerResult item={current} session={session} t={t} locale={locale}
        edit={() => edit(current.id)} name={quickPlan?.count ? quickPlan.entries[0].name : undefined}
        video={animating ? { ...view.global, ...current.local.fields } : undefined}>
        {quickDownload}
      </QuickStickerResult>}
    </div>}
    {!advanced && current && !batch && <div className={s.actionRow}>
      <Button size="compact" variant="ghost" onClick={add}>
        <FolderOpenIcon size={16} aria-hidden />{t('telegram-sticker-maker.addAssets')}
      </Button>
      <StickerActionsMenu item={current} t={t} replace={() => replace(current.id)} remove={() => remove(new Set([current.id]))} />
    </div>}
    {advanced && current && <footer className={s.actions}>
      {!batch && <Button size="sm" variant="ghost" onClick={add}>
        <FolderOpenIcon size={17} aria-hidden />{t('telegram-sticker-maker.add')}
      </Button>}
      {!showGrid && <Button size="sm" variant="ghost" onClick={() => replace(current.id)}>{t('telegram-sticker-maker.replace')}</Button>}
      {batch && !showGrid && <Button size="sm" variant="ghost" onClick={() => remove(new Set([current.id]))}>
        {t('telegram-sticker-maker.remove')}
      </Button>}
      <Button size="sm" variant="ghost" onClick={() => remove(new Set(view.items.map(item => item.id)))}>
        <TrashIcon size={17} aria-hidden />{t(batch ? 'telegram-sticker-maker.clearCollection' : 'telegram-sticker-maker.clear')}
      </Button>
      {!showGrid && <div className={s.history}>
        <Tooltip content={t('telegram-sticker-maker.undo')}><IconButton size="compact" label={t('telegram-sticker-maker.undo')}
          variant="ghost" disabled={!view.canUndo} onClick={() => session.undo()}><ArrowUDownLeftIcon size={18} aria-hidden /></IconButton></Tooltip>
        <Tooltip content={t('telegram-sticker-maker.redo')}><IconButton size="compact" label={t('telegram-sticker-maker.redo')}
          variant="ghost" disabled={!view.canRedo} onClick={() => session.redo()}><ArrowUDownRightIcon size={18} aria-hidden /></IconButton></Tooltip>
        <Button size="sm" variant="ghost" onClick={() => { setCropOpen(false); session.reset('current'); }}>
          {t('telegram-sticker-maker.resetCurrent')}
        </Button>
        {batch && <>
          <Button size="sm" variant="ghost" onClick={() => session.reset('global')}>{t('telegram-sticker-maker.resetGlobal')}</Button>
          <Button size="sm" variant="ghost" onClick={() => { setCropOpen(false); session.reset('all'); }}>{t('telegram-sticker-maker.resetAll')}</Button>
        </>}
      </div>}
    </footer>}
    {advanced && <StickerDelivery view={view} selected={selection} locale={locale} t={t} add={add} remove={remove} delivery={delivery} />}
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
