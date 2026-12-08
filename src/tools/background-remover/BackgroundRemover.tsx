import { MaskControls, type ColorSettings } from '../image/MaskControls';
import { defaultBrush, defaultColorSettings, magicDirection } from '../image/mask-tools';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { ArrowArcLeftIcon, ArrowArcRightIcon, CircleHalfIcon, ColumnsIcon, ExportIcon, FolderOpenIcon, ImageIcon, LockSimpleIcon, PaintBucketIcon, SelectionForegroundIcon } from '@phosphor-icons/react';
import type { PercentCrop } from 'react-image-crop';
import type { CreativeAsset } from '../../assets/creative';
import { creativeImageUrl } from '../../assets/creative/image-urls';
import { translator, type PlainMessageKey } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { Tooltip } from '../../ui/Tooltip';
import { saveBlob } from '../general/ui';
import { constrainCrop, fromPercent, fullCrop, toPercent, type CropRect } from '../image-resize-crop/geometry';
import type { PreviewPoint } from '../image/preview-geometry';
import type { ToolProps } from '../types';
import { frameFor, mapRect, rotate } from '../image/orientation';
import type { Composition, OutputBackground } from './composition';
import { detectRemovalDevice } from './device';
import { adjustmentTools, compareShortcut, editingTools, historyShortcutLabels, type EditingTool } from './editing-tools';
import { BackgroundControls, type BackgroundFit, type BackgroundKind, type PreviewBackdrop } from './BackgroundControls';
import { CropControls, ExportControls, MaskAdjustment,
  type TransformAction } from './EditingControls';
import { BackgroundRemoval, type InferenceState } from './inference-client';
import { KeyboardShortcuts } from './KeyboardShortcuts';
import { adjustMask } from '../image/mask-edits';
import { defaultSelection, type Backend, type DeviceCapabilities, type Model } from './protocol';
import { RemovalCanvas } from './RemovalCanvas';
import { RemovalCrop } from './RemovalCrop';
import { canTrimExport, RemovalImage, scaledExportSize, TransparentJpegError,
  type ExportSettings, type ImagePreview, type PreviewMode } from './removal-image';
import { phaseLabels, ProcessingNotice, RemovalControls } from './RemovalControls';
import { ToolbarPanel } from './ToolbarPanel';
import { useColorEditing } from '../image/use-color-editing';
import { WorkspaceActions } from './WorkspaceActions';
import s from './BackgroundRemover.module.scss';

const accept = 'image/*';
const isFileDrag = (event: DragEvent) => event.dataTransfer.types.includes('Files') || event.dataTransfer.files.length > 0;
const initialExport: ExportSettings = { format: 'png', quality: 92, scale: 100, trim: false };
const fullSelection: PercentCrop = { unit: '%', x: 0, y: 0, width: 100, height: 100 };
type SettingsPanel = 'background' | 'export';
const previewModes = [
  ['original', 'background-remover.original', ImageIcon],
  ['result', 'background-remover.result', SelectionForegroundIcon],
  ['mask', 'background-remover.mask', CircleHalfIcon],
  ['compare', 'background-remover.compare', ColumnsIcon],
] as const;
const isTextInput = (target: EventTarget | null) => target instanceof Element &&
  !!target.closest('textarea,[contenteditable]:not([contenteditable="false"]),[role="textbox"],input:not([type="file"],[type="button"],[type="checkbox"],[type="range"])');
const keyboardControl = 'input,select,textarea,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="slider"],[role="spinbutton"],[role="combobox"],[role="menu"],[role="listbox"],[role="dialog"],[role="alertdialog"],[aria-expanded="true"][aria-haspopup]';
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
  const workbench = useRef<HTMLElement>(null);
  const ownsFullscreen = useRef(false);
  const liveSource = useRef<RemovalImage>(undefined);
  const [source, setSource] = useState<RemovalImage>();
  const [sourceKey, setSourceKey] = useState(0);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(value => value + 1);
  const [state, setState] = useState<InferenceState>({ phase: 'idle', selection: defaultSelection, sessionReady: false });
  const [mode, setMode] = useState<PreviewMode>('original');
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>('checker');
  const beforeCompare = useRef<ImagePreview>('original');
  const { pending: magicPending, run: editColor, cancel: cancelMagic, release: releaseMagic } = useColorEditing();
  const [removal] = useState(() => new BackgroundRemoval(setState, (result, file, selection) => {
    const image = liveSource.current;
    if (!image || image.file !== file) return;
    cancelMagic();
    image.editor.useModel({ initialMask: result.initialMask, probability: result.probability, selection });
    setMode(previous => previous === 'compare' ? previous : 'result');
    refresh();
  }));
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<DeviceCapabilities>();
  const [opening, setOpening] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<PlainMessageKey>();
  const [tool, setTool] = useState<EditingTool>('view');
  const [settings, setSettings] = useState<SettingsPanel>();
  const [brush, setBrush] = useState(defaultBrush);
  const [colorSettings, setColorSettings] = useState<ColorSettings>(defaultColorSettings);
  const [adjustment, setAdjustment] = useState(0);
  const [cropSelection, setCropSelection] = useState<PercentCrop>();
  const [backgroundDraft, setBackgroundDraft] = useState<OutputBackground>();
  const [invalidHex, setInvalidHex] = useState<string>();
  const [backgroundAsset, setBackgroundAsset] = useState<{ file: File; bitmap: ImageBitmap }>();
  const [selectingImage, setSelectingImage] = useState(false);
  const [loadingBackground, setLoadingBackground] = useState(false);
  const [options, setOptions] = useState<ExportSettings>(initialExport);

  const cropOpen = cropSelection !== undefined;
  const editor = source?.editor;
  const committed = editor?.composition;
  const composition = committed && backgroundDraft ? { ...committed, background: backgroundDraft } : committed;
  const backgroundFile = composition?.background.kind === 'image' ? composition.background.file : undefined;
  const backgroundImage = backgroundFile && backgroundAsset?.file === backgroundFile ? backgroundAsset.bitmap : undefined;
  const busy = state.startedAt !== undefined && state.finishedAt === undefined;
  const editingDisabled = busy || opening || loadingBackground;
  const selection = state.selection;
  const mask = editor?.mask;
  const pendingPreview = adjustment !== 0 || !!backgroundDraft || invalidHex !== undefined || cropOpen;
  const canReset = !!source && !!committed && !editingDisabled && mode !== 'compare' &&
    (pendingPreview || !!editor?.modified || !!editor?.model || committed.turns !== 0 || committed.flipX || committed.flipY ||
      committed.background.kind !== 'transparent' || !sameRect(committed.crop, fullCrop(source.size)));
  const direction = magicDirection(tool);
  const previewMask = useMemo(() => mask && adjustment ? adjustMask(mask, adjustment) : undefined, [mask, adjustment]);
  const canTrim = !!committed && canTrimExport(committed, options.format);
  const { format, trim, scale } = options;
  const exportFrame = useMemo(() => {
    if (source && committed && settings === 'export') return source.outputRect(committed, { format, trim });
  }, [source, committed, settings, format, trim, revision]);
  const outputSize = exportFrame && scaledExportSize(exportFrame, scale);

  useEffect(() => {
    let mounted = true;
    setReady(true);
    void detectRemovalDevice().then(value => {
      if (!mounted) return;
      const backend = value.wasm && value.adapter ? 'webgpu' : 'wasm';
      removal.select({ ...defaultSelection, backend });
      setDevice(value);
    });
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
    const onFullscreenChange = () => {
      if (ownsFullscreen.current && document.fullscreenElement !== document.documentElement) {
        ownsFullscreen.current = false;
        setFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      if (ownsFullscreen.current && document.fullscreenElement === document.documentElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = overflow; };
  }, [fullscreen]);

  useEffect(() => {
    const section = workbench.current;
    if (source && section && (document.activeElement === document.body || section.contains(document.activeElement))) {
      section.querySelector<HTMLElement>('[data-removal-stage] [data-picture]')?.focus({ preventScroll: true });
    }
  }, [source]);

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
    cancelMagic();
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
      releaseMagic();
      liveSource.current = next;
      setSource(next);
      setSourceKey(request);
      setTool('view');
      setSettings(undefined);
      setMode('original');
      setBackdrop('checker');
      beforeCompare.current = 'original';
      setAdjustment(0);
      setCropSelection(undefined);
      setBackgroundDraft(undefined);
      setInvalidHex(undefined);
      setSelectingImage(false);
      setLoadingBackground(false);
      setError(undefined);
      setOptions(initialExport);
    } catch {
      if (request === intake.current) setError('background-remover.error.image');
    } finally {
      if (request === intake.current) setOpening(false);
    }
  }, [removal, cancelMagic, releaseMagic]);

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

  const chooseModel = (model: Model) => removal.select({ ...selection, model });
  const chooseBackend = (backend: Backend) => removal.select({ ...selection, backend });

  const cancelMaskPreview = () => setAdjustment(0);
  const applyMaskPreview = () => {
    if (editingDisabled || mode === 'compare' || !previewMask) return;
    if (editor?.replaceMask(previewMask)) refresh();
    cancelMaskPreview();
    if (mode === 'original') setMode('result');
  };
  const cancelCrop = () => {
    setCropSelection(undefined);
    setTool(current => current === 'crop' ? 'view' : current);
  };
  const cancelBackground = () => {
    setBackgroundDraft(undefined);
    setInvalidHex(undefined);
    setSelectingImage(false);
  };
  const closeSettings = (panel = settings) => {
    if (panel === 'background') cancelBackground();
    setSettings(current => current === panel ? undefined : current);
  };
  const history = useCallback((redo: boolean) => {
    if (!editor || editingDisabled || mode === 'compare' || editor.drawing || !(redo ? editor.canRedo : editor.canUndo)) return false;
    cancelMagic();
    cancelMaskPreview();
    cancelCrop();
    cancelBackground();
    setError(undefined);
    if (redo) editor.redo();
    else editor.undo();
    setMode(previous => previous === 'original' ? 'result' : previous);
    refresh();
    return true;
  }, [editor, editingDisabled, mode, cancelMagic]);

  const fullFrame = source && committed ? frameFor({ ...committed, crop: fullCrop(source.size) }) : undefined;
  const beginCrop = () => {
    if (!committed || !fullFrame) return;
    setCropSelection(toPercent(mapRect(committed.crop, fullFrame.outputPoint), fullFrame));
    setMode('result');
  };
  const chooseTool = (next: EditingTool) => {
    if (!editor || editor.drawing || editingDisabled && next !== 'view') return;
    closeSettings();
    if (next !== tool) {
      cancelMagic();
      cancelCrop();
      cancelMaskPreview();
    }
    setTool(next);
    if (next === 'crop' && !cropOpen) beginCrop();
    if (next === 'view') {
      if (mode === 'compare') setMode(beforeCompare.current);
    } else if (mode === 'compare' || (magicDirection(next) ? mode === 'mask' : mode === 'original')) {
      setMode('result');
    }
  };
  const changeSettings = (panel: SettingsPanel, open: boolean) => {
    if (!open) {
      closeSettings(panel);
      return;
    }
    closeSettings();
    setSettings(panel);
  };
  const choosePreview = (next: PreviewMode) => {
    if (!editor || editor.drawing || cropOpen || mode === next) return;
    if (next === 'compare' && mode !== 'compare') beforeCompare.current = mode;
    setMode(next);
  };
  const pickColor = (point: PreviewPoint) => {
    if (!source || !direction || magicPending || editingDisabled) return;
    const { width, height } = source.size;
    const x = Math.min(width - 1, Math.max(0, Math.floor(point.x)));
    const y = Math.min(height - 1, Math.max(0, Math.floor(point.y)));
    setError(undefined);
    const currentMask = source.editor.mask;
    editColor(source.file, currentMask, {
      seed: y * width + x, direction, tolerance: colorSettings.tolerance, connected: colorSettings.scope === 'connected',
    }, response => {
      if (liveSource.current !== source || source.editor.mask !== currentMask) return;
      if ('error' in response) {
        setError(response.error === 'transparent' ? 'image-mask.error.transparentSample' : 'image-mask.error.pixels');
      } else if ('mask' in response && source.editor.replaceMask(response.mask)) {
        setMode(previous => previous === 'original' ? 'result' : previous);
        refresh();
      }
    });
  };

  const commitComposition = (next: Composition) => {
    editor?.setComposition(next);
    setMode(previous => previous === 'compare' ? previous : 'result');
    setError(undefined);
    refresh();
  };
  const applyCrop = () => {
    if (!source || !committed || !fullFrame || !cropSelection) return;
    const oriented = fromPercent(cropSelection, fullFrame);
    const crop = constrainCrop(mapRect(oriented, fullFrame.sourcePoint), source.size);
    cancelCrop();
    if (!sameRect(committed.crop, crop)) commitComposition({ ...committed, crop });
  };
  const transform = (action: TransformAction) => {
    if (!source || !committed || !fullFrame || !cropSelection) return;
    const next = action === 'left' || action === 'right'
      ? rotate(committed, action === 'left' ? -1 : 1)
      : action === 'horizontal' ? { ...committed, flipX: !committed.flipX }
        : { ...committed, flipY: !committed.flipY };
    const sourceSelection = mapRect(fromPercent(cropSelection, fullFrame), fullFrame.sourcePoint);
    const nextFrame = frameFor({ ...next, crop: fullCrop(source.size) });
    setCropSelection(toPercent(mapRect(sourceSelection, nextFrame.outputPoint), nextFrame));
    commitComposition(next);
  };

  const applyBackground = (background: OutputBackground) => {
    if (!committed) return;
    setBackgroundDraft(undefined);
    setInvalidHex(undefined);
    const current = committed.background;
    if (background.kind === 'solid' && current.kind === 'solid' && background.color.toLowerCase() === current.color.toLowerCase()) return;
    if (background.kind === 'blur' && current.kind === 'blur' && background.radius === current.radius) return;
    commitComposition({ ...committed, background });
  };
  const chooseBackground = (kind: BackgroundKind) => {
    if (!committed || kind === (selectingImage ? 'image' : committed.background.kind)) return;
    cancelBackground();
    if (kind === committed.background.kind) return;
    if (kind === 'image') setSelectingImage(true);
    else if (kind === 'transparent') applyBackground({ kind });
    else if (kind === 'solid') applyBackground({ kind, color: '#FFFFFF' });
    else applyBackground({ kind, radius: 24 });
  };
  const openBackground = async (input: File | CreativeAsset, fit: BackgroundFit) => {
    if (!source) return;
    setLoadingBackground(true);
    setError(undefined);
    const request = ++backgroundRequest.current;
    try {
      let file: File;
      if (input instanceof File) file = input;
      else {
        const url = await creativeImageUrl(input);
        if (!url) throw new Error('Missing creative asset.');
        const response = await fetch(url);
        if (!response.ok) throw new Error('Could not load the creative asset.');
        const blob = await response.blob();
        file = new File([blob], input.image.slice(input.image.lastIndexOf('/') + 1), { type: blob.type });
      }
      const bitmap = await decode(file);
      if (request !== backgroundRequest.current || liveSource.current !== source) {
        bitmap.close();
        return;
      }
      setBackgroundAsset({ file, bitmap });
      cancelBackground();
      commitComposition({ ...source.editor.composition, background: { kind: 'image', file, fit } });
    } catch {
      if (request === backgroundRequest.current) setError('background-remover.error.background');
    } finally {
      if (request === backgroundRequest.current) setLoadingBackground(false);
    }
  };

  const canExport = !!source && !saving && !opening && !pendingPreview && !loadingBackground && (!backgroundFile || !!backgroundImage);
  const exportImage = async (format: ExportSettings['format']) => {
    if (!source || !committed || !canExport || source.editor.drawing) return;
    setSaving(true);
    setError(undefined);
    try {
      const base = source.file.name.replace(/\.[^.]+$/, '') || 'image';
      const blob = await source.export(committed, backgroundImage, { ...options, format });
      if (liveSource.current === source) saveBlob(blob, `${base}-background-removed.${format === 'jpeg' ? 'jpg' : format}`);
    } catch (error) {
      if (liveSource.current === source) setError(error instanceof TransparentJpegError
        ? 'background-remover.error.jpeg' : 'background-remover.error.export');
    } finally {
      setSaving(false);
    }
  };

  const openImage = () => document.getElementById(input)?.click();

  const resetEdits = () => {
    if (!editor || editor.drawing || !canReset) return;
    cancelMagic();
    editor.resetEdits();
    cancelMaskPreview();
    cancelCrop();
    cancelBackground();
    setSettings(undefined);
    setTool('view');
    setMode('original');
    setError(undefined);
    refresh();
  };

  const exitFullscreen = () => {
    setFullscreen(false);
    if (ownsFullscreen.current && document.fullscreenElement === document.documentElement) {
      void document.exitFullscreen().catch(() => {});
    }
  };

  const toggleFullscreen = () => {
    if (fullscreen) {
      exitFullscreen();
      return;
    }
    setFullscreen(true);
    // Use the document so shared overlay portals remain visible.
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      void document.documentElement.requestFullscreen().then(() => {
        if (workbench.current) ownsFullscreen.current = true;
        else if (document.fullscreenElement === document.documentElement) void document.exitFullscreen().catch(() => {});
      }).catch(() => { /* The workbench still fills the viewport. */ });
    }
  };

  const shortcut = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (event.defaultPrevented || event.altKey || event.nativeEvent.isComposing || event.key === 'Process' ||
        !(target instanceof Element) || !event.currentTarget.contains(target)) return;
    const key = event.key.toUpperCase();
    if (target.closest(keyboardControl) && !(key === compareShortcut && target.closest('[data-compare-divider]'))) return;
    if (!editor) return;
    if (event.ctrlKey || event.metaKey) {
      const redo = key === 'Y' && event.ctrlKey && !event.shiftKey || key === 'Z' && event.shiftKey;
      if ((key === 'Z' || redo) && history(redo)) event.preventDefault();
      return;
    }
    if (editor.drawing) return;
    if (key === compareShortcut && !event.shiftKey && !cropOpen) {
      event.preventDefault();
      if (!event.repeat) {
        if (target.matches('[data-compare-divider]')) target.parentElement?.focus({ preventScroll: true });
        choosePreview(mode === 'compare' ? beforeCompare.current : 'compare');
      }
      return;
    }
    const command = editingTools.find(item => item.shortcut === (event.shiftKey ? `Shift+${key}` : key));
    if (command && (!editingDisabled || command.id === 'view')) {
      event.preventDefault();
      if (!event.repeat) chooseTool(command.id);
    }
  };

  const openLabel = t(source ? 'background-remover.replace' : 'background-remover.open');
  const exportError = settings === 'export' && (error === 'background-remover.error.jpeg' || error === 'background-remover.error.export')
    ? t(error) : undefined;
  const statusMessage = opening || loadingBackground ? t('background-remover.decoding')
    : saving ? t('background-remover.exporting')
      : magicPending ? t('background-remover.magicProcessing')
        : !source ? t('background-remover.selectImage')
          : busy || state.phase === 'cancelled' ? t(phaseLabels[state.phase]) : undefined;

  return <section ref={workbench} className={s.shell} aria-labelledby="tool-heading" data-background-workbench data-ready={ready || undefined}
    data-fullscreen={fullscreen || undefined}
    onKeyDown={shortcut}>
    {error && !exportError && <InlineAlert tone="danger" announce="assertive" className={s.pageError}>{t(error)}</InlineAlert>}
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
      <RemovalCanvas key={sourceKey} t={t} locale={locale} image={source} composition={composition} backgroundImage={backgroundImage}
        previewMask={previewMask} mode={mode} tool={tool} brush={brush} disabled={editingDisabled} onTool={chooseTool}
        onEdit={refresh} onPick={pickColor} backdrop={backdrop}
        adjustmentControls={<div className={s.adjustments} role="group" aria-label={t('background-remover.adjustmentTools')}>
          {adjustmentTools.map(({ id, label, icon: Icon, shortcut }) => {
            const title = t(label);
            return <Tooltip key={id} content={shortcut ? <>{title} · <kbd>{shortcut}</kbd></> : title}>
              <IconButton size="compact" label={title} className={s.captionButton} variant="ghost" aria-keyshortcuts={shortcut} aria-pressed={tool === id}
                disabled={!source || editingDisabled} onClick={() => chooseTool(id)}>
                <span className={s.toolbarCaption}><Icon size={18} aria-hidden /><span aria-hidden>{title}</span></span>
              </IconButton>
            </Tooltip>;
          })}
        </div>}
        historyControls={<div className={s.history} role="group" aria-label={t('background-remover.history')}>
          <Tooltip content={<>{t('background-remover.undo')} · <kbd>{historyShortcutLabels.undo}</kbd></>}><IconButton size="compact"
            label={t('background-remover.undo')} aria-keyshortcuts="Control+Z Meta+Z" variant="ghost"
            disabled={editingDisabled || mode === 'compare' || !editor?.canUndo} onClick={() => history(false)}><ArrowArcLeftIcon size={18} aria-hidden /></IconButton></Tooltip>
          <Tooltip content={<>{t('background-remover.redo')} · <kbd>{historyShortcutLabels.redo}</kbd></>}><IconButton size="compact"
            label={t('background-remover.redo')} aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y" variant="ghost"
            disabled={editingDisabled || mode === 'compare' || !editor?.canRedo} onClick={() => history(true)}><ArrowArcRightIcon size={18} aria-hidden /></IconButton></Tooltip>
        </div>}
        workspaceActions={<div className={s.leftControls}>
          <KeyboardShortcuts t={t} />
          <WorkspaceActions t={t} canReset={canReset} canExport={canExport}
            fullscreen={fullscreen} onReset={resetEdits} onFullscreen={toggleFullscreen} onExport={format => void exportImage(format)} />
        </div>}
        fileActions={<div className={s.fileActions}>
          <Tooltip content={openLabel}><IconButton size="compact" label={openLabel} className={`${s.captionButton} ${s.replaceButton}`} variant="ghost"
            disabled={!ready} onClick={openImage}>
            <span className={s.toolbarCaption}>
              <FolderOpenIcon size={18} aria-hidden /><span aria-hidden>{openLabel}</span>
            </span>
          </IconButton></Tooltip>
          <ToolbarPanel label={t('background-remover.background')} icon={<PaintBucketIcon size={18} aria-hidden />}
            disabled={!source || opening || cropOpen} open={settings === 'background'} onOpenChange={open => changeSettings('background', open)}>
            {source && committed && <BackgroundControls t={t} locale={locale} background={committed.background} draft={backgroundDraft}
              invalidHex={invalidHex} onInvalidHex={setInvalidHex}
              selectingImage={selectingImage} onKind={chooseBackground}
              onDraft={background => { setBackgroundDraft(background); setMode('result'); }}
              onApply={() => { if (backgroundDraft) applyBackground(backgroundDraft); }}
              onCancel={cancelBackground} onImage={openBackground}
              onFit={fit => {
                const background = committed.background;
                if (background.kind === 'image' && background.fit !== fit) applyBackground({ ...background, fit });
              }}
              backdrop={backdrop} onBackdrop={setBackdrop} backdropDisabled={mode === 'mask'}
              disabled={editingDisabled || mode === 'compare'} />}
          </ToolbarPanel>
          <ToolbarPanel label={t('background-remover.export')} icon={<ExportIcon size={18} aria-hidden />} primary showTitle={false}
            disabled={!source || opening || cropOpen} open={settings === 'export'} onOpenChange={open => changeSettings('export', open)}>
            <ExportControls t={t} options={options} onOptions={next => { setOptions(next); setError(undefined); }}
              dimensions={outputSize ? outputSize.width + ' × ' + outputSize.height + ' px' : ''}
              canTrim={canTrim} saving={saving} error={exportError} disabled={!canExport} onExport={() => void exportImage(options.format)} />
          </ToolbarPanel>
        </div>}
        previewControls={<div className={s.previewModes} role="group" aria-label={t('background-remover.preview')}>
          {previewModes.map(([value, key, Icon]) => {
            const label = t(key);
            const compare = value === 'compare';
            return <Tooltip key={value} content={compare ? <>{label} · <kbd>{compareShortcut}</kbd></> : label}>
              <IconButton size="compact" label={label} variant="ghost" aria-pressed={mode === value} disabled={!source || cropOpen}
                aria-keyshortcuts={compare ? compareShortcut : undefined}
                onClick={() => choosePreview(compare && mode === 'compare' ? beforeCompare.current : value)}>
                <Icon size={18} aria-hidden />
              </IconButton>
            </Tooltip>;
          })}
        </div>}
        intake={<FileDropzone id={input} label={t('background-remover.drop')} hint={t('background-remover.paste')} accent="lavender" accept={accept} disabled={!ready}
          issueMessages={{ type: t('general.unsupportedFileType'), size: t('general.fileIsTooLarge'), count: t('general.tooManyFiles') }}
          onFilesReceived={receive} />}
        crop={source && composition && cropSelection ? (viewport, view) => <RemovalCrop image={source} composition={composition} background={backgroundImage}
          viewport={viewport} view={view} t={t} backdrop={backdrop} selection={cropSelection}
          onChange={selection => { if (selection.width && selection.height) setCropSelection(selection); }} /> : undefined}
        overlay={busy && <ProcessingNotice t={t} locale={locale} state={state} retained={mode !== 'original'} onCancel={() => removal.cancel()} />} />
      <RemovalControls t={t} locale={locale} state={state} device={device} busy={busy || !device}
        canRun={!!source && !!device?.wasm && !editingDisabled && adjustment === 0 && !cropOpen && mode !== 'compare'}
        modified={editor?.modified ?? false} onModel={chooseModel} onBackend={chooseBackend} onRun={() => {
          if (source && !source.editor.drawing) {
            cancelMagic();
            removal.run(source.file);
          }
        }}>
        {source && committed && (tool === 'adjust' ? <MaskAdjustment t={t} adjustment={adjustment}
          onAdjustment={value => { setAdjustment(value); if (value && mode === 'original') setMode('result'); }}
          onApply={applyMaskPreview} onCancel={cancelMaskPreview} modified={editor?.modified ?? false} disabled={editingDisabled || mode === 'compare'}
          onReset={() => { cancelMaskPreview(); editor?.resetMask(); setMode('result'); refresh(); }} />
          : cropOpen ? <CropControls t={t} disabled={editingDisabled} onTransform={transform}
            onSelectAll={() => setCropSelection(fullSelection)} onApply={applyCrop} onCancel={cancelCrop} />
          : <MaskControls className={s.controlSection} key={sourceKey} t={t} tool={tool} brush={brush} onBrush={setBrush}
            pending={magicPending} colorSettings={colorSettings} onColorSettings={setColorSettings}
            disabled={editingDisabled || mode === 'compare'} />)}
      </RemovalControls>
      <footer className={s.status}>
        <span className={s.privacy}><LockSimpleIcon size={15} aria-hidden /> {t('background-remover.private')}</span>
        <div className={s.statusRight}>
          {source && <div className={s.sourceInfo} title={source.file.name}>
            <span>{source.file.name}</span>
            <span>{source.size.width} × {source.size.height} px</span>
          </div>}
          <span role="status" data-removal-phase={state.phase}>{statusMessage}</span>
        </div>
      </footer>
    </div>
  </section>;
}
