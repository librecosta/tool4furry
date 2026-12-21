import { failureCode } from '../image/types';
import { useImagePaste } from '../image/use-image-paste';
import { FirstFrame, intakeError } from '../image/IntakeNotice';
import { imageHint } from '../image/formats';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowArcLeftIcon, ArrowArcRightIcon, ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ArrowsOutCardinalIcon,
  ArrowUUpLeftIcon, CopyIcon, CropIcon, FolderOpenIcon, ImagesIcon, PlusIcon, ScissorsIcon, SortAscendingIcon, StarIcon, TrashIcon } from '@phosphor-icons/react';
import { DropdownMenu, MenuItem } from '../../ui/ActionMenu';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import type { GalleryDrop } from '../comic-page-organizer/use-gallery-drag';
import { sourceFilenameStem } from '../file-naming';
import { saveBlob } from '../general/ui';
import { detectCapabilities } from '../image/browser-codec';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { resolveImageLimits } from '../image/limits';
import { acceptsEditShortcut, editShortcut, historyShortcut } from '../image/preview-shortcuts';
import { ImageResources } from '../image/resources';
import { extension } from '../image/types';
import { imageAccept, planIntake } from '../image-converter/intake';
import { fullCrop } from '../image-resize-crop/geometry';
import type { ToolMode } from '../processing-state';
import type { ToolProps } from '../types';
import { centered, fitFor, layout, rotatedSize, rotatePhoto, sameFocus, type Settings } from './layout';
import { History, importPhotos, movePhoto, sorted, type Material } from './materials';
import { stitchMessages } from './messages';
import { PhotoEditor, type Edit, type EditChange } from './PhotoEditor';
import { Preview } from './Preview';
import { exportStitch } from './render';
import { SettingsPanel } from './SettingsPanel';
import { templates } from './templates';
import { Track } from './Track';
import s from './ImageStitcher.module.scss';

export default function ImageStitcher({ locale }: ToolProps) {
  const t = stitchMessages(locale);
  const [history] = useState(() => new History(resolveImageLimits(typeof window === 'undefined' ? {} : {
    userAgent: navigator.userAgent, coarsePointer: window.matchMedia('(pointer: coarse)').matches,
  })));
  const { limits } = history;
  const [doc, setDoc] = useState(history.current);
  const [mode, setMode] = useState<ToolMode>('quick');
  const [selected, setSelected] = useState('');
  const [reveal, setReveal] = useState<{ id: string }>();
  const [edit, setEdit] = useState<Edit>();
  const [avif, setAvif] = useState(false);
  const [webp, setWebp] = useState(false);
  const [issue, setIssue] = useState<'capacity' | 'skipped' | 'failed' | { message: string }>();
  const [phase, setPhase] = useState<'reading' | 'rendering'>();
  const [progress, setProgress] = useState(0);
  const task = useRef<AbortController>(undefined);
  const counter = useRef(0);
  const preview = useRef<GalleryDrop>(null);
  const shell = useRef<HTMLElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const replacing = useRef<string>(undefined);
  const { settings } = doc, photos = edit?.photos ?? doc.photos;
  const index = Math.max(0, photos.findIndex(p => p.id === selected)), photo = photos[index];
  const plan = useMemo(() => layout(photos, settings), [photos, settings]);
  const tiled = settings.layout === 'grid' || settings.layout === 'layouts';
  const hasMain = settings.layout === 'layouts' && templates.find(v => v.id === settings.template)?.main;
  const original = photo && fullCrop(rotatedSize(photo));
  const canReset = photo && (photo.crop.width !== original.width || photo.crop.height !== original.height ||
    photo.focus.x !== centered.x || photo.focus.y !== centered.y || photo.focus.zoom !== 1);
  const busy = !!phase;

  useEffect(() => {
    void detectCapabilities(new ImageResources(), limits).then(caps => { setWebp(caps.webp.supported); setAvif(caps.avif.supported); });
    return () => { task.current?.abort(); history.dispose(); };
  }, [history, limits]);

  function select(id: string) {
    setSelected(id);
    setReveal({ id });
  }
  function commit(next: Material[], config = settings, group?: string) {
    setIssue(undefined);
    setDoc(history.commit({ photos: next, settings: config }, group));
  }
  function change(patch: Partial<Settings>, group?: string) {
    commit(doc.photos, { ...history.current.settings, ...patch }, group);
  }
  function step(direction: 'undo' | 'redo') {
    setIssue(undefined);
    const next = history.step(direction);
    setDoc(next);
    if (next.photos.length && !next.photos.some(p => p.id === selected)) select(next.photos[0].id);
    if (!next.photos.length) shell.current?.focus({ preventScroll: true });
  }
  function remove(id: string) {
    const next = photos.filter(p => p.id !== id);
    if (photo.id === id && next.length) select(next[Math.min(index, next.length - 1)].id);
    commit(next);
  }
  function duplicate() {
    if (!planIntake([photo.file], photos, limits).accepted.length) return setIssue('capacity');
    const importIndex = ++counter.current;
    const copy = { ...photo, id: String(importIndex), importIndex };
    commit(photos.toSpliced(index + 1, 0, copy));
    select(copy.id);
  }
  function reorder(id: string, to: number, swap: boolean, follow = false) {
    if (busy || edit) return;
    const next = movePhoto(photos, photos.findIndex(p => p.id === id), to, swap);
    if (next === photos) return;
    commit(next);
    if (follow) select(id);
    else setSelected(id);
  }
  function modify(next: Material) {
    commit(photos.with(index, next));
  }
  function begin(type: Edit['type'], i: number) {
    setSelected(photos[i].id);
    setEdit({ type, index: i, photos });
  }
  function update(changes: EditChange) {
    setEdit(prev => {
      if (!prev) return prev;
      if (typeof changes !== 'function') {
        return { ...prev, photos: prev.photos.map(p => changes.find(c => c.id === p.id) ?? p) };
      }
      // Multiple pointer or wheel deltas can arrive before React paints.
      const p = prev.photos[prev.index], focus = changes(p);
      if (sameFocus(p.focus, focus)) return prev;
      return { ...prev, photos: prev.photos.with(prev.index, { ...p, focus }) };
    });
  }
  function finish(apply: boolean) {
    const changed = edit?.type === 'frame' ? !sameFocus(photo.focus, doc.photos[index].focus) : photos !== doc.photos;
    if (apply && changed) commit(photos);
    setEdit(undefined);
    shell.current?.focus({ preventScroll: true });
  }
  function pick(id?: string) {
    replacing.current = id;
    picker.current!.multiple = !id;
    picker.current!.click();
  }

  async function run(kind: 'reading' | 'rendering', work: (signal: AbortSignal) => Promise<void>) {
    if (task.current || edit) return;
    const controller = task.current = new AbortController();
    setPhase(kind);
    setIssue(undefined);
    setProgress(0);
    try { await work(controller.signal); }
    catch (error) {
      if (controller.signal.aborted) return;
      const code = failureCode(error);
      if (code === 'avifBudget' || code === 'avifLoad' || code === 'avifTimeout') setIssue({ message: t[code] });
      else setIssue(kind === 'reading' ? 'skipped' : 'failed');
    } finally {
      task.current = undefined;
      setPhase(undefined);
    }
  }
  function receive(files: File[], id?: string) {
    if (!files.length) return;
    void run('reading', async signal => {
      const existing = id ? photos.filter(p => p.id !== id) : photos;
      const { added, skipped, reason } = await importPhotos(id ? files.slice(0, 1) : files, existing, limits, signal,
        () => ++counter.current, setProgress);
      if (added.length) {
        if (id) commit(photos.map(p => p.id === id ? { ...added[0], id, importIndex: p.importIndex } : p));
        else {
          commit([...photos, ...added]);
          if (!photos.length) {
            setSelected(added[0].id);
            shell.current?.focus({ preventScroll: true });
          }
        }
      }
      if (skipped.length) {
        const message = intakeError(locale, reason) ?? t.skipped;
        setIssue({ message: skipped.slice(0, 3).join(', ') + (skipped.length > 3 ? '… · ' : ' · ') + message });
      }
    });
  }
  function save() {
    void run('rendering', async signal => {
      const blob = await exportStitch(photos, plan, settings, limits, signal, setProgress);
      signal.throwIfAborted();
      saveBlob(blob, `${sourceFilenameStem(photos[0].file.name, 180)}-stitched.${extension[settings.format]}`);
    });
  }
  function shortcut(e: KeyboardEvent<HTMLElement>) {
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    if (busy) {
      if (e.key === 'Escape') task.current?.abort();
      return;
    }
    if (edit) {
      if (e.key === 'Escape' || (e.key === 'Enter' && !(e.target as Element).closest('button'))) {
        e.preventDefault();
        finish(e.key === 'Enter');
      }
      return;
    }
    if (!acceptsEditShortcut(e)) return;
    if (photo && editShortcut(e) === 'DELETE') {
      e.preventDefault();
      if (!e.repeat) remove(photo.id);
      return;
    }
    const direction = e.metaKey && !e.shiftKey && e.key.toLowerCase() === 'y' ? 'redo' : historyShortcut(e);
    if (direction) { e.preventDefault(); step(direction); }
  }

  useImagePaste(busy || edit ? undefined : files => receive(files));
  return <section ref={shell} data-avoid-document-dock="" tabIndex={-1} aria-label={t.workspace} className={s.shell} onKeyDown={shortcut}
    onDragOver={e => { if (photo && e.dataTransfer.types.includes('Files')) e.preventDefault(); }}
    onDrop={e => {
      if (!photo || !e.dataTransfer.files.length) return;
      e.preventDefault();
      receive(Array.from(e.dataTransfer.files));
    }}>
    {issue && issue !== 'failed' && <InlineAlert tone="warning" announce="polite">{typeof issue === 'string' ? t[issue] : issue.message}</InlineAlert>}
    <FirstFrame locale={locale} active={photos.some(p => !!p.source.info.firstFrame)} />
    {!photo ? <>
      <FileDropzone accent="lavender" label={t.choose} hint={imageHint} accept={imageAccept}
        disabled={busy} multiple issueMessages={{ type: t.skipped, size: t.skipped, count: t.skipped }} onFilesReceived={receive} />
      {(history.canUndo || history.canRedo) && <div className={s.actions} inert={busy}>
        <CanvasToolButton label={t.undo} icon={ArrowArcLeftIcon} disabled={!history.canUndo} onClick={() => step('undo')} />
        <CanvasToolButton label={t.redo} icon={ArrowArcRightIcon} disabled={!history.canRedo} onClick={() => step('redo')} />
      </div>}
    </> : <>
      <div inert={busy || !!edit} className={s.head}>
        <div className={s.actions}>
          <ImagesIcon size={19} aria-hidden /><strong>{t.images} · {photos.length}</strong>
          <input type="file" ref={picker} hidden accept={imageAccept} aria-label={t.choose} onChange={e => {
            receive(Array.from(e.currentTarget.files ?? []), replacing.current);
            e.currentTarget.value = '';
          }} />
          <Button size="sm" onClick={() => pick()}><PlusIcon size={16} aria-hidden />{t.add}</Button>
          <DropdownMenu trigger={<Button variant="ghost" size="sm" disabled={photos.length < 2}><SortAscendingIcon size={18} aria-hidden />{t.sort}</Button>}>
            {(['ascending', 'descending', 'reverse', 'importOrder'] as const).map(order =>
              <MenuItem key={order} label={t[order]} onSelect={() => { commit(sorted(photos, order)); select(photo.id); }} />)}
          </DropdownMenu>
          <CanvasToolButton icon={TrashIcon} label={t.clear} onClick={() => { commit([]); shell.current?.focus({ preventScroll: true }); }} />
        </div>
        <SegmentedControl<ToolMode> label={t.mode} value={mode} density="compact" onValueChange={setMode}
          items={[{ value: 'quick', label: t.quick }, { value: 'advanced', label: t.advanced }]} />
      </div>
      <div inert={busy || !!edit}>
        <Track photos={doc.photos} selected={photo.id} t={t} add={() => pick()} select={select} remove={remove}
          disabled={busy || !!edit} preview={preview} move={(id, to) => reorder(id, to, false, true)} />
      </div>
      <div className={s.body} inert={busy}>
        <div className={s.workspace}>
          <div className={s.bar}>
            <strong title={photo.file.name}>{index + 1} · {photo.file.name}</strong>
            {!edit && <div className={s.tools}>
              <div className={s.actions}>
                <CanvasToolButton icon={FolderOpenIcon} label={t.replace} onClick={() => pick(photo.id)} />
                <CanvasToolButton icon={CopyIcon} label={t.duplicate} onClick={duplicate} />
              </div>
              <div className={s.actions}>
                <CanvasToolButton icon={ArrowCounterClockwiseIcon} label={t.ccw} onClick={() => modify(rotatePhoto(photo, -1))} />
                <CanvasToolButton icon={ArrowClockwiseIcon} label={t.cw} onClick={() => modify(rotatePhoto(photo, 1))} />
                <CanvasToolButton icon={CropIcon} label={t.crop} onClick={() => begin('crop', index)} />
                {tiled && fitFor(settings) === 'cover' && <CanvasToolButton disabled={!plan.items[index].cell.width || !plan.items[index].cell.height} icon={ArrowsOutCardinalIcon} label={t.frame} onClick={() => begin('frame', index)} />}
                {!tiled && settings.layout !== 'justified' && index + 1 < photos.length &&
                  <CanvasToolButton icon={ScissorsIcon} label={t.seam} onClick={() => begin('seam', index)} />}
              </div>
              <div className={s.actions}>
                {hasMain && index !== 0 && <CanvasToolButton icon={StarIcon} label={t.main} onClick={() => reorder(photo.id, 0, true, true)} />}
                <CanvasToolButton icon={ArrowUUpLeftIcon} label={t.resetPhoto} disabled={!canReset}
                  onClick={() => modify({ ...photo, crop: original, focus: centered })} />
                <CanvasToolButton icon={TrashIcon} label={t.remove} shortcut="Delete" onClick={() => remove(photo.id)} />
              </div>
            </div>}
          </div>
          <Preview key={settings.layout + (edit?.type ?? '')} t={t} plan={plan} settings={settings} photos={photos} index={index}
            dropRef={preview} reorder={reorder} reveal={reveal} select={i => setSelected(photos[i].id)} edit={edit} begin={begin} update={update}
            history={history} step={step} busy={busy} />
        </div>
        {edit ? <PhotoEditor edit={edit} cell={plan.items[index].cell} t={t} across={settings.layout === 'horizontal'} update={update} finish={finish} />
          : <SettingsPanel t={t} advanced={mode === 'advanced'} doc={doc} plan={plan} limits={limits} webp={webp} avif={avif}
            change={change} finish={history.finish} save={save} failed={issue === 'failed'} />}
      </div>
    </>}
    {phase && <div className={s.progress}>
      <Progress label={phase === 'rendering' && progress === 1 ? t.encoding : t[phase]} density="compact"
        value={progress === 1 ? null : progress * 100} />
      <Button size="sm" onClick={() => task.current?.abort()}>{t.cancel}</Button>
    </div>}
  </section>;
}
