import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import ReactCrop from 'react-image-crop';
import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon, CheckIcon, CircleHalfIcon, CropIcon, FlipHorizontalIcon, FlipVerticalIcon,
  FrameCornersIcon, HandPalmIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, NumberSquareOneIcon } from '@phosphor-icons/react';
import { DropdownMenu, MenuItem } from '../../ui/ActionMenu';
import { Button, IconButton } from '../../ui/Button';
import { ComparisonDivider } from '../../ui/ComparisonDivider';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Tooltip } from '../../ui/Tooltip';
import { clamp, constrain, fitScale, zoomAt, zoomRange, type PreviewPoint } from '../image/preview-geometry';
import { fromPercent, fullCrop, toPercent, type CropRect } from '../image-resize-crop/geometry';
import '../image-resize-crop/crop.css';
import { rotate } from '../background-remover/composition';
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

export function PreviewBackdropMenu({ value, onChange, t }: PreviewBackdropProps) {
  const label = t('telegram-sticker-maker.background');
  return <DropdownMenu trigger={<IconButton size="compact" variant="ghost" label={label} title={label}
    aria-description={t(backdrops[value])}><CircleHalfIcon size={18} aria-hidden /></IconButton>}>
    {(Object.keys(backdrops) as PreviewBackground[]).map(option => <MenuItem key={option} label={t(backdrops[option])}
      icon={option === value ? <CheckIcon size={16} aria-hidden /> : undefined} onSelect={() => onChange(option)} />)}
  </DropdownMenu>;
}

function CompositionPixels({ pixels }: { pixels: ImageData }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    canvas.current?.getContext('2d')?.putImageData(pixels, 0, 0);
  }, [pixels]);
  return <canvas width={pixels.width} height={pixels.height} ref={canvas} aria-hidden />;
}

export function StickerCanvas({ source, original, encoded, pixels, animated, editing, updating, saved, selectedPreview,
  onSelectPreview, sourceOnly, staticQuick = false, onPreviewChange, t }: {
  source: StickerSourcePreview;
  original: string;
  encoded?: string;
  pixels?: ImageData;
  animated?: { result?: ReactNode; composition?: ReactNode; size?: { width: number; height: number }; available?: boolean };
  editing?: StickerCanvasEditing;
  updating?: boolean;
  saved?: StickerPreviewState;
  selectedPreview?: Preview;
  onSelectPreview?: (mode: Preview) => void;
  sourceOnly?: boolean;
  staticQuick?: boolean;
  onPreviewChange: (state: StickerPreviewState) => void;
  t: Translate;
}) {
  const cropping = editing?.cropping ?? false;
  const geometry = editing?.geometry;
  const canReset = geometry && (geometry.crop || geometry.turns || geometry.flipX || geometry.flipY ||
    geometry.position.x !== initialGeometry.position.x || geometry.position.y !== initialGeometry.position.y);
  const [localMode, setLocalMode] = useState<Preview>(saved?.mode ?? 'result');
  const mode = selectedPreview ?? localMode;
  const selectMode = onSelectPreview ?? setLocalMode;
  const [backdrop, setBackdrop] = useState<PreviewBackground>(saved?.backdrop ?? 'checker');
  const [split, setSplit] = useState(saved?.split ?? 50);
  const [automatic, setAutomatic] = useState(saved?.automatic ?? true);
  const [manual, setManual] = useState(saved?.manual ?? initialView);
  const [viewport, setViewport] = useState({ width: 1, height: 1, topInset: 0, bottomInset: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const modeToolbar = useRef<HTMLDivElement>(null);
  const viewToolbar = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, PreviewPoint>());
  const sourceSize = source;
  const rendered = animated ? (animated.result || animated.composition ? animated.size : undefined) : pixels;
  const preview = cropping || sourceOnly || !rendered ? 'original' : mode;
  const showOriginal = cropping || preview === 'original' || !rendered;
  const size = showOriginal ? sourceSize : rendered;
  const { topInset, bottomInset } = viewport;
  const reservedHeight = staticQuick ? topInset + bottomInset : editing ? 72 : 108;
  const fit = fitScale(size, { width: Math.max(1, viewport.width - 28), height: Math.max(1, viewport.height - reservedHeight) });
  const view = automatic ? { ...initialView, scale: fit, y: (topInset - bottomInset) / 2 } : constrain(manual, size, viewport);
  const frame = { width: size.width * view.scale, height: size.height * view.scale,
    left: (viewport.width - size.width * view.scale) / 2 + view.x,
    top: (viewport.height - size.height * view.scale) / 2 + view.y };
  const comparison = !cropping && preview === 'compare' && !!rendered;

  useLayoutEffect(() => {
    const element = stage.current!;
    const upper = modeToolbar.current;
    const lower = viewToolbar.current;
    const resize = () => setViewport({
      width: element.clientWidth,
      height: element.clientHeight,
      topInset: upper ? upper.offsetTop + upper.offsetHeight + 8 : 0,
      bottomInset: lower ? element.clientHeight - lower.offsetTop + 8 : 0,
    });
    const watcher = new ResizeObserver(resize);
    watcher.observe(element);
    if (upper) watcher.observe(upper);
    if (lower) watcher.observe(lower);
    resize();
    return () => watcher.disconnect();
  }, [staticQuick]);
  useEffect(() => {
    onPreviewChange({ mode, backdrop, split, automatic, manual });
  }, [mode, backdrop, split, automatic, manual, onPreviewChange]);
  useLayoutEffect(() => {
    if (cropping) setAutomatic(true);
  }, [cropping]);
  const update = (next: typeof initialView) => {
    setAutomatic(false);
    setManual(constrain(next, size, viewport));
  };
  const zoom = (next: number, at = { x: 0, y: 0 }) => {
    const range = zoomRange(fit);
    update(zoomAt(view, clamp(next, range.min, range.max), at));
  };
  const pointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const next = pointer(event);
    pointers.current.set(event.pointerId, next);
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const distance = (p: PreviewPoint) => Math.hypot(p.x - other.x, p.y - other.y);
      const center = { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 };
      const range = zoomRange(fit);
      const zoomed = zoomAt(view, clamp(view.scale * distance(next) / Math.max(1, distance(previous)), range.min, range.max), center);
      update({ ...zoomed, x: zoomed.x + (next.x - previous.x) / 2, y: zoomed.y + (next.y - previous.y) / 2 });
    } else {
      update({ ...view, x: view.x + next.x - previous.x, y: view.y + next.y - previous.y });
    }
  };
  const originalImage = <img src={original} alt={t('telegram-sticker-maker.original')} draggable={false} />;
  const resultImage = animated ? animated.result ?? animated.composition ?? originalImage
    : encoded ? <img src={encoded} alt={t('telegram-sticker-maker.result')} draggable={false} />
    : pixels && <CompositionPixels pixels={pixels} />;
  const icon = (label: string, action: () => void, Icon: typeof CropIcon, pressed?: boolean, disabled?: boolean) =>
    <Tooltip key={label} content={label}><IconButton label={label} size="compact" variant="ghost" onClick={action} aria-pressed={pressed} disabled={disabled}>
      <Icon size={18} aria-hidden />
    </IconButton></Tooltip>;
  const previewControl = <SegmentedControl<Preview> label={t('telegram-sticker-maker.preview')} value={preview}
    items={[
      { value: 'original', label: t('telegram-sticker-maker.original') },
      { value: 'result', label: t('telegram-sticker-maker.result'), disabled: !(rendered || animated?.available) },
      { value: 'compare', label: t('telegram-sticker-maker.compare'), disabled: !(rendered || animated?.available) },
    ]} density="compact" onValueChange={selectMode} />;
  const zoomItems = [
    { label: t('telegram-sticker-maker.zoomOut'), onSelect: () => zoom(view.scale / 1.25), Icon: MagnifyingGlassMinusIcon },
    { label: t('telegram-sticker-maker.zoomIn'), onSelect: () => zoom(view.scale * 1.25), Icon: MagnifyingGlassPlusIcon },
    { label: t('telegram-sticker-maker.actual'), onSelect: () => update(initialView), Icon: NumberSquareOneIcon },
    { label: t(staticQuick ? 'telegram-sticker-maker.fitCanvas' : 'telegram-sticker-maker.fit'),
      onSelect: () => setAutomatic(true), Icon: FrameCornersIcon },
  ];

  return <div className={editing ? s.editorCanvas : s.quickCanvas}>
    <div ref={stage} role="region" aria-label={t('telegram-sticker-maker.preview')} tabIndex={0} data-sticker-stage
      className={s.stage} data-backdrop={backdrop} data-preview={preview} data-cropping={cropping || undefined}
      onPointerDown={event => {
        if (cropping || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, pointer(event));
      }}
      onPointerMove={move}
      onPointerUp={event => pointers.current.delete(event.pointerId)}
      onLostPointerCapture={event => pointers.current.delete(event.pointerId)}
      onPointerCancel={event => pointers.current.delete(event.pointerId)}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || cropping) return;
        const shifts: Record<string, PreviewPoint> = {
          ArrowLeft: { x: -32, y: 0 }, ArrowRight: { x: 32, y: 0 },
          ArrowUp: { x: 0, y: -32 }, ArrowDown: { x: 0, y: 32 },
        };
        const shift = shifts[event.key];
        if (!shift) return;
        event.preventDefault();
        update({ ...view, x: view.x + shift.x, y: view.y + shift.y });
      }}>
      <div className={s.frame} style={frame}>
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
        </div> : comparison ? <>
          <div className={s.comparePlane} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>{originalImage}</div>
          <div className={s.comparePlane} style={{ clipPath: `inset(0 0 0 ${split}%)` }}>{resultImage}</div>
        </> : showOriginal ? originalImage : resultImage}
      </div>
      {comparison && <ComparisonDivider frame={frame} viewport={viewport} value={split} onChange={setSplit}
        label={t('telegram-sticker-maker.compare')} beforeLabel={t('telegram-sticker-maker.before')} afterLabel={t('telegram-sticker-maker.after')} />}
    </div>
    {editing && <div className={s.editTools} role="group" aria-label={t('telegram-sticker-maker.canvasTools')}>
      {icon(t('telegram-sticker-maker.pan'), () => { if (cropping) editing.toggleCrop(); }, HandPalmIcon, !cropping)}
      {icon(t(cropping ? 'telegram-sticker-maker.exitCrop' : 'telegram-sticker-maker.crop'), editing.toggleCrop, CropIcon, cropping)}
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
    {!staticQuick && updating && !cropping && mode !== 'original' &&
      <span className={s.previewStatus} role="status">{t('telegram-sticker-maker.updatingResult')}</span>}
    {staticQuick ? <>
      <div ref={modeToolbar} className={`${s.previewToolbar} ${s.previewModeToolbar}`}>{previewControl}</div>
      <div ref={viewToolbar} className={`${s.previewToolbar} ${s.quickViewToolbar}`}>
        <PreviewBackdropControl value={backdrop} onChange={setBackdrop} t={t} />
        <div className={s.previewZoomControls} role="group" aria-label={t('telegram-sticker-maker.viewZoom')}>
          {[zoomItems[1], zoomItems[0], zoomItems[2], zoomItems[3]].map(({ label, onSelect, Icon }) => icon(label, onSelect, Icon))}
        </div>
      </div>
    </> : <div className={s.previewToolbar}>
      {editing?.cropping ? <>
        <span className={s.cropLabel}>{t('telegram-sticker-maker.croppingSource')}</span>
        {editing.geometry.crop && <Button size="compact" variant="ghost" onClick={() => editing.changeGeometry({ crop: undefined })}>
          {t('telegram-sticker-maker.fullCrop')}
        </Button>}
      </> : !sourceOnly && previewControl}
      <PreviewBackdropMenu value={backdrop} onChange={setBackdrop} t={t} />
      {!cropping && <DropdownMenu trigger={editing
        ? <Button size="compact" variant="ghost" aria-label={t('telegram-sticker-maker.viewZoom')} title={t('telegram-sticker-maker.viewZoom')}>
          <span data-preview-scale>{Math.max(1, Math.round(view.scale * 100))}%</span>
        </Button>
        : <IconButton size="compact" variant="ghost" label={t('telegram-sticker-maker.viewZoom')}
          title={t('telegram-sticker-maker.viewZoom')}><MagnifyingGlassPlusIcon size={18} aria-hidden /></IconButton>}>
        {zoomItems.map(({ label, onSelect }) => <MenuItem key={label} label={label} onSelect={onSelect} />)}
      </DropdownMenu>}
    </div>}
  </div>;
}
