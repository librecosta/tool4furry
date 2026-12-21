import { useImagePaste } from '../image/use-image-paste';
import { FirstFrame } from '../image/IntakeNotice';
import { imageHint, imageAccept as accept } from '../image/formats';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowArcLeftIcon, ArrowArcRightIcon, ArrowCounterClockwiseIcon, DownloadSimpleIcon, EyeIcon,
  EraserIcon, FolderOpenIcon, HandIcon, PaintBrushIcon, SelectionIcon, SelectionSlashIcon, TrashIcon } from '@phosphor-icons/react';
import { translator, type PlainMessageKey } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { validateFiles } from '../../ui/file-constraints';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { Tooltip } from '../../ui/Tooltip';
import { sourceFilenameStem } from '../file-naming';
import { saveBlob } from '../general/ui';
import { detectCapabilities, readImageSource } from '../image/browser-codec';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { resolveImageLimits } from '../image/limits';
import { brushLimits, defaultBrush } from '../image/mask-tools';
import type { ResourceProgress } from '../image/onnx-assets';
import { pixelData } from '../image/pixel-data';
import { editKeys, editShortcut, historyKeys, historyShortcut } from '../image/preview-shortcuts';
import { ImageResources } from '../image/resources';
import { extension, ImageFailure, type ImageFormat } from '../image/types';
import type { ToolMode } from '../processing-state';
import type { ToolProps } from '../types';
import { Canvas, type Tool } from './Canvas';
import { RepairClient } from './client';
import { Editor } from './editor';
import { exportImage } from './output';
import type { Context, Engine } from './repair';
import s from './ImageObjectRemover.module.scss';

const tools = [
  ['brush', 'B', PaintBrushIcon, 'image-object-remover.brush'], ['erase', 'E', EraserIcon, 'image-object-remover.erase'],
  ['rectangle', 'R', SelectionIcon, 'image-object-remover.rectangle'], ['pan', editKeys.pan, HandIcon, 'image-object-remover.pan'],
] as const;
const contextLabels = {
  tight: 'image-object-remover.tight', standard: 'image-object-remover.standard', wide: 'image-object-remover.wide',
} as const;
const errors = {
  context: 'image-object-remover.context', resources: 'image-object-remover.resources',
} as const;
const formats = { png: 'PNG', jpeg: 'JPEG', webp: 'WebP', avif: 'AVIF' };
type Source = { firstFrame: boolean; file: File; editor: Editor; key: number };

export default function ImageObjectRemover({ locale }: ToolProps) {
  const t = translator(locale);
  const stage = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [limits] = useState(() => resolveImageLimits(typeof window === 'undefined' ? {} : {
    userAgent: navigator.userAgent, coarsePointer: window.matchMedia('(pointer: coarse)').matches,
  }));
  const [client] = useState(() => new RepairClient());
  const [source, setSource] = useState<Source>();
  const editor = source?.editor;
  const generation = useRef(0);
  const saving = useRef<AbortController>(undefined);
  const opening = useRef<AbortController>(undefined);
  const [phase, setPhase] = useState<'read' | 'run' | 'save'>();
  const [error, setError] = useState<{ area: 'file' | 'repair' | 'export'; message: PlainMessageKey }>();
  const [progress, setProgress] = useState<ResourceProgress>();
  const [mode, setMode] = useState<ToolMode>('quick');
  const [engine, setEngine] = useState<Engine>('ai');
  const [context, setContext] = useState<Context>('standard');
  const [tool, setTool] = useState<Tool>('brush');
  const [brush, setBrush] = useState(defaultBrush.size);
  const [compare, setCompare] = useState(false);
  const [format, setFormat] = useState<ImageFormat>('png');
  const [avif, setAvif] = useState(false);
  const [webp, setWebp] = useState(false);
  const [quality, setQuality] = useState(92);
  const [matte, setMatte] = useState('#ffffff');
  const [, redraw] = useState(0);
  const advanced = mode === 'advanced';
  const available = tools.filter(([id]) => advanced || id !== 'rectangle');
  const busy = !!phase;
  const constraints = { accept, maxSizeBytes: limits.bytes };
  const issues = { type: t('image-object-remover.openError'), count: t('general.selectOneFileAtATime'), size: t('general.fileIsTooLarge') };

  useEffect(() => {
    void detectCapabilities(new ImageResources(), limits).then(caps => { setWebp(caps.webp.supported); setAvif(!!caps.avif?.supported); });
    return () => { generation.current++; opening.current?.abort(); saving.current?.abort(); client.cancel(); };
  }, [client, limits]);

  useEffect(() => {
    if (!compare) return;
    const release = () => setCompare(false);
    window.addEventListener('blur', release);
    return () => window.removeEventListener('blur', release);
  }, [compare]);

  const alert = error && <InlineAlert tone="danger" announce="assertive">{t(error.message)}</InlineAlert>;
  const fileError = (message: PlainMessageKey) => setError({ area: 'file', message });
  function changed() {
    setError(undefined);
    redraw(n => n + 1);
  }
  function cancel() {
    generation.current++;
    opening.current?.abort();
    client.cancel();
    setPhase(undefined);
    setProgress(undefined);
    setError(undefined);
  }
  function remove() {
    cancel();
    setSource(undefined);
    setCompare(false);
    setTool('brush');
  }
  async function open(files: File[]) {
    if (!files.length || phase === 'save') return;
    if (files.length !== 1) return fileError('general.selectOneFileAtATime');
    const { rejected, accepted } = validateFiles(files, { maxSizeBytes: limits.bytes });
    if (rejected.length) return fileError(rejected[0].reason === 'size' ? 'general.fileIsTooLarge' : 'image-object-remover.openError');
    if (phase) cancel();
    const id = ++generation.current;
    const controller = opening.current = new AbortController();
    setError(undefined);
    setPhase('read');
    try {
      const file = accepted[0];
      const image = await readImageSource(file, limits);
      controller.signal.throwIfAborted();
      const pixels = await pixelData(image, image, controller.signal, true);
      if (generation.current !== id) return;
      const next = new Editor(image.width, image.height, pixels.data);
      setSource({ firstFrame: !!image.info.firstFrame, file, editor: next, key: id });
      setCompare(false);
      setTool('brush');
    } catch (e) {
      if (generation.current === id) fileError(e instanceof ImageFailure && e.code === 'heif' ? 'image.heif' : e instanceof ImageFailure && e.code === 'dimensions'
        ? 'image-object-remover.dimensions' : 'image-object-remover.openError');
    } finally {
      if (generation.current === id) setPhase(undefined);
    }
  }

  async function run() {
    if (!editor?.editable || busy) return;
    if (editor.selected === editor.mask.length)
      return setError({ area: 'repair', message: 'image-object-remover.context' });
    stage.current?.focus({ preventScroll: true });
    const id = ++generation.current;
    setPhase('run');
    setError(undefined);
    setCompare(false);
    try {
      const rgb = await client.run(editor, engine, context, setProgress);
      if (generation.current !== id) return;
      editor.clear(rgb);
      changed();
    } catch (e) {
      if (generation.current !== id) return;
      const reason = e instanceof Error ? e.message : '';
      setError({ area: 'repair', message: Object.hasOwn(errors, reason)
        ? errors[reason as keyof typeof errors] : 'image-object-remover.failed' });
    } finally {
      if (generation.current === id) { setPhase(undefined); setProgress(undefined); }
    }
  }

  async function download() {
    if (!source || busy) return;
    const id = ++generation.current;
    saving.current = new AbortController();
    setPhase('save');
    setError(undefined);
    try {
      const blob = await exportImage(source.editor, format, quality, matte, limits, saving.current.signal);
      if (generation.current === id)
        saveBlob(blob, `${sourceFilenameStem(source.file.name, 180)}-retouched.${extension[format]}`);
    } catch (error) {
      const code = error instanceof ImageFailure ? error.code : undefined;
      if (generation.current === id) setError({ area: 'export', message:
        code === 'avifBudget' || code === 'avifLoad' || code === 'avifTimeout' ? `image.${code}` : 'image-object-remover.exportError' });
    } finally {
      saving.current = undefined;
      if (generation.current === id) setPhase(undefined);
    }
  }

  function choose(id: Tool) {
    setTool(id);
    setCompare(false);
  }
  function step(direction: 'undo' | 'redo') {
    editor?.step(direction);
    setCompare(false);
    changed();
  }
  function clear() {
    editor?.clear();
    setCompare(false);
    changed();
  }
  function shortcut(e: KeyboardEvent<HTMLElement>) {
    if (!editor || e.defaultPrevented) return;
    const key = editShortcut(e);

    if (key === 'ESCAPE') {
      if (e.repeat) return;
      if (compare) setCompare(false);
      else if (phase === 'run' || phase === 'read') cancel();
      else if (!busy && editor.selected) clear();
      else return;
      e.preventDefault();
      return;
    }
    if (busy || compare) return;
    const direction = historyShortcut(e);
    const match = available.find(([, shortcut]) => shortcut === key);
    if (direction) step(direction);
    else if (match) choose(match[0]);
    else if (key === editKeys.compare && (editor.modified || editor.selected) && !e.repeat) setCompare(true);
    else if (key === '[' || key === ']') {
      const { min, max } = brushLimits.size;
      setBrush(size => Math.max(min, Math.min(max, size + (key === '[' ? -1 : 1))));
    } else if (key === 'ENTER' && e.target === stage.current) {
      if (!e.repeat) void run();
    } else return;
    e.preventDefault();
  }

  const stopCompare = () => setCompare(false);
  useImagePaste(busy ? undefined : open);
  return <section className={s.shell} onKeyDown={shortcut}
    onKeyUp={e => { if (e.key.toUpperCase() === editKeys.compare) stopCompare(); }}
    onBlur={e => { if (compare && !e.currentTarget.contains(e.relatedTarget)) stopCompare(); }}
    aria-label={t('general.toolWorkspace')}
    onDragOver={e => { if (source && e.dataTransfer.types.includes('Files')) e.preventDefault(); }}
    onDrop={e => {
      if (!source || !e.dataTransfer.files.length) return;
      e.preventDefault();
      void open(Array.from(e.dataTransfer.files));
    }}>
    <FirstFrame locale={locale} active={!!source?.firstFrame} />
    {!source && <FileDropzone label={t('image-object-remover.add')} hint={imageHint}
      accent="lavender" {...constraints} disabled={busy} issueMessages={issues} onFilesReceived={open} />}
    {!source && phase === 'read' && <Progress density="compact" label={t('image-object-remover.opening')} />}
    {!source && error?.area === 'file' && alert}
    {source && editor && <>
      <div className={s.header}>
        <div className={s.file}>
          <strong title={source.file.name}>{source.file.name}</strong>
          {phase === 'read' && <Progress density="compact" label={t('image-object-remover.opening')} />}
          {error?.area === 'file' && alert}
        </div>
        <input hidden type="file" accept={accept} ref={picker} aria-label={t('image-object-remover.replace')}
          onChange={event => { void open(Array.from(event.target.files ?? [])); event.target.value = ''; }} />
        <CanvasToolButton icon={FolderOpenIcon} label={t('image-object-remover.replace')} disabled={phase === 'save'}
          onClick={() => picker.current?.click()} />
        <CanvasToolButton icon={TrashIcon} label={t('image-object-remover.remove')} disabled={phase === 'save'} onClick={remove} />
        <SegmentedControl<ToolMode> label={t('ui-workbench.mode')} density="compact" value={mode}
          onValueChange={value => { setMode(value); if (value === 'quick' && tool === 'rectangle') setTool('brush'); }}
          items={[{ value: 'quick', label: t('ui-workbench.quick') }, { value: 'advanced', label: t('ui-workbench.advanced') }]} />
      </div>
      <div className={s.body}>
        <div className={s.workspace}>
          <div className={s.toolbar}>
            <div className={s.buttons}>
              {available.map(([id, shortcut, icon, label]) => <CanvasToolButton key={id} label={t(label)}
                icon={icon} shortcut={shortcut} disabled={busy} pressed={!compare && tool === id} onClick={() => choose(id)} />)}
            </div>
            <div className={s.buttons}>
              <CanvasToolButton icon={ArrowArcLeftIcon} label={t('image-object-remover.undo')} shortcut={historyKeys.undo}
                disabled={busy || !editor.canUndo} onClick={() => step('undo')} />
              <CanvasToolButton icon={ArrowArcRightIcon} label={t('image-object-remover.redo')} shortcut={historyKeys.redo}
                disabled={busy || !editor.canRedo} onClick={() => step('redo')} />
              <CanvasToolButton icon={SelectionSlashIcon} label={t('image-object-remover.clear')} shortcut="Escape"
                disabled={busy || !editor.selected} onClick={clear} />
              <Tooltip content={<>{t('image-object-remover.compare')} · <kbd>{editKeys.compare}</kbd></>}>
                <IconButton size="compact" variant="ghost" className={s.compare} label={t('image-object-remover.compare')}
                  disabled={busy || !editor.modified && !editor.selected} aria-pressed={compare}
                  aria-keyshortcuts={editKeys.compare} onBlur={stopCompare}
                  onPointerDown={e => {
                    if (e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setCompare(true);
                  }}
                  onPointerUp={stopCompare} onPointerCancel={stopCompare} onLostPointerCapture={stopCompare}
                  onKeyDown={e => {
                    if (e.key !== ' ' && e.key !== 'Enter') return;
                    e.preventDefault();
                    if (!e.repeat) setCompare(true);
                  }}
                  onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') stopCompare(); }}>
                  <EyeIcon size={18} aria-hidden />
                </IconButton>
              </Tooltip>
              <CanvasToolButton icon={ArrowCounterClockwiseIcon} label={t('image-object-remover.reset')}
                disabled={busy || !editor.modified && !editor.selected} onClick={() => { editor.reset(); changed(); setCompare(false); }} />
            </div>
          </div>
          <Canvas key={source.key} stage={stage} editor={editor} t={t} tool={tool} brush={brush} compare={compare} disabled={busy} changed={changed} />
        </div>
        <div className={s.settings}>
          <div className={s.field}>
            {t('image-object-remover.method')}
            <SegmentedControl<Engine> label={t('image-object-remover.method')} layout="fill" value={engine} disabled={busy}
              onValueChange={value => { setEngine(value); setError(undefined); }}
              items={[
                { value: 'ai', label: t('image-object-remover.ai'), tooltip: t('image-object-remover.aiHint') },
                { value: 'quick', label: t('image-object-remover.quick'), tooltip: t('image-object-remover.localHint') },
              ]} />
          </div>
          <SliderField label={t('image-mask.brushSize')} {...brushLimits.size} unit="px" value={brush} step={1}
            density="compact" accent="lavender" disabled={busy} onValueChange={setBrush} />
          {advanced && engine === 'ai' && <div className={s.field}>
            {t('image-object-remover.contextLabel')}
            <SegmentedControl<Context> layout="fill" density="compact" label={t('image-object-remover.contextLabel')}
              value={context} disabled={busy} onValueChange={setContext}
              items={(['tight', 'standard', 'wide'] as const).map(value => ({ value, label: t(contextLabels[value]) }))} />
          </div>}
          {!advanced && engine === 'ai' && context !== 'standard' && <small>{t('image-object-remover.contextLabel')} · {t(contextLabels[context])}</small>}
          <div className={s.actions}>
            {phase === 'run' ? <>
              <Progress density="compact" label={t(progress ? 'image-object-remover.loading' : 'image-object-remover.working')}
                segments={progress?.segments} locale={locale} />
              <Button onClick={() => cancel()}>{t('ui-workbench.cancel')}</Button>
            </> : <Button variant="primary" disabled={!editor.editable || busy} onClick={run} aria-keyshortcuts="Enter">
              {t(engine === 'ai' ? 'image-object-remover.apply' : 'image-object-remover.repair')}</Button>}
            {error?.area === 'repair' && alert}
          </div>
          <div className={s.export}>
            {advanced && <>
              <div className={s.field}>
                {t('image-object-remover.format')}
                <SegmentedControl<ImageFormat> label={t('image-object-remover.format')} value={format} onValueChange={setFormat}
                  layout="fill" density="compact" disabled={busy} items={(['png', 'jpeg', 'webp', 'avif'] as const)
                    .filter(value => value === 'webp' ? webp : value !== 'avif' || avif).map(value => ({ value, label: formats[value] }))} />
              </div>
              {format !== 'png' && <SliderField label={t('image-object-remover.quality')} unit="%" min={1} max={100}
                value={quality} onValueChange={setQuality} step={1} accent="lavender" density="compact" disabled={busy} />}
              {format === 'jpeg' && editor.transparent && <label className={s.matte}>
                {t('image-object-remover.matte')}<input type="color" disabled={busy} value={matte} onChange={e => setMatte(e.target.value)} />
              </label>}
            </>}
            <Button disabled={busy} loading={phase === 'save'} onClick={download}><DownloadSimpleIcon size={18} aria-hidden />
              {t('image-object-remover.download', { format: formats[format] })}</Button>
            {error?.area === 'export' && alert}
          </div>
        </div>
      </div>
    </>}
  </section>;
}
