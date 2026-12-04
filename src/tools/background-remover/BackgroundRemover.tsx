import { useCallback, useEffect, useId, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { ArrowArcLeftIcon, ArrowArcRightIcon, CircleHalfIcon, ColumnsIcon, ExportIcon, FolderOpenIcon, ImageIcon, LockSimpleIcon, PaintBucketIcon, SelectionForegroundIcon } from '@phosphor-icons/react';
import type { PercentCrop } from 'react-image-crop';
import { translator, type PlainMessageKey } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { Tooltip } from '../../ui/Tooltip';
import { saveBlob } from '../general/ui';
import { constrainCrop, fromPercent, fullCrop, toPercent, type CropRect } from '../image-resize-crop/geometry';
import { clamp, type PreviewPoint } from '../image/preview-geometry';
import type { ToolProps } from '../types';
import { frameFor, mapRect, rotate, type Composition, type OutputBackground } from './composition';
import { detectRemovalDevice } from './device';
import { adjustmentTools, brushLimits, compareShortcut, editingTools, magicDirection, type EditingTool } from './editing-tools';
import { ApplyActions, BackgroundControls, CropControls, ExportControls, MaskAdjustment, MaskControls,
  type BackgroundKind, type ColorSettings, type ExportSettings, type PreviewBackdrop, type TransformAction } from './EditingControls';
import { BackgroundRemoval, type InferenceState } from './inference-client';
import { KeyboardShortcuts } from './KeyboardShortcuts';
import { adjustMask } from './mask-edits';
import { defaultSelection, preferredBackend, type Backend, type DeviceCapabilities, type Model } from './protocol';
import { RemovalCanvas } from './RemovalCanvas';
import { RemovalCrop } from './RemovalCrop';
import { RemovalImage, TransparentJpegError, type ExportOptions, type ImagePreview, type PreviewMode } from './removal-image';
import { phaseLabels, ProcessingNotice, RemovalControls } from './RemovalControls';
import { ToolbarPanel } from './ToolbarPanel';
import { useColorPreview } from './use-color-preview';
import { WorkspaceActions } from './WorkspaceActions';
import s from './BackgroundRemover.module.scss';

const accept = 'image/*';
const isFileDrag = (event: DragEvent) => event.dataTransfer.types.includes('Files') || event.dataTransfer.files.length > 0;
const initialExport: ExportSettings = { quality: 92, trim: false };
type SettingsPanel = 'adjust' | 'crop' | 'background' | 'export';
const previewModes = [
  ['original', 'background-remover.original', ImageIcon],
  ['result', 'background-remover.result', SelectionForegroundIcon],
  ['mask', 'background-remover.mask', CircleHalfIcon],
  ['compare', 'background-remover.compare', ColumnsIcon],
] as const;
const isTextInput = (target: EventTarget | null) => target instanceof Element &&
  !!target.closest('textarea,[contenteditable]:not([contenteditable="false"]),[role="textbox"],input:not([type="file"],[type="button"],[type="checkbox"],[type="range"])');
const keyboardControl = 'input,select,textarea,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="slider"],[role="spinbutton"],[role="combobox"],[role="menu"],[role="listbox"],[role="dialog"],[role="alertdialog"],[aria-expanded="true"][aria-haspopup]';
const activationControl = 'button,a[href],summary,[role="button"],[role="checkbox"],[role="radio"],[role="switch"]';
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
  const [state, setState] = useState<InferenceState>({ phase: 'idle', selection: defaultSelection });
  const [mode, setMode] = useState<PreviewMode>('original');
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>('checker');
  const beforeCompare = useRef<ImagePreview>('original');
  const [removal] = useState(() => new BackgroundRemoval(setState, (result, file, selection) => {
    const image = liveSource.current;
    if (!image || image.file !== file) return;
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
  const [temporaryPan, setTemporaryPan] = useState(false);
  const [brush, setBrush] = useState({ size: 38, hardness: 75 });
  const [colorSettings, setColorSettings] = useState<ColorSettings>({ scope: 'connected', tolerance: 12 });
  const [colorSeed, setColorSeed] = useState<number>();
  const [adjustment, setAdjustment] = useState(0);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropSelection, setCropSelection] = useState<PercentCrop>();
  const [backendChoices, setBackendChoices] = useState<Partial<Record<Model, Backend>>>({});
  const [backgroundDraft, setBackgroundDraft] = useState<OutputBackground>();
  const [invalidHex, setInvalidHex] = useState<string>();
  const [backgroundAsset, setBackgroundAsset] = useState<{ file: File; bitmap: ImageBitmap }>();
  const [choosingBackground, setChoosingBackground] = useState(false);
  const [options, setOptions] = useState<ExportSettings>(initialExport);

  const editor = source?.editor;
  const committed = editor?.composition;
  const composition = committed && backgroundDraft ? { ...committed, background: backgroundDraft } : committed;
  const backgroundFile = composition?.background.kind === 'image' ? composition.background.file : undefined;
  const backgroundImage = backgroundFile && backgroundAsset?.file === backgroundFile ? backgroundAsset.bitmap : undefined;
  const busy = state.startedAt !== undefined && state.finishedAt === undefined;
  const editingDisabled = busy || opening || choosingBackground;
  const selection = state.selection;
  const mask = editor?.mask;
  const editPreview = colorSeed !== undefined || adjustment !== 0;
  const pendingPreview = editPreview || !!backgroundDraft || invalidHex !== undefined || cropOpen;
  const canReset = !!source && !!committed && !editingDisabled && mode !== 'compare' &&
    (pendingPreview || !!editor?.modified || !!editor?.model || committed.turns !== 0 || committed.flipX || committed.flipY ||
      committed.background.kind !== 'transparent' || !sameRect(committed.crop, fullCrop(source.size)));
  const direction = magicDirection(tool);
  const colorQuery = useMemo(() => colorSeed === undefined || !direction ? undefined : ({
    seed: colorSeed, tolerance: colorSettings.tolerance, connected: colorSettings.scope === 'connected', direction,
  }), [colorSeed, colorSettings, direction]);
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
    const release = (event: globalThis.KeyboardEvent) => {
      if (event.code === 'Space' || event.key === ' ') setTemporaryPan(false);
    };
    const blur = () => setTemporaryPan(false);
    window.addEventListener('keyup', release);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', blur);
    };
  }, []);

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
      setSettings(undefined);
      setTemporaryPan(false);
      setMode('original');
      setBackdrop('checker');
      beforeCompare.current = 'original';
      setColorSeed(undefined);
      setAdjustment(0);
      setCropOpen(false);
      setCropSelection(undefined);
      setBackgroundDraft(undefined);
      setInvalidHex(undefined);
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
    if (editingDisabled || mode === 'compare' || color.pending || !previewMask) return;
    if (editor?.replaceMask(previewMask)) refresh();
    cancelMaskPreview();
    if (mode === 'original') setMode('result');
  };
  const cancelCrop = () => {
    setCropOpen(false);
    setCropSelection(undefined);
    setTool(current => current === 'crop' ? 'view' : current);
  };
  const cancelBackground = () => {
    setBackgroundDraft(undefined);
    setInvalidHex(undefined);
  };
  const closeSettings = (panel = settings) => {
    if (panel === 'adjust') setAdjustment(0);
    if (panel === 'background') cancelBackground();
    setSettings(current => current === panel ? undefined : current);
  };
  const history = useCallback((redo: boolean) => {
    if (!editor || editingDisabled || mode === 'compare' || editor.drawing || !(redo ? editor.canRedo : editor.canUndo)) return false;
    setColorSeed(undefined);
    setAdjustment(0);
    setCropOpen(false);
    setCropSelection(undefined);
    setTool(current => current === 'crop' ? 'view' : current);
    setBackgroundDraft(undefined);
    setInvalidHex(undefined);
    setError(undefined);
    if (redo) editor.redo();
    else editor.undo();
    setMode(previous => previous === 'original' ? 'result' : previous);
    refresh();
    return true;
  }, [editor, editingDisabled, mode]);

  const fullFrame = source && committed ? frameFor({ ...committed, crop: fullCrop(source.size) }) : undefined;
  const beginCrop = () => {
    if (!source || !committed || !fullFrame) return;
    const whole = fullCrop(source.size);
    setCropSelection(sameRect(whole, committed.crop) ? undefined : toPercent(mapRect(committed.crop, fullFrame.outputPoint), fullFrame));
    setMode('result');
    setCropOpen(true);
  };
  const chooseTool = (next: EditingTool) => {
    if (!editor || editor.drawing || editingDisabled && next !== 'view') return;
    closeSettings();
    if (next !== tool) {
      cancelCrop();
      cancelMaskPreview();
    }
    setTool(next);
    if (next === 'magic-restore') setMode('original');
    else if (next === 'view' && mode === 'compare') setMode(beforeCompare.current);
    else if (next === 'magic-erase' || next !== 'view' && (mode === 'original' || mode === 'compare')) setMode('result');
  };
  const startCrop = () => {
    chooseTool('crop');
    if (cropOpen) setCropSelection(undefined);
    else beginCrop();
  };
  const changeSettings = (panel: SettingsPanel, open: boolean) => {
    if (!open) {
      closeSettings(panel);
      return;
    }
    if (panel === 'adjust') chooseTool('adjust');
    else {
      closeSettings();
      if (panel === 'crop') {
        cancelMaskPreview();
        if (mode === 'compare') setMode('result');
      }
    }
    setSettings(panel);
  };
  const choosePreview = (next: PreviewMode) => {
    if (!editor || editor.drawing || cropOpen || mode === next) return;
    if (next === 'compare' && mode !== 'compare') beforeCompare.current = mode;
    setMode(next);
  };
  const pickColor = (point: PreviewPoint) => {
    if (!source || !direction) return;
    const { width, height } = source.size;
    const x = Math.min(width - 1, Math.max(0, Math.floor(point.x)));
    const y = Math.min(height - 1, Math.max(0, Math.floor(point.y)));
    setError(undefined);
    setColorSeed(y * width + x);
    setMode('result');
  };

  const commitComposition = (next: Composition) => {
    editor?.setComposition(next);
    setMode(previous => previous === 'compare' ? previous : 'result');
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
    setInvalidHex(undefined);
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
      cancelBackground();
      commitComposition({ ...current, background: { kind: 'image', file, fit: current.background.kind === 'image' ? current.background.fit : 'cover' } });
    } catch {
      if (request === backgroundRequest.current) setError('background-remover.error.background');
    } finally {
      if (request === backgroundRequest.current) setChoosingBackground(false);
    }
  };

  const canExport = !!source && !saving && !opening && !pendingPreview && !choosingBackground && (!backgroundFile || !!backgroundImage);
  const exportImage = async (format: ExportOptions['format']) => {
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
    if (key === 'ESCAPE' && !event.shiftKey && !event.ctrlKey && !event.metaKey && fullscreen && !ownsFullscreen.current &&
        (!pendingPreview || editingDisabled || mode === 'compare')) {
      event.preventDefault();
      exitFullscreen();
      return;
    }
    if (!editor) return;
    if (event.ctrlKey || event.metaKey) {
      const redo = key === 'Y' && event.ctrlKey && !event.shiftKey || key === 'Z' && event.shiftKey;
      if ((key === 'Z' || redo) && history(redo)) event.preventDefault();
      return;
    }
    if (event.code === 'Space' || event.key === ' ') {
      if (target.closest(activationControl)) return;
      event.preventDefault();
      setTemporaryPan(true);
      return;
    }
    if (editor.drawing || temporaryPan) return;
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
      if (!event.repeat) {
        if (command.id === 'crop') {
          if (!cropOpen) startCrop();
        } else chooseTool(command.id);
      }
      return;
    }
    if (editingDisabled || mode === 'compare') return;
    if (tool === 'erase' || tool === 'restore') {
      const step = event.code === 'BracketLeft' || key === '[' || key === '{' ? -1
        : event.code === 'BracketRight' || key === ']' || key === '}' ? 1 : 0;
      if (step) {
        event.preventDefault();
        const setting = event.shiftKey ? 'hardness' : 'size';
        const { min, max } = brushLimits[setting];
        setBrush(previous => ({ ...previous, [setting]: clamp(previous[setting] + step * (event.shiftKey ? 5 : 10), min, max) }));
        return;
      }
    }
    if ((key !== 'ENTER' && key !== 'ESCAPE') || event.shiftKey || event.repeat ||
        key === 'ENTER' && target.closest(activationControl)) return;
    const apply = key === 'ENTER';
    if (cropOpen) {
      if (apply && (!cropSelection?.width || !cropSelection.height)) return;
      event.preventDefault();
      (apply ? applyCrop : cancelCrop)();
    } else if (editPreview) {
      if (apply && (color.pending || !previewMask)) return;
      event.preventDefault();
      (apply ? applyMaskPreview : cancelMaskPreview)();
    } else if (backgroundDraft || invalidHex !== undefined) {
      if (apply && (!backgroundDraft || invalidHex !== undefined)) return;
      event.preventDefault();
      if (apply && backgroundDraft) applyBackground(backgroundDraft);
      else cancelBackground();
    }
  };

  const openLabel = t(source ? 'background-remover.replace' : 'background-remover.open');
  const exportError = settings === 'export' && (error === 'background-remover.error.jpeg' || error === 'background-remover.error.export')
    ? t(error) : undefined;
  const statusMessage = opening ? t('background-remover.decoding')
    : saving ? t('background-remover.exporting')
      : color.pending ? t('background-remover.colorPreview')
        : pendingPreview ? t('background-remover.pendingPreview')
          : !source ? t('background-remover.selectImage')
            : busy || state.phase === 'cancelled' ? t(phaseLabels[state.phase]) : undefined;

  return <section ref={workbench} className={s.shell} aria-labelledby="tool-heading" data-background-workbench data-ready={ready || undefined}
    data-fullscreen={fullscreen || undefined}
    onKeyDown={shortcut} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setTemporaryPan(false);
    }}>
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
        previewMask={previewMask} mode={mode} tool={tool} brush={brush} temporaryPan={temporaryPan} disabled={editingDisabled} onTool={chooseTool}
        onEdit={refresh} onPick={pickColor} backdrop={backdrop}
        adjustmentControls={<div className={s.adjustments} role="group" aria-label={t('background-remover.adjustmentTools')}>
          {adjustmentTools.map(({ id, label, icon: Icon, shortcut }) => <ToolbarPanel key={id} label={t(label)} shortcut={shortcut}
            icon={<Icon size={19} aria-hidden />} disabled={!source || editingDisabled} open={settings === id} active={id === 'crop' && cropOpen}
            onOpenChange={open => changeSettings(id, open)}>
            {id === 'adjust' ? <MaskAdjustment t={t} adjustment={adjustment} onAdjustment={setAdjustment}
              onApply={applyMaskPreview} onCancel={cancelMaskPreview} modified={editor?.modified ?? false} disabled={editingDisabled || mode === 'compare'}
              onReset={() => { cancelMaskPreview(); editor?.resetMask(); setMode('result'); refresh(); }} />
              : source && committed && <CropControls t={t} cropped={!sameRect(committed.crop, fullCrop(source.size))}
                disabled={editingDisabled || mode === 'compare'} onTransform={transform} onNew={startCrop} onTrim={trim}
                onReset={() => commitCrop(fullCrop(source.size))} />}
          </ToolbarPanel>)}
        </div>}
        historyControls={<div className={s.history} role="group" aria-label={t('background-remover.history')}>
          <Tooltip content={t('background-remover.undo')}><IconButton label={t('background-remover.undo')} variant="ghost"
            disabled={editingDisabled || mode === 'compare' || !editor?.canUndo} onClick={() => history(false)}><ArrowArcLeftIcon size={19} aria-hidden /></IconButton></Tooltip>
          <Tooltip content={t('background-remover.redo')}><IconButton label={t('background-remover.redo')} variant="ghost"
            disabled={editingDisabled || mode === 'compare' || !editor?.canRedo} onClick={() => history(true)}><ArrowArcRightIcon size={19} aria-hidden /></IconButton></Tooltip>
        </div>}
        workspaceActions={<div className={s.leftControls}>
          <KeyboardShortcuts t={t} />
          <WorkspaceActions t={t} canReset={canReset} canExport={canExport}
            fullscreen={fullscreen} onReset={resetEdits} onFullscreen={toggleFullscreen} onExport={format => void exportImage(format)} />
        </div>}
        fileActions={<div className={s.fileActions}>
          <Tooltip content={openLabel}><IconButton label={openLabel} size="sm" variant="ghost"
            disabled={!ready} onClick={openImage}><FolderOpenIcon size={19} aria-hidden /></IconButton></Tooltip>
          <ToolbarPanel label={t('background-remover.adjustBackground')} icon={<PaintBucketIcon size={19} aria-hidden />}
            disabled={!source || opening || cropOpen} open={settings === 'background'} onOpenChange={open => changeSettings('background', open)}>
            {source && committed && <BackgroundControls t={t} background={committed.background} draft={backgroundDraft}
              invalidHex={invalidHex} onInvalidHex={setInvalidHex}
              choosingImage={choosingBackground} onKind={chooseBackground}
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
          <ToolbarPanel label={t('background-remover.advancedExport')} icon={<ExportIcon size={19} aria-hidden />} primary
            disabled={!source || opening || cropOpen} open={settings === 'export'} onOpenChange={open => changeSettings('export', open)}>
            <ExportControls t={t} options={options} onOptions={setOptions} dimensions={dimensions}
              error={exportError} disabled={!canExport} onExport={format => void exportImage(format)} />
          </ToolbarPanel>
        </div>}
        previewControls={<div className={s.previewModes} role="group" aria-label={t('background-remover.preview')}>
          {previewModes.map(([value, key, Icon]) => {
            const label = t(key);
            const compare = value === 'compare';
            return <Tooltip key={value} content={compare ? <>{label} <kbd>{compareShortcut}</kbd></> : label}>
              <IconButton label={label} variant="ghost" aria-pressed={mode === value} disabled={!source || cropOpen}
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
        crop={source && composition && cropOpen ? (viewport, view, panning) => <RemovalCrop image={source} composition={composition} background={backgroundImage}
          viewport={viewport} view={view} panning={panning} t={t} selection={cropSelection} onChange={setCropSelection} /> : undefined}
        cropActions={cropOpen && <div className={s.cropActions}>
          <ApplyActions t={t} action={t('background-remover.applyCrop')} apply={applyCrop} cancel={cancelCrop}
            disabled={!cropSelection?.width || !cropSelection.height || editingDisabled} />
        </div>}
        overlay={busy && <ProcessingNotice t={t} locale={locale} state={state} retained={mode !== 'original'} onCancel={() => removal.cancel()} />} />
      <RemovalControls t={t} locale={locale} state={state} device={device} busy={busy || !ready}
        canRun={!!source && !opening && !editPreview && !cropOpen && mode !== 'compare'}
        modified={editor?.modified ?? false} onModel={chooseModel} onBackend={chooseBackend} onRun={() => {
          if (source && !source.editor.drawing) removal.run(source.file);
        }}>
        {source && <MaskControls key={sourceKey} t={t} tool={tool} brush={brush} onBrush={setBrush} color={colorResult?.color}
          colorPending={color.pending} colorSettings={colorSettings} samplingOriginal={mode === 'original'}
          onSampleOriginal={() => choosePreview('original')}
          onColorSettings={settings => { setColorSettings(settings); if (colorSeed !== undefined) setMode('result'); }}
          onApply={applyMaskPreview} onCancel={cancelMaskPreview} disabled={editingDisabled || mode === 'compare'} />}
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
