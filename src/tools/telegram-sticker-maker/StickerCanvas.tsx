import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import ReactCrop from 'react-image-crop';
import { CheckIcon, CircleHalfIcon, CropIcon, FrameCornersIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon } from '@phosphor-icons/react';
import { DropdownMenu, MenuItem } from '../../ui/ActionMenu';
import { Button, IconButton } from '../../ui/Button';
import { ComparisonDivider } from '../../ui/ComparisonDivider';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { Tooltip } from '../../ui/Tooltip';
import { clamp, constrain, fitScale, zoomAt, zoomRange, type PreviewPoint } from '../image/preview-geometry';
import { fromPercent, fullCrop, toPercent, type CropRect } from '../image-resize-crop/geometry';
import '../image-resize-crop/crop.css';
import type { StickerSourcePreview } from './session';
import type { Translate } from '../../i18n/runtime';
import { backdrops, type PreviewBackground } from './preview';
import s from './TelegramStickerMaker.module.scss';

type Preview = 'original' | 'result' | 'compositionPreview' | 'compare';
const initialView = { scale: 1, x: 0, y: 0 };

export type StickerPreviewState = {
  mode: Preview; backdrop: PreviewBackground; split: number; automatic: boolean; manual: typeof initialView;
};

export function PreviewBackdropMenu({ value, onChange, t }: {
  value: PreviewBackground; onChange: (value: PreviewBackground) => void; t: Translate;
}) {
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

export function StickerCanvas({ source, original, encoded, pixels, animated, crop, cropping, onCrop, onEndCrop, onToggleCrop, advanced, saved, onPreviewChange, t }: {
  source: StickerSourcePreview;
  original: string;
  encoded?: string;
  pixels?: ImageData;
  animated?: { result?: ReactNode; composition?: ReactNode; size?: { width: number; height: number } };
  crop?: CropRect;
  cropping: boolean;
  onCrop: (crop: CropRect) => void;
  onEndCrop: () => void;
  onToggleCrop: () => void;
  advanced: boolean;
  saved?: StickerPreviewState;
  onPreviewChange: (state: StickerPreviewState) => void;
  t: Translate;
}) {
  const [mode, selectMode] = useState<Preview>(saved?.mode ?? 'result');
  const [backdrop, setBackdrop] = useState<PreviewBackground>(saved?.backdrop ?? 'checker');
  const [split, setSplit] = useState(saved?.split ?? 50);
  const [automatic, setAutomatic] = useState(saved?.automatic ?? true);
  const [manual, setManual] = useState(saved?.manual ?? initialView);
  const [viewport, setViewport] = useState({ width: 1, height: 1 });
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, PreviewPoint>());
  const sourceSize = source;
  const rendered = animated?.size ?? pixels;
  const preview = advanced ? mode : !rendered ? 'original' : mode === 'compositionPreview' ? 'result' : mode;
  const showOriginal = cropping || preview === 'original' || !rendered;
  const size = showOriginal ? sourceSize : rendered;
  const fit = fitScale(size, { width: Math.max(1, viewport.width - 28), height: Math.max(1, viewport.height - (advanced ? 28 : 108)) });
  const view = automatic ? { ...initialView, scale: fit } : constrain(manual, size, viewport);
  const frame = { width: size.width * view.scale, height: size.height * view.scale,
    left: (viewport.width - size.width * view.scale) / 2 + view.x,
    top: (viewport.height - size.height * view.scale) / 2 + view.y };
  const comparison = !cropping && preview === 'compare' && !!rendered;

  useLayoutEffect(() => {
    const element = stage.current!;
    const resize = () => setViewport({ width: element.clientWidth, height: element.clientHeight });
    const watcher = new ResizeObserver(resize);
    watcher.observe(element);
    resize();
    return () => watcher.disconnect();
  }, []);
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
  const resultImage = animated ? (preview === 'compositionPreview' ? animated.composition : animated.result ?? animated.composition) ?? originalImage
    : encoded && preview !== 'compositionPreview'
    ? <img src={encoded} alt={t('telegram-sticker-maker.result')} draggable={false} />
    : pixels && <CompositionPixels pixels={pixels} />;
  const icon = (label: string, action: () => void, Icon: typeof FrameCornersIcon) =>
    <Tooltip content={label}><IconButton label={label} size="compact" variant="ghost" onClick={action}><Icon size={18} aria-hidden /></IconButton></Tooltip>;

  const previewControl = <SegmentedControl<Preview> label={t('telegram-sticker-maker.preview')} value={preview}
        items={[
          { value: 'original', label: t('telegram-sticker-maker.original') },
          { value: 'result', label: t('telegram-sticker-maker.result'), disabled: !rendered },
          ...(advanced ? [{ value: 'compositionPreview' as const, label: t('telegram-sticker-maker.compositionPreview'), disabled: !animated && !pixels }] : []),
          { value: 'compare', label: t('telegram-sticker-maker.compare'), disabled: !rendered },
        ]} density="compact" disabled={cropping} onValueChange={selectMode} />;
  const zoomItems = [
    { label: t('telegram-sticker-maker.zoomOut'), onSelect: () => zoom(view.scale / 1.25) },
    { label: t('telegram-sticker-maker.zoomIn'), onSelect: () => zoom(view.scale * 1.25) },
    { label: t('telegram-sticker-maker.actual'), onSelect: () => update(initialView) },
    { label: t('telegram-sticker-maker.fit'), onSelect: () => setAutomatic(true) },
  ];

  return <div className={advanced ? s.canvas : s.quickCanvas}>
    {advanced && <div className={s.canvasTools}>
      {previewControl}
      <Button size="compact" aria-pressed={cropping} onClick={onToggleCrop}><CropIcon size={17} aria-hidden />{t(cropping ? 'telegram-sticker-maker.finishCrop' : 'telegram-sticker-maker.crop')}</Button>
    </div>}
    <div ref={stage} role="region" aria-label={t('telegram-sticker-maker.preview')} tabIndex={0} data-sticker-stage
      className={s.stage} data-backdrop={advanced ? undefined : backdrop} data-cropping={cropping || undefined}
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
      <div className={s.frame} style={frame} data-backdrop={advanced ? backdrop : undefined}>
        {cropping ? <div data-image-resize-crop className={s.cropPlane}>
          <ReactCrop crop={toPercent(crop ?? fullCrop(sourceSize), sourceSize)} keepSelection ruleOfThirds
            onChange={(_, percent) => {
              if (percent.width > 0 && percent.height > 0) onCrop(fromPercent(percent, sourceSize));
            }}
            onComplete={onEndCrop}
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
    {!advanced && <div className={s.previewToolbar}>
      {previewControl}
      <PreviewBackdropMenu value={backdrop} onChange={setBackdrop} t={t} />
      <DropdownMenu trigger={<IconButton size="compact" variant="ghost" label={t('telegram-sticker-maker.viewZoom')}
        title={t('telegram-sticker-maker.viewZoom')}><MagnifyingGlassPlusIcon size={18} aria-hidden /></IconButton>}>
        {zoomItems.map(item => <MenuItem key={item.label} {...item} />)}
      </DropdownMenu>
    </div>}
    {advanced && <div className={s.canvasFooter}>
      <SelectField label={t('telegram-sticker-maker.background')} value={backdrop}
        options={Object.entries(backdrops).map(([value, key]) => ({ value, label: t(key) }))}
        onValueChange={value => setBackdrop(value as PreviewBackground)} />
      {!cropping && !showOriginal && !encoded && !animated?.result && preview !== 'compositionPreview' &&
        <span className={s.hint}>{t('telegram-sticker-maker.compositionPreview')}</span>}
      <div className={s.zoom}>
        {icon(t('telegram-sticker-maker.zoomOut'), () => zoom(view.scale / 1.25), MagnifyingGlassMinusIcon)}
        <Tooltip content={t('telegram-sticker-maker.actual')}><Button size="compact" aria-label={t('telegram-sticker-maker.actual')} variant="ghost"
          onClick={() => update(initialView)}>{Math.round(view.scale * 100)}%</Button></Tooltip>
        {icon(t('telegram-sticker-maker.zoomIn'), () => zoom(view.scale * 1.25), MagnifyingGlassPlusIcon)}
        {icon(t('telegram-sticker-maker.fit'), () => setAutomatic(true), FrameCornersIcon)}
      </div>
    </div>}
  </div>;
}
