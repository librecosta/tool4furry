import { useCallback, useEffect, useId, useMemo, useRef, useState, type DragEvent } from 'react';
import { ArrowArcLeftIcon, ArrowArcRightIcon, DownloadSimpleIcon, FolderOpenIcon, LockSimpleIcon } from '@phosphor-icons/react';
import type { PercentCrop } from 'react-image-crop';
import { translator, type PlainMessageKey } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Tooltip } from '../../ui/Tooltip';
import { saveBlob } from '../general/ui';
import { constrainCrop, fromPercent, fullCrop, toPercent, type CropRect } from '../image-resize-crop/geometry';
import type { PreviewPoint } from '../image/preview-geometry';
import type { ToolProps } from '../types';
import { frameFor, mapRect, rotate, type Composition, type OutputBackground } from './composition';
import { detectRemovalDevice } from './device';
import { CropControls, MaskControls, OutputControls, type BackgroundKind, type ColorSettings, type TransformAction } from './EditingControls';
import { BackgroundRemoval, type InferenceState } from './inference-client';
import { adjustMask } from './mask-edits';
import { defaultSelection, preferredBackend, type Backend, type DeviceCapabilities, type Model } from './protocol';
import { RemovalCanvas, type EditingTool } from './RemovalCanvas';
import { RemovalCrop } from './RemovalCrop';
import { RemovalImage, TransparentJpegError, type ExportOptions, type PreviewMode } from './removal-image';
import { phaseLabels, ProcessingNotice, RemovalControls } from './RemovalControls';
import { useColorPreview } from './use-color-preview';
import s from './BackgroundRemover.module.scss';

const accept = 'image/*';
const isFileDrag = (event: DragEvent) => event.dataTransfer.types.includes('Files') || event.dataTransfer.files.length > 0;
const initialExport: ExportOptions = { format: 'png', quality: 92, trim: false };
const isTextInput = (target: EventTarget | null) => target instanceof Element &&
  !!target.closest('textarea,[contenteditable]:not([contenteditable="false"]),[role="textbox"],input:not([type="file"],[type="button"],[type="checkbox"],[type="range"])');
const sameRect = (a: CropRect, b: CropRect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

function decode(file: File) {
  return createImageBitmap(file, { imageOrientation: 'from-image' });
}

export default function BackgroundRemover({ locale }: ToolProps) {
  const t = translator(locale);
  const input = useId();
  const intake = useRef(0);
  const backgroundRequest = useRef(0);
  const dragDepth = useRef(0);
  const liveSource = useRef<RemovalImage>(undefined);
  const [source, setSource] = useState<RemovalImage>();
  const [sourceKey, setSourceKey] = useState(0);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(value => value + 1);
  const [state, setState] = useState<InferenceState>({ phase: 'idle', selection: defaultSelection });
  const [mode, setMode] = useState<PreviewMode>('original');
  const [removal] = useState(() => new BackgroundRemoval(setState, (result, file, selection) => {
    const image = liveSource.current;
    if (!image || image.file !== file) return;
    image.editor.useModel({ initialMask: result.initialMask, probability: result.probability, selection });
    setMode('result');
    refresh();
  }));
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<DeviceCapabilities>();
  const [opening, setOpening] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<PlainMessageKey>();
  const [tool, setTool] = useState<EditingTool>('view');
  const [brush, setBrush] = useState({ size: 38, hardness: 75 });
  const [colorSettings, setColorSettings] = useState<ColorSettings>({ scope: 'connected', tolerance: 12 });
  const [colorSeed, setColorSeed] = useState<number>();
  const [adjustment, setAdjustment] = useState(0);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropSelection, setCropSelection] = useState<PercentCrop>();
  const [backendChoices, setBackendChoices] = useState<Partial<Record<Model, Backend>>>({});
  const [backgroundDraft, setBackgroundDraft] = useState<OutputBackground>();
  const [backgroundAsset, setBackgroundAsset] = useState<{ file: File; bitmap: ImageBitmap }>();
  const [choosingBackground, setChoosingBackground] = useState(false);
  const [options, setOptions] = useState<ExportOptions>(initialExport);

  const editor = source?.editor;
  const committed = editor?.composition;
  const composition = committed && backgroundDraft ? { ...committed, background: backgroundDraft } : committed;
  const backgroundFile = composition?.background.kind === 'image' ? composition.background.file : undefined;
  const backgroundImage = backgroundFile && backgroundAsset?.file === backgroundFile ? backgroundAsset.bitmap : undefined;
  const busy = state.startedAt !== undefined && state.finishedAt === undefined;
  const selection = state.selection;
  const mask = editor?.mask;
  const editPreview = colorSeed !== undefined || adjustment !== 0;
  const pendingPreview = editPreview || !!backgroundDraft || cropOpen;
  const colorQuery = useMemo(() => colorSeed === undefined ? undefined : ({
    seed: colorSeed, tolerance: colorSettings.tolerance, connected: colorSettings.scope === 'connected',
  }), [colorSeed, colorSettings]);
  const color = useColorPreview(source?.file, mask, colorQuery);
  const colorResult = color.response && 'mask' in color.response ? color.response : undefined;

  const previewMask = useMemo(() => {
    if (colorResult) return colorResult.mask;
    if (mask && adjustment) return adjustMask(mask, adjustment);
  }, [mask, colorResult, adjustment]);

  useEffect(() => {
    if (color.pending || !color.response || !('error' in color.response)) return;
    setError(color.response.error === 'transparent' ? 'background-remover.error.transparentSample' : 'background-remover.error.pixels');
    setColorSeed(undefined);
  }, [color.pending, color.response]);

  const dimensions = useMemo(() => {
    if (!source || !committed) return '';
    const { width, height } = source.outputRect(committed, options.trim);
    return `${width} × ${height} px`;
  }, [source, committed, options.trim, revision]);

  useEffect(() => {
    let mounted = true;
    setReady(true);
    void detectRemovalDevice().then(value => { if (mounted) setDevice(value); });
    return () => {
      mounted = false;
      intake.current += 1;
      backgroundRequest.current += 1;
      liveSource.current = undefined;
      removal.dispose();
    };
  }, [removal]);

  useEffect(() => () => source?.dispose(), [source]);
  useEffect(() => () => backgroundAsset?.bitmap.close(), [backgroundAsset]);

  useEffect(() => {
    if (!backgroundFile) {
      setBackgroundAsset(undefined);
      return;
    }
    if (backgroundAsset?.file === backgroundFile) return;
    // Historical settings keep the compressed file. Decode only the active background.
    setBackgroundAsset(undefined);
    let current = true;
    void decode(backgroundFile).then(bitmap => {
      if (current) setBackgroundAsset({ file: backgroundFile, bitmap });
      else bitmap.close();
    }, () => { if (current) setError('background-remover.error.background'); });
    return () => { current = false; };
  }, [backgroundFile]);

  const receive = useCallback(async (files: readonly File[]) => {
    if (!files.length) return;
    const request = ++intake.current;
    dragDepth.current = 0;
    setDragging(false);
    setOpening(true);
    setError(undefined);
    try {
      const bitmap = await decode(files[0]);
      if (request !== intake.current) {
        bitmap.close();
        return;
      }
      let next: RemovalImage;
      try {
        next = new RemovalImage(files[0], bitmap);
      } catch (error) {
        bitmap.close();
        throw error;
      }
      backgroundRequest.current += 1;
      removal.replaceSource();
      liveSource.current = next;
      setSource(next);
      setSourceKey(request);
      setTool('view');
      setMode('original');
      setColorSeed(undefined);
      setAdjustment(0);
      setCropOpen(false);
      setCropSelection(undefined);
      setBackgroundDraft(undefined);
      setChoosingBackground(false);
      setError(undefined);
      setOptions(initialExport);
    } catch {
      if (request === intake.current) setError('background-remover.error.image');
    } finally {
      if (request === intake.current) setOpening(false);
    }
  }, [removal]);

  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      if (isTextInput(event.target)) return;
      const file = Array.from(event.clipboardData?.files ?? []).find(item => item.type.startsWith('image/'));
      if (!file) return;
      event.preventDefault();
      void receive([file]);
    };
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  }, [receive]);

  useEffect(() => {
    if (!busy && device && !device.adapter && selection.backend === 'webgpu' && !backendChoices[selection.model]) {
      removal.select({ ...selection, backend: 'wasm' });
    }
  }, [busy, device, backendChoices, removal, selection]);

  const chooseModel = (model: Model) => {
    const requested = backendChoices[model] ?? preferredBackend(model);
    const backend = requested === 'webgpu' && device && !device.adapter ? 'wasm' : requested;
    removal.select({ model, backend });
  };
  const chooseBackend = (backend: Backend) => {
    setBackendChoices(previous => ({ ...previous, [selection.model]: backend }));
    removal.select({ ...selection, backend });
  };

  const cancelMaskPreview = () => {
    setColorSeed(undefined);
    setAdjustment(0);
  };
  const applyMaskPreview = () => {
    if (!color.pending && previewMask && editor?.replaceMask(previewMask)) refresh();
    cancelMaskPreview();
    if (mode === 'original') setMode('result');
  };
  const cancelCrop = () => {
    setCropOpen(false);
    setCropSelection(undefined);
  };
  const history = useCallback((redo: boolean) => {
    if (!editor || busy || opening || choosingBackground || editor.drawing || !(redo ? editor.canRedo : editor.canUndo)) return false;
    setColorSeed(undefined);
    setAdjustment(0);
    setCropOpen(false);
    setCropSelection(undefined);
    setBackgroundDraft(undefined);
    setError(undefined);
    if (redo) editor.redo();
    else editor.undo();
    setMode(previous => previous === 'original' ? 'result' : previous);
    refresh();
    return true;
  }, [editor, busy, opening, choosingBackground]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || isTextInput(event.target)) return;
      const key = event.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      if (history(key === 'y' || event.shiftKey)) event.preventDefault();
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [history]);

  const fullFrame = source && committed ? frameFor({ ...committed, crop: fullCrop(source.size) }) : undefined;
  const beginCrop = () => {
    if (!source || !committed || !fullFrame) return;
    const whole = fullCrop(source.size);
    setCropSelection(sameRect(whole, committed.crop) ? undefined : toPercent(mapRect(committed.crop, fullFrame.outputPoint), fullFrame));
    setMode('result');
    setCropOpen(true);
  };
  const chooseTool = (next: EditingTool) => {
    if (editor?.drawing) return;
    if (next !== tool) {
      cancelCrop();
      cancelMaskPreview();
    }
    setTool(next);
    if (next === 'crop' && !cropOpen) beginCrop();
    else if (next === 'color' || next !== 'view' && mode === 'original') setMode('result');
  };
  const pickColor = (point: PreviewPoint) => {
    if (!source) return;
    const { width, height } = source.size;
    const x = Math.min(width - 1, Math.max(0, Math.floor(point.x)));
    const y = Math.min(height - 1, Math.max(0, Math.floor(point.y)));
    setError(undefined);
    setColorSeed(y * width + x);
  };

  const commitComposition = (next: Composition) => {
    editor?.setComposition(next);
    setMode('result');
    setError(undefined);
    refresh();
  };
  const commitCrop = (rect: CropRect) => {
    if (!committed) return;
    cancelCrop();
    if (!sameRect(committed.crop, rect)) commitComposition({ ...committed, crop: rect });
  };
  const applyCrop = () => {
    if (!source || !fullFrame || !cropSelection?.width || !cropSelection.height) return;
    const oriented = fromPercent(cropSelection, fullFrame);
    commitCrop(constrainCrop(mapRect(oriented, fullFrame.sourcePoint), source.size));
  };
  const transform = (action: TransformAction) => {
    if (!committed) return;
    cancelCrop();
    if (action === 'left' || action === 'right') commitComposition(rotate(committed, action === 'left' ? -1 : 1));
    else if (action === 'horizontal') commitComposition({ ...committed, flipX: !committed.flipX });
    else commitComposition({ ...committed, flipY: !committed.flipY });
  };
  const trim = () => {
    if (!source) return;
    try {
      const bounds = source.foregroundBounds();
      if (bounds) commitCrop(bounds);
      else setError('background-remover.error.emptyTrim');
    } catch {
      setError('background-remover.error.pixels');
    }
  };

  const applyBackground = (background: OutputBackground) => {
    if (!committed) return;
    setBackgroundDraft(undefined);
    const current = committed.background;
    if (background.kind === 'solid' && current.kind === 'solid' && background.color.toLowerCase() === current.color.toLowerCase()) return;
    if (background.kind === 'blur' && current.kind === 'blur' && background.radius === current.radius) return;
    commitComposition({ ...committed, background });
  };
  const chooseBackground = (kind: BackgroundKind) => {
    if (!committed || kind === committed.background.kind) return;
    if (kind === 'transparent') applyBackground({ kind });
    else if (kind === 'solid') applyBackground({ kind, color: '#FFFFFF' });
    else if (kind === 'blur') applyBackground({ kind, radius: 24 });
  };
  const openBackground = async (file: File) => {
    if (!source) return;
    setChoosingBackground(true);
    const request = ++backgroundRequest.current;
    try {
      const bitmap = await decode(file);
      if (request !== backgroundRequest.current || liveSource.current !== source) {
        bitmap.close();
        return;
      }
      const current = source.editor.composition;
      setBackgroundAsset({ file, bitmap });
      setBackgroundDraft(undefined);
      commitComposition({ ...current, background: { kind: 'image', file, fit: current.background.kind === 'image' ? current.background.fit : 'cover' } });
    } catch {
      if (request === backgroundRequest.current) setError('background-remover.error.background');
    } finally {
      if (request === backgroundRequest.current) setChoosingBackground(false);
    }
  };

  const exportImage = async () => {
    if (!source || !committed || saving || pendingPreview || source.editor.drawing) return;
    setSaving(true);
    setError(undefined);
    try {
      const base = source.file.name.replace(/\.[^.]+$/, '') || 'image';
      const blob = await source.export(committed, backgroundImage, options);
      if (liveSource.current === source) saveBlob(blob, `${base}-background-removed.${options.format === 'jpeg' ? 'jpg' : options.format}`);
    } catch (error) {
      if (liveSource.current === source) setError(error instanceof TransparentJpegError
        ? 'background-remover.error.jpeg' : 'background-remover.error.export');
    } finally {
      setSaving(false);
    }
  };

  const editingDisabled = busy || opening || choosingBackground;
  const unavailableBackground = !!backgroundFile && !backgroundImage;
  const previewModes = [
    { value: 'original', label: t('background-remover.original'), disabled: !source || cropOpen },
    { value: 'result', label: t('background-remover.result'), disabled: !source || cropOpen },
    { value: 'mask', label: t('background-remover.mask'), disabled: !source || cropOpen },
  ] as const;
  const exportLabel = t('background-remover.exportFormat', { format: options.format === 'webp' ? 'WebP' : options.format.toUpperCase() });

  return <section className={s.shell} aria-labelledby="tool-heading" data-background-workbench data-ready={ready || undefined}>
    <header className={s.header}>
      <Button variant="secondary" disabled={!ready} onClick={() => document.getElementById(input)?.click()}>
        <FolderOpenIcon size={19} aria-hidden /> {t(source ? 'background-remover.replace' : 'background-remover.open')}
      </Button>
      <div className={s.history} role="group" aria-label={t('background-remover.history')}>
        <Tooltip content={t('background-remover.undo')}><IconButton label={t('background-remover.undo')} variant="ghost"
          disabled={editingDisabled || !editor?.canUndo} onClick={() => history(false)}><ArrowArcLeftIcon size={19} aria-hidden /></IconButton></Tooltip>
        <Tooltip content={t('background-remover.redo')}><IconButton label={t('background-remover.redo')} variant="ghost"
          disabled={editingDisabled || !editor?.canRedo} onClick={() => history(true)}><ArrowArcRightIcon size={19} aria-hidden /></IconButton></Tooltip>
      </div>
      <div className={s.filename} title={source?.file.name}>
        {source && <><span>{source.file.name}</span><span className={s.headerDimensions}>{dimensions}</span></>}
      </div>
      <Button className={s.export} variant="primary" disabled={!source || pendingPreview || choosingBackground || unavailableBackground}
        loading={saving} onClick={exportImage}>
        <DownloadSimpleIcon size={19} aria-hidden /> {exportLabel}
      </Button>
    </header>
    {error && <InlineAlert tone="danger" announce="assertive" className={s.pageError}>{t(error)}</InlineAlert>}
    <div className={s.body} data-dragging={dragging || undefined}
      onDragEnter={event => { if (isFileDrag(event)) { event.preventDefault(); dragDepth.current += 1; setDragging(true); } }}
      onDragOver={event => { if (isFileDrag(event)) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; } }}
      onDragLeave={() => { dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); }}
      onDrop={event => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        void receive(Array.from(event.dataTransfer.files));
      }}>
      <div className={s.previewBar}>
        <SegmentedControl label={t('background-remover.preview')} value={mode} items={previewModes} onValueChange={setMode} />
      </div>
      <RemovalCanvas key={sourceKey} t={t} locale={locale} image={source} composition={composition} backgroundImage={backgroundImage}
        previewMask={previewMask} mode={mode} tool={tool} brush={brush} disabled={editingDisabled} onTool={chooseTool}
        onEdit={refresh} onPick={pickColor}
        intake={<FileDropzone id={input} label={t('background-remover.drop')} hint={t('background-remover.paste')} accent="lavender" accept={accept} disabled={!ready}
          issueMessages={{ type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.tooManyFiles') }}
          onFilesReceived={receive} />}
        crop={source && composition && cropOpen ? viewport => <RemovalCrop image={source} composition={composition} background={backgroundImage}
          viewport={viewport} t={t} selection={cropSelection} onChange={setCropSelection} /> : undefined}
        overlay={busy && <ProcessingNotice t={t} locale={locale} state={state} retained={mode !== 'original'} onCancel={() => removal.cancel()} />} />
      <RemovalControls t={t} locale={locale} state={state} device={device} busy={busy || !ready} canRun={!!source && !opening && !editPreview && !cropOpen}
        modified={editor?.modified ?? false} onModel={chooseModel} onBackend={chooseBackend} onRun={() => {
          if (source && !source.editor.drawing) removal.run(source.file);
        }} output={source && committed && <OutputControls key={sourceKey} t={t} background={committed.background} draft={backgroundDraft}
          choosingImage={choosingBackground} onKind={chooseBackground}
          onDraft={background => { setBackgroundDraft(background); setMode('result'); }}
          onApply={() => { if (backgroundDraft) applyBackground(backgroundDraft); }}
          onCancel={() => setBackgroundDraft(undefined)} onImage={openBackground}
          onFit={fit => {
            const background = committed.background;
            if (background.kind === 'image' && background.fit !== fit) applyBackground({ ...background, fit });
          }}
          options={options} onOptions={setOptions} dimensions={dimensions} disabled={editingDisabled} />}>
        {source && committed && <>
          <MaskControls key={sourceKey} t={t} tool={tool} brush={brush} onBrush={setBrush} color={colorResult?.color}
            colorPending={color.pending} colorSettings={colorSettings}
            onColorSettings={settings => { setColorSettings(settings); if (colorSeed !== undefined) setMode('result'); }}
            adjustment={adjustment} onAdjustment={value => { setAdjustment(value); if (mode === 'original') setMode('result'); }}
            onApply={applyMaskPreview} onCancel={cancelMaskPreview}
            onReset={() => { cancelMaskPreview(); editor?.resetMask(); setMode('result'); refresh(); }}
            modified={editor?.modified ?? false} disabled={editingDisabled} />
          {tool === 'crop' && <CropControls t={t} selecting={cropOpen} valid={!!cropSelection?.width && !!cropSelection?.height}
            cropped={!sameRect(committed.crop, fullCrop(source.size))} disabled={editingDisabled} onTransform={transform}
            onApply={applyCrop} onCancel={cancelCrop} onNew={() => { setCropOpen(true); setMode('result'); setCropSelection(undefined); }}
            onReset={() => commitCrop(fullCrop(source.size))} onTrim={trim} />}
        </>}
      </RemovalControls>
      <footer className={s.status}>
        <span className={s.privacy}><LockSimpleIcon size={15} aria-hidden /> {t('background-remover.private')}</span>
        <span className={s.statusDimensions}>{dimensions}</span>
        <span role="status" data-removal-phase={state.phase}>{opening ? t('background-remover.decoding')
          : saving ? t('background-remover.exporting')
            : color.pending ? t('background-remover.colorPreview')
              : pendingPreview ? t('background-remover.pendingPreview')
              : t(phaseLabels[state.phase])}</span>
      </footer>
    </div>
  </section>;
}
