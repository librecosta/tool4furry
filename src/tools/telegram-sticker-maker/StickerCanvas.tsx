import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import ReactCrop from 'react-image-crop';
import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon, CheckIcon, CropIcon, FlipHorizontalIcon, FlipVerticalIcon,
  FrameCornersIcon, HandPalmIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, NumberSquareOneIcon } from '@phosphor-icons/react';
import { DropdownMenu, MenuItem } from '../../ui/ActionMenu';
import { Button, IconButton } from '../../ui/Button';
import { ComparisonDivider } from '../../ui/ComparisonDivider';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Tooltip } from '../../ui/Tooltip';
import { constrain, fitScale, previewPoint, zoomAndPan, zoomRange, type PreviewPoint } from '../image/preview-geometry';
import { editKeys, editShortcut, handleViewShortcut, historyShortcut, viewKeys } from '../image/preview-shortcuts';
import { usePreviewWheel } from '../image/use-preview-wheel';
import { useTemporaryPan } from '../image/use-temporary-pan';
import { fromPercent, fullCrop, toPercent, type CropRect, type Size } from '../image-resize-crop/geometry';
import '../image-resize-crop/crop.css';
import { frameFor, rotate } from '../image/orientation';
import { MaskControls, type ColorSettings } from '../image/MaskControls';
import { defaultBrush, defaultColorSettings, maskTools, type MaskTool } from '../image/mask-tools';
import { useColorEditing } from '../image/use-color-editing';
import { StickerMaskCanvas, type MaskPointer, type StickerMaskEditing } from './StickerMaskCanvas';
import { initialGeometry, type StickerGeometry } from './settings';
import type { StickerSourcePreview } from './session';
import type { Translate } from '../../i18n/runtime';
import { backdrops, type PreviewBackground } from './preview';
import s from './TelegramStickerMaker.module.scss';

type Preview = 'original' | 'result' | 'compare';
const initialView = { scale: 1, x: 0, y: 0 };

export type StickerPreviewState = {
  mode: Preview; backdrop: PreviewBackground; split: number; automatic: boolean; manual: typeof initialView;
};

export type StickerCanvasEditing = {
  geometry: StickerGeometry;
  maskEditing?: StickerMaskEditing;
  cropping: boolean;
  toggleCrop: () => void;
  crop: (crop: CropRect) => void;
  endCrop: () => void;
  changeGeometry: (change: Partial<StickerGeometry>) => void;
};

type PreviewBackdropProps = {
  value: PreviewBackground; onChange: (value: PreviewBackground) => void; t: Translate;
};

export function PreviewBackdropControl({ value, onChange, t }: PreviewBackdropProps) {
  return <SegmentedControl label={t('telegram-sticker-maker.background')} density="compact" value={value} itemClassName={s.backdropSegment}
    items={(Object.keys(backdrops) as PreviewBackground[]).map(option => ({ value: option, label: t(backdrops[option]) }))}
    onValueChange={onChange} />;
}

function CompositionPixels({ pixels }: { pixels: ImageData }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    canvas.current?.getContext('2d')?.putImageData(pixels, 0, 0);
  }, [pixels]);
  return <canvas width={pixels.width} height={pixels.height} ref={canvas} aria-hidden />;
}

export function StickerCanvas({ source, original, encoded, pixels, outputSize, animated, editing, updating, saved, selectedPreview,
  onSelectPreview, sourceOnly, onPreviewChange, t }: {
  source: StickerSourcePreview;
  original: string;
  encoded?: string;
  pixels?: ImageData;
  outputSize?: Size;
  animated?: { result?: ReactNode; composition?: ReactNode; size?: { width: number; height: number }; available?: boolean };
  editing?: StickerCanvasEditing;
  updating?: boolean;
  saved?: StickerPreviewState;
  selectedPreview?: Preview;
  onSelectPreview?: (mode: Preview) => void;
  sourceOnly?: boolean;
  onPreviewChange?: (state: StickerPreviewState) => void;
  t: Translate;
}) {
  const hasEditTools = !!editing;
  const cropping = editing?.cropping ?? false;
  const geometry = editing?.geometry;
  const [maskTool, setMaskTool] = useState<MaskTool>();
  const [brush, setBrush] = useState(defaultBrush);
  const [color, setColor] = useState<ColorSettings>(defaultColorSettings);
  const [maskError, setMaskError] = useState<'transparent' | 'pixels'>();
  const colorEditing = useColorEditing();
  const { cancel: cancelColor, release: releaseColor } = colorEditing;
  const maskPointer = useRef<MaskPointer>(undefined);
  const maskEditing = editing?.maskEditing;
  const editable = maskTool && !cropping ? maskEditing?.mask : undefined;
  const crop = geometry?.crop ?? fullCrop(source);
  const maskFrame = editable && geometry ? frameFor({ ...geometry, crop }) : undefined;

  useEffect(() => {
    cancelColor();
    setMaskError(undefined);
  }, [editable, crop.x, crop.y, crop.width, crop.height, geometry?.turns, geometry?.flipX, geometry?.flipY, maskTool, cancelColor]);
  useEffect(() => {
    if (!editable) releaseColor();
  }, [!!editable, releaseColor]);
  const canReset = geometry && (geometry.crop || geometry.turns || geometry.flipX || geometry.flipY);
  const [localMode, setLocalMode] = useState<Preview>(saved?.mode ?? 'result');
  const mode = selectedPreview ?? localMode;
  const selectMode = onSelectPreview ?? setLocalMode;
  const beforeCompare = useRef<Exclude<Preview, 'compare'>>('result');
  const [backdrop, setBackdrop] = useState<PreviewBackground>(saved?.backdrop ?? 'checker');
  const [split, setSplit] = useState(saved?.split ?? 50);
  const [automatic, setAutomatic] = useState(saved?.automatic ?? true);
  const [manual, setManual] = useState(saved?.manual ?? initialView);
  const [viewport, setViewport] = useState({ width: 1, height: 1, leftInset: 0, topInset: 0, bottomInset: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const temporaryPan = useTemporaryPan(stage, cancelGesture);
  const editToolbar = useRef<HTMLDivElement>(null);
  const modeToolbar = useRef<HTMLDivElement>(null);
  const viewToolbar = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, PreviewPoint>());
  const sourceSize = source;
  const rendered = animated ? (animated.result || animated.composition ? animated.size : undefined) : outputSize ?? pixels;
  const preview = cropping || maskFrame || sourceOnly || !rendered ? 'original' : mode;
  const showOriginal = cropping || preview === 'original' || !rendered;
  const size = maskFrame ?? (showOriginal ? sourceSize : rendered);
  const { topInset, bottomInset } = viewport;
  const sidePadding = 14;
  const leftInset = Math.max(sidePadding, viewport.leftInset);
  const viewingArea = {
    width: Math.max(1, viewport.width - leftInset - sidePadding),
    height: Math.max(1, viewport.height - topInset - bottomInset),
  };
  const center = { x: (leftInset - sidePadding) / 2, y: (topInset - bottomInset) / 2 };
  const fit = fitScale(size, viewingArea);
  const constrainView = (next: typeof initialView) => {
    if (!maskFrame) return constrain(next, size, viewport);
    // A user must be able to pan every source pixel clear of the floating controls.
    const view = constrain({ ...next, x: next.x - center.x, y: next.y - center.y }, size, viewingArea);
    return { ...view, x: view.x + center.x, y: view.y + center.y };
  };
  const view = automatic ? { ...center, scale: fit } : constrainView(manual);
  const liveView = useRef(view);
  useLayoutEffect(() => { liveView.current = view; });
  const frame = { width: size.width * view.scale, height: size.height * view.scale,
    left: (viewport.width - size.width * view.scale) / 2 + view.x,
    top: (viewport.height - size.height * view.scale) / 2 + view.y };
  const comparison = !cropping && preview === 'compare' && !!rendered;

  useLayoutEffect(() => {
    const element = stage.current!;
    const left = editToolbar.current;
    const upper = modeToolbar.current;
    const lower = viewToolbar.current;
    const resize = () => setViewport({
      width: element.clientWidth,
      height: element.clientHeight,
      leftInset: left ? left.offsetLeft + left.offsetWidth + 8 : 0,
      topInset: upper ? upper.offsetTop + upper.offsetHeight + 8 : 0,
      bottomInset: lower ? element.clientHeight - lower.offsetTop + 8 : 0,
    });
    const watcher = new ResizeObserver(resize);
    watcher.observe(element);
    if (left) watcher.observe(left);
    if (upper) watcher.observe(upper);
    if (lower) watcher.observe(lower);
    resize();
    return () => watcher.disconnect();
  }, [hasEditTools, sourceOnly, !!maskFrame]);
  useEffect(() => {
    onPreviewChange?.({ mode, backdrop, split, automatic, manual });
  }, [mode, backdrop, split, automatic, manual, onPreviewChange]);
  useLayoutEffect(() => {
    if (cropping) setAutomatic(true);
  }, [cropping]);
  const update = (next: typeof initialView) => {
    liveView.current = constrainView(next);
    setAutomatic(false);
    setManual(liveView.current);
  };
  const range = zoomRange(fit);
  const transform = (factor: number, start?: PreviewPoint, end = start) => {
    if (maskPointer.current) return false;
    const before = liveView.current;
    const next = constrainView(zoomAndPan(before, factor, range, start, end));
    if (next.scale === before.scale && next.x === before.x && next.y === before.y) return false;
    update(next);
    return true;
  };
  const actual = () => { if (!maskPointer.current) update(initialView); };
  const fitCanvas = () => {
    if (maskPointer.current) return;
    liveView.current = { ...center, scale: fit };
    setAutomatic(true);
  };
  usePreviewWheel(stage, (factor, point) => !cropping && !pointers.current.size && transform(factor, point));

  const pointer = (event: PointerEvent<HTMLDivElement>) =>
    previewPoint(event.currentTarget.getBoundingClientRect(), event.clientX, event.clientY);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const next = pointer(event);
    pointers.current.set(event.pointerId, next);
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const distance = (p: PreviewPoint) => Math.hypot(p.x - other.x, p.y - other.y);
      const mid = (p: PreviewPoint) => ({ x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 });
      transform(distance(next) / Math.max(1, distance(previous)), mid(previous), mid(next));
    } else {
      transform(1, previous, next);
    }
  };
  function cancelGesture() {
    maskPointer.current?.cancel();
    const ids = [...pointers.current.keys()];
    pointers.current.clear();
    for (const id of ids) if (stage.current?.hasPointerCapture(id)) stage.current.releasePointerCapture(id);
    stage.current?.removeAttribute('data-pan-drag');
  }
  const endPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return;
    pointers.current.delete(event.pointerId);
    if (!pointers.current.size) stage.current?.removeAttribute('data-pan-drag');
    if (event.type === 'pointercancel') temporaryPan.release();
  };
  const originalImage = <img src={original} alt={t('telegram-sticker-maker.original')} draggable={false} />;
  const resultImage = animated ? animated.result ?? animated.composition ?? originalImage
    : encoded ? <img src={encoded} alt={t('telegram-sticker-maker.result')} draggable={false} />
    : pixels && <CompositionPixels pixels={pixels} />;
  const icon = (label: string, action: () => void, Icon: typeof CropIcon, pressed?: boolean, disabled?: boolean,
    shortcut?: { label: string; aria: string }) =>
    <Tooltip key={label} content={shortcut ? <>{label} · <kbd>{shortcut.label}</kbd></> : label}>
      <IconButton label={label} size="compact" variant="ghost" onClick={action} aria-pressed={pressed} disabled={disabled} aria-keyshortcuts={shortcut?.aria}>
      <Icon size={18} aria-hidden />
    </IconButton></Tooltip>;
  const canCompare = !cropping && !sourceOnly && !!(rendered || animated?.available);
  const chooseTool = (next: 'pan' | 'crop' | MaskTool) => {
    if (!editing || maskPointer.current) return;
    if (next === 'pan' || next === 'crop') setMaskTool(undefined);
    else setMaskTool(next);
    if (next === 'crop' || cropping) editing.toggleCrop();
  };
  const choosePreview = (next: Preview) => {
    if (next === 'compare') {
      if (mode === 'compare') next = beforeCompare.current;
      else beforeCompare.current = mode;
    }
    setMaskTool(undefined);
    selectMode(next);
  };
  const previewControl = <SegmentedControl<Preview> label={t('telegram-sticker-maker.preview')} value={preview}
    items={[
      { value: 'original', label: t('telegram-sticker-maker.original') },
      { value: 'result', label: t('telegram-sticker-maker.result'), disabled: !(rendered || animated?.available) },
      { value: 'compare', label: t('telegram-sticker-maker.compare'), disabled: !canCompare, shortcut: editKeys.compare },
    ]} density="compact" onValueChange={choosePreview} />;
  const zoomItems = [
    { label: t('telegram-sticker-maker.zoomIn'), onSelect: () => transform(1.25), Icon: MagnifyingGlassPlusIcon, shortcut: viewKeys.zoomIn },
    { label: t('telegram-sticker-maker.zoomOut'), onSelect: () => transform(0.8), Icon: MagnifyingGlassMinusIcon, shortcut: viewKeys.zoomOut },
    { label: t('telegram-sticker-maker.actual'), onSelect: actual, Icon: NumberSquareOneIcon, shortcut: viewKeys.actual },
    { label: t('telegram-sticker-maker.fitCanvas'), onSelect: fitCanvas, Icon: FrameCornersIcon, shortcut: viewKeys.fit },
  ];

  return <div className={editing ? s.editorCanvas : s.quickCanvas} data-mask-editor={!!maskEditing || undefined}
    onKeyDown={event => {
      if (maskPointer.current) {
        if (historyShortcut(event)) event.stopPropagation();
        return;
      }
      const key = editShortcut(event);
      if (!key) return;
      const tool = maskEditing?.mask && maskTools.find(item => item.shortcut === key);
      if (key === editKeys.compare && canCompare) {
        if (!event.repeat) choosePreview('compare');
      } else if (editing && (key === editKeys.pan || key === editKeys.crop || tool)) {
        if (!event.repeat) chooseTool(tool ? tool.id : key === editKeys.pan ? 'pan' : 'crop');
      } else return;
      event.preventDefault();
    }}>
    <div ref={stage} role="region" aria-label={t('telegram-sticker-maker.preview')} tabIndex={0} data-sticker-stage
      aria-busy={colorEditing.pending || updating && !cropping && !maskFrame && mode !== 'original' ? true : undefined}
      aria-description={maskFrame ? t('telegram-sticker-maker.maskCanvasHint') : undefined}
      className={s.stage} data-backdrop={backdrop} data-preview={preview} data-cropping={cropping || undefined}
      onPointerDownCapture={event => {
        const active = maskPointer.current;
        if (event.pointerType !== 'touch' || active?.type !== 'touch' || active.id === event.pointerId) return;
        active.cancel();
        const element = event.currentTarget;
        pointers.current.set(active.id, previewPoint(element.getBoundingClientRect(), active.client.x, active.client.y));
        element.setPointerCapture(active.id);
      }}
      onPointerDown={event => {
        if (cropping || event.button !== 0 && event.button !== 1 || maskPointer.current || pointers.current.size >= 2) return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, pointer(event));
        event.currentTarget.setAttribute('data-pan-drag', '');
      }}
      onPointerMove={move}
      onPointerUp={endPointer} onLostPointerCapture={endPointer} onPointerCancel={endPointer}
      onBlur={() => { temporaryPan.release(); cancelGesture(); }}
      onKeyUp={temporaryPan.keyUp}
      onKeyDown={event => {
        if (cropping || maskPointer.current || pointers.current.size) return;
        if (editing && !animated && temporaryPan.keyDown(event)) return;
        if (maskFrame && event.target === event.currentTarget && editShortcut(event) === 'ESCAPE') chooseTool('pan');
        handleViewShortcut(event, { zoom: transform, fit: fitCanvas, actual,
          pan: step => transform(1, { x: 0, y: 0 }, step) });
      }}>
      <div className={s.frame} style={frame} data-output-boundary={editing && preview === 'result' ? true : undefined}>
        {editing?.cropping ? <div data-image-resize-crop className={s.cropPlane}>
          <ReactCrop crop={toPercent(editing.geometry.crop ?? fullCrop(sourceSize), sourceSize)} keepSelection ruleOfThirds
            onChange={(_, percent) => {
              if (percent.width > 0 && percent.height > 0) editing.crop(fromPercent(percent, sourceSize));
            }}
            onComplete={editing.endCrop}
            ariaLabels={{ cropArea: t('telegram-sticker-maker.crop'), nwDragHandle: t('telegram-sticker-maker.resizeNw'), nDragHandle: t('telegram-sticker-maker.resizeN'),
              neDragHandle: t('telegram-sticker-maker.resizeNe'), eDragHandle: t('telegram-sticker-maker.resizeE'), seDragHandle: t('telegram-sticker-maker.resizeSe'),
              sDragHandle: t('telegram-sticker-maker.resizeS'), swDragHandle: t('telegram-sticker-maker.resizeSw'), wDragHandle: t('telegram-sticker-maker.resizeW') }}>
            {originalImage}
          </ReactCrop>
        </div> : maskFrame && editable && maskTool && maskEditing ? <StickerMaskCanvas
          original={original} size={sourceSize} crop={crop} frame={maskFrame} scale={view.scale}
          mask={editable} commit={maskEditing.commit} tool={maskTool} brush={brush} color={color}
          colorEditing={colorEditing} maskPointer={maskPointer}
          allowPan={() => temporaryPan.active.current || !!pointers.current.size} error={setMaskError}
        /> : comparison ? <>
          <div className={s.comparePlane} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>{originalImage}</div>
          <div className={s.comparePlane} style={{ clipPath: `inset(0 0 0 ${split}%)` }}>{resultImage}</div>
        </> : showOriginal ? originalImage : resultImage}
      </div>
      {comparison && <ComparisonDivider frame={frame} viewport={viewport} value={split} onChange={setSplit}
        label={t('telegram-sticker-maker.compare')} beforeLabel={t('telegram-sticker-maker.before')} afterLabel={t('telegram-sticker-maker.after')} />}
    </div>
    {editing && <div ref={editToolbar} className={s.editTools} role="group" aria-label={t('telegram-sticker-maker.canvasTools')}>
      {icon(t('telegram-sticker-maker.pan'), () => chooseTool('pan'), HandPalmIcon, !cropping && !maskTool,
        undefined, { label: editKeys.pan, aria: editKeys.pan })}
      {maskEditing && <div className={s.maskTools}>
        {maskTools.map(({ id, label, icon: Icon, shortcut }) => icon(t(label), () => chooseTool(id), Icon, id === maskTool,
          !maskEditing.mask, { label: shortcut, aria: shortcut }))}
      </div>}
      {icon(t(cropping ? 'telegram-sticker-maker.exitCrop' : 'telegram-sticker-maker.crop'), () => chooseTool('crop'), CropIcon, cropping,
        undefined, { label: editKeys.crop, aria: editKeys.crop })}
      {!cropping && <>
        <DropdownMenu trigger={<IconButton size="compact" variant="ghost" label={t('telegram-sticker-maker.transform')}
          title={t('telegram-sticker-maker.transform')}><ArrowClockwiseIcon size={18} aria-hidden /></IconButton>}>
          <MenuItem label={t('telegram-sticker-maker.rotateLeft')} icon={<ArrowCounterClockwiseIcon size={16} />}
            onSelect={() => editing.changeGeometry(rotate(editing.geometry, -1))} />
          <MenuItem label={t('telegram-sticker-maker.rotateRight')} icon={<ArrowClockwiseIcon size={16} />}
            onSelect={() => editing.changeGeometry(rotate(editing.geometry, 1))} />
          <MenuItem label={t('telegram-sticker-maker.flipX')} icon={editing.geometry.flipX ? <CheckIcon size={16} /> : <FlipHorizontalIcon size={16} />}
            onSelect={() => editing.changeGeometry({ flipX: !editing.geometry.flipX })} />
          <MenuItem label={t('telegram-sticker-maker.flipY')} icon={editing.geometry.flipY ? <CheckIcon size={16} /> : <FlipVerticalIcon size={16} />}
            onSelect={() => editing.changeGeometry({ flipY: !editing.geometry.flipY })} />
        </DropdownMenu>
        {icon(t('telegram-sticker-maker.resetGeometry'),
          () => editing.changeGeometry({ ...initialGeometry, crop: undefined }), ArrowCounterClockwiseIcon, undefined, !canReset)}
      </>}
    </div>}
    {!sourceOnly && <div ref={modeToolbar} className={`${s.previewToolbar} ${s.previewModeToolbar}${maskFrame ? ' ' + s.maskToolbar : ''}`}>
      {editing?.cropping ? <>
        <span className={s.cropLabel}>{t('telegram-sticker-maker.croppingSource')}</span>
        {editing.geometry.crop && <Button size="compact" variant="ghost" onClick={() => editing.changeGeometry({ crop: undefined })}>
          {t('telegram-sticker-maker.fullCrop')}
        </Button>}
      </> : maskFrame && maskTool ? <MaskControls t={t} tool={maskTool} brush={brush} onBrush={setBrush}
        colorSettings={color} onColorSettings={setColor} pending={colorEditing.pending} disabled={colorEditing.pending}
        compact className={s.maskControls} /> : previewControl}
      {maskFrame && maskError && <span className={s.maskError} role="status">
        {t(maskError === 'transparent' ? 'image-mask.error.transparentSample' : 'image-mask.error.pixels')}
      </span>}
    </div>}
    <div ref={viewToolbar} className={`${s.previewToolbar} ${s.previewViewToolbar}`}>
      <PreviewBackdropControl value={backdrop} onChange={setBackdrop} t={t} />
      {!cropping && <div className={s.previewZoomControls} role="group" aria-label={t('telegram-sticker-maker.viewZoom')}>
        {zoomItems.map(({ label, onSelect, Icon, shortcut }) => icon(label, onSelect, Icon, undefined, undefined, shortcut))}
      </div>}
    </div>
  </div>;
}
