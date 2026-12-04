import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { CheckerboardIcon, CornersOutIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { clamp, constrain, fitScale, zoomAt, zoomRange, type PreviewPoint, type PreviewSize, type PreviewView } from '../image/preview-geometry';
import { fullCrop } from '../image-resize-crop/geometry';
import { ComparisonDivider } from './ComparisonDivider';
import { frameFor, type Composition } from './composition';
import { editingTools, magicDirection, type EditingTool } from './editing-tools';
import type { Brush, Mask } from './mask-edits';
import type { PreviewMode, RemovalImage } from './removal-image';
import s from './BackgroundRemover.module.scss';

type Backdrop = 'checker' | 'white' | 'black';
const backdrops = [
  ['checker', 'background-remover.checker'], ['white', 'background-remover.white'], ['black', 'background-remover.black'],
] as const;
const arrowOffsets: Record<string, PreviewPoint> = {
  ArrowLeft: { x: -32, y: 0 }, ArrowRight: { x: 32, y: 0 },
  ArrowUp: { x: 0, y: -32 }, ArrowDown: { x: 0, y: 32 },
};
const origin = { x: 0, y: 0 };

function pointInStage(element: HTMLDivElement, clientX: number, clientY: number) {
  const box = element.getBoundingClientRect();
  return { x: clientX - box.left - box.width / 2, y: clientY - box.top - box.height / 2 };
}

function gesture(points: ReadonlyMap<number, PreviewPoint>) {
  const [first, second] = points.values();
  if (!second) return { center: first, span: 0 };
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    span: Math.hypot(first.x - second.x, first.y - second.y),
  };
}

export function RemovalCanvas({ t, locale, image, composition, backgroundImage, previewMask, mode, tool, disabled, temporaryPan, brush,
  onTool, onEdit, onPick, previewControls, workspaceActions, intake, crop, overlay }: {
  t: Translate;
  locale: string;
  image?: RemovalImage;
  composition?: Composition;
  backgroundImage?: ImageBitmap;
  previewMask?: Mask;
  mode: PreviewMode;
  tool: EditingTool;
  disabled: boolean;
  temporaryPan: boolean;
  brush: Omit<Brush, 'restore'>;
  onTool: (tool: EditingTool) => void;
  onEdit: () => void;
  onPick: (point: PreviewPoint) => void;
  previewControls: ReactNode;
  workspaceActions: ReactNode;
  intake: ReactNode;
  crop?: (viewport: PreviewSize, view: PreviewView, panning: boolean) => ReactNode;
  overlay?: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const cursorPoint = useRef<{ point: PreviewPoint; type: string }>(undefined);
  const points = useRef(new Map<number, PreviewPoint>());
  const drawing = useRef<{ id: number; point: PreviewPoint; brush: Brush }>(undefined);
  const picking = useRef<PreviewPoint>(undefined);
  const panning = useRef(false);
  const pinch = useRef(false);
  const animation = useRef<number>(undefined);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [view, setView] = useState<PreviewView>();
  const [cropView, setCropView] = useState<PreviewView>();
  const [split, setSplit] = useState(50);
  const [backdrop, setBackdrop] = useState<Backdrop>('checker');
  const cropping = !!crop;
  const comparing = mode === 'compare';
  const camera = cropping ? cropView : view;
  const setCamera = cropping ? setCropView : setView;
  const frame = composition ? frameFor(cropping && image ? { ...composition, crop: fullCrop(image.size) } : composition) : undefined;
  const width = frame?.width ?? 1, height = frame?.height ?? 1;
  const media = { width, height };
  const inset = cropping ? 44 : 32;
  const fit = fitScale(media, { width: Math.max(1, size.width - inset), height: Math.max(1, size.height - inset) });
  const range = zoomRange(fit);
  const current = constrain(camera ?? { scale: fit, x: 0, y: 0 }, media, size);
  const left = size.width / 2 + current.x - width * current.scale / 2;
  const top = size.height / 2 + current.y - height * current.scale / 2;
  const magic = magicDirection(tool);
  const canSample = !disabled && !temporaryPan && !!magic && (mode === 'original' || mode === 'result');
  const activeTool = disabled || temporaryPan || comparing || mode === 'original' && !canSample || mode === 'mask' && magic
    ? 'view' : tool;
  const painting = activeTool === 'erase' || activeTool === 'restore';

  const repaint = () => {
    const target = canvas.current;
    if (!target || !image || !composition) return;
    const density = Math.min(2, window.devicePixelRatio);
    const w = Math.max(1, Math.round(size.width * density)), h = Math.max(1, Math.round(size.height * density));
    if (target.width !== w || target.height !== h) { target.width = w; target.height = h; }
    const ctx = target.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    const targetView = { x: left * density, y: top * density, scale: current.scale * density };
    const mask = previewMask ?? image.editor.mask;
    if (mode !== 'compare') {
      image.paint(ctx, mode, composition, backgroundImage, mask, targetView);
      return;
    }

    // Give each side its own disjoint clip in the same viewport canvas. Transparent
    // result pixels reveal the preview backdrop because Before never paints that side.
    const divider = clamp(Math.round((left + width * current.scale * split / 100) * density), 0, w);
    const paintSide = (side: 'original' | 'result', x: number, span: number) => {
      if (!span) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, span, h);
      ctx.clip();
      image.paint(ctx, side, composition, backgroundImage, mask, targetView);
      ctx.restore();
    };
    paintSide('original', 0, divider);
    paintSide('result', divider, w - divider);
  };
  const pendingPaint = useRef(repaint);
  useLayoutEffect(() => {
    pendingPaint.current = repaint;
    if (!crop) repaint();
  });
  const schedulePaint = () => {
    if (animation.current !== undefined) return;
    animation.current = requestAnimationFrame(() => {
      animation.current = undefined;
      pendingPaint.current();
    });
  };

  useEffect(() => {
    if (!cropping) setCropView(undefined);
  }, [cropping]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    if (stage.current) observer.observe(stage.current);
    return () => {
      observer.disconnect();
      if (animation.current !== undefined) cancelAnimationFrame(animation.current);
    };
  }, []);

  const transform = useCallback((factor: number, start: PreviewPoint, end = start) => {
    if (!image) return;
    const media = { width, height };
    setCamera(previous => {
      const before = constrain(previous ?? { scale: fit, x: 0, y: 0 }, media, size);
      const next = zoomAt(before, clamp(before.scale * factor, range.min, range.max), start);
      return constrain({ ...next, x: next.x + end.x - start.x, y: next.y + end.y - start.y }, media, size);
    });
  }, [fit, image, width, height, range.max, range.min, setCamera, size]);
  const zoom = (factor: number) => transform(factor, origin);
  const actualSize = () => zoom(1 / current.scale);

  useEffect(() => {
    const element = stage.current;
    if (!element || !image) return;
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      if (points.current.size) return;
      transform(Math.exp(-event.deltaY * 0.008), pointInStage(element, event.clientX, event.clientY));
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, [image, transform]);

  const pointerPoint = (event: PointerEvent<HTMLDivElement>) => pointInStage(event.currentTarget, event.clientX, event.clientY);
  const toOutput = (point: PreviewPoint) => ({
    x: (point.x + size.width / 2 - left) / current.scale,
    y: (point.y + size.height / 2 - top) / current.scale,
  });
  const inside = ({ x, y }: PreviewPoint) => x >= 0 && y >= 0 && x < width && y < height;
  const hideCursor = () => { if (cursor.current) cursor.current.hidden = true; };
  const showCursor = (point: PreviewPoint, pointerType: string) => {
    const ring = cursor.current;
    if (!ring) return;
    if (!painting || pinch.current || pointerType === 'touch' && !drawing.current || !inside(toOutput(point))) {
      ring.hidden = true;
      return;
    }
    const extent = Math.max(3, brush.size * current.scale);
    ring.style.width = ring.style.height = `${extent}px`;
    ring.style.translate = `${point.x + size.width / 2}px ${point.y + size.height / 2}px`;
    ring.hidden = false;
  };
  useLayoutEffect(() => {
    if (temporaryPan) {
      picking.current = undefined;
      if (points.current.size) panning.current = true;
      if (drawing.current) {
        drawing.current = undefined;
        if (image?.editor.endStroke(false)) schedulePaint();
      }
    }
    if (cursorPoint.current) showCursor(cursorPoint.current.point, cursorPoint.current.type);
  });
  const paintTo = (event: PointerEvent<HTMLDivElement>, point: PreviewPoint) => {
    const stroke = drawing.current;
    if (!stroke || event.pointerId !== stroke.id || !frame || !image) return;
    const next = frame.sourcePoint(toOutput(point));
    image.editor.paint(stroke.point, next, stroke.brush);
    stroke.point = next;
    schedulePaint();
  };
  const endPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!points.current.has(event.pointerId)) return;
    const point = pointerPoint(event);
    const commit = event.type === 'pointerup';
    if (drawing.current?.id === event.pointerId) {
      if (commit) paintTo(event, point);
      drawing.current = undefined;
      if (image?.editor.endStroke(commit)) { onEdit(); schedulePaint(); }
    }
    if (picking.current && commit && !pinch.current && canSample && frame) {
      const out = toOutput(point);
      if (inside(out) && Math.hypot(point.x - picking.current.x, point.y - picking.current.y) < 8)
        onPick(frame.sourcePoint(out));
    }
    picking.current = undefined;
    points.current.delete(event.pointerId);
    if (!points.current.size) {
      pinch.current = false;
      panning.current = false;
    }
    showCursor(point, event.pointerType);
  };

  return <div className={s.workspace}>
    <div className={s.toolbar}>
      <div className={s.tools} role="group" aria-label={t('background-remover.editTools')}>
        {editingTools.map(({ id, label, icon: Icon, shortcut }) => <Tooltip key={id}
          content={shortcut ? <>{t(label)} <kbd>{shortcut}</kbd></> : t(label)}>
          <IconButton label={t(label)} variant="ghost" aria-pressed={tool === id} aria-keyshortcuts={shortcut}
            disabled={!image || disabled && id !== 'view'}
            onClick={() => onTool(id)}><Icon size={21} aria-hidden /></IconButton>
        </Tooltip>)}
      </div>
      {previewControls}
    </div>
    {workspaceActions}
    <div className={s.stage} data-removal-stage>
      <div ref={stage} className={s.viewport} role={image ? 'region' : undefined} tabIndex={image ? 0 : undefined}
        aria-label={image ? t('background-remover.canvas') : undefined}
        aria-description={image && !crop ? t(painting ? 'background-remover.paintHint' : canSample
          ? 'background-remover.pickHint' : 'background-remover.panHint') : undefined}
        data-picture={image ? '' : undefined}
        data-tool={activeTool}
        onPointerDownCapture={event => {
          if (cropping && event.target instanceof HTMLCanvasElement) event.currentTarget.focus({ preventScroll: true });
        }}
        onPointerDown={event => {
          if (!image || !frame || cropping && !temporaryPan || event.button !== 0 || points.current.size >= 2) return;
          const point = pointerPoint(event);
          event.currentTarget.focus({ preventScroll: true });
          points.current.set(event.pointerId, point);
          event.currentTarget.setPointerCapture(event.pointerId);
          if (points.current.size === 2) {
            pinch.current = true;
            picking.current = undefined;
            if (drawing.current) {
              drawing.current = undefined;
              if (image.editor.endStroke(false)) schedulePaint();
            }
            hideCursor();
            return;
          }
          panning.current = activeTool === 'view' || activeTool === 'adjust';
          const out = toOutput(point);
          if (inside(out) && painting) {
            const start = frame.sourcePoint(out);
            drawing.current = { id: event.pointerId, point: start, brush: { ...brush, restore: activeTool === 'restore' } };
            image.editor.beginStroke();
            paintTo(event, point);
          } else if (inside(out) && canSample) picking.current = point;
          showCursor(point, event.pointerType);
        }}
        onPointerMove={event => {
          const point = pointerPoint(event);
          cursorPoint.current = { point, type: event.pointerType };
          showCursor(point, event.pointerType);
          const active = points.current;
          if (!active.has(event.pointerId)) return;
          const before = gesture(active);
          active.set(event.pointerId, point);
          if (drawing.current) {
            paintTo(event, point);
          } else if (pinch.current || panning.current) {
            const after = gesture(active);
            transform(before.span && after.span ? after.span / before.span : 1, before.center, after.center);
          }
        }}
        onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={endPointer}
        onPointerLeave={() => { cursorPoint.current = undefined; hideCursor(); }}
        onKeyDown={event => {
          if (!image || event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey ||
              event.nativeEvent.isComposing || drawing.current) return;
          if (event.key === '0') setCamera(undefined);
          else if (event.key === '1') actualSize();
          else if (event.key === '+' || event.key === '=') zoom(1.25);
          else if (event.key === '-') zoom(0.8);
          else if (Object.hasOwn(arrowOffsets, event.key)) transform(1, origin, arrowOffsets[event.key]);
          else return;
          event.preventDefault();
        }}>
        {image && !crop && <>
          <div className={s.picture} data-background={mode === 'mask' ? 'black' : backdrop}
            style={{ width: width * current.scale, height: height * current.scale, translate: `${current.x}px ${current.y}px` }} />
          <canvas ref={canvas} className={s.composite} data-preview-mode={mode} aria-hidden />
          {comparing && <ComparisonDivider t={t} viewport={size} value={split} onChange={setSplit}
            frame={{ left, top, width: width * current.scale, height: height * current.scale }} />}
          <div ref={cursor} hidden className={s.brushCursor} aria-hidden />
        </>}
        {crop?.(size, current, temporaryPan)}
        <div hidden={!!image} className={s.intake}>{intake}</div>
      </div>
      {overlay}
    </div>
    <div className={s.canvasFooter}>
      <div className={s.backdrops} role="group" aria-label={t('background-remover.background')}>
        {backdrops.map(([value, key]) => <Tooltip key={value} content={t(key)}>
          <IconButton label={t(key)} variant="ghost" aria-pressed={backdrop === value} disabled={!image || mode === 'mask'}
            onClick={() => setBackdrop(value)}>
            {value === 'checker' ? <CheckerboardIcon size={18} aria-hidden /> : <span className={s.swatch} data-swatch={value} aria-hidden />}
          </IconButton>
        </Tooltip>)}
      </div>
      <div className={s.zoomButtons} role="group" aria-label={t('background-remover.zoom')}>
        <Tooltip content={t('background-remover.zoomOut')}><IconButton label={t('background-remover.zoomOut')} variant="ghost" disabled={!image || current.scale <= range.min} onClick={() => zoom(0.8)}><MinusIcon size={18} aria-hidden /></IconButton></Tooltip>
        <Tooltip content={t('background-remover.actual')}><Button aria-label={t('background-remover.actual')} variant="ghost" className={s.zoomReadout} disabled={!image} onClick={actualSize}>{image ? new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(current.scale) : '—'}</Button></Tooltip>
        <Tooltip content={t('background-remover.zoomIn')}><IconButton label={t('background-remover.zoomIn')} variant="ghost" disabled={!image || current.scale >= range.max} onClick={() => zoom(1.25)}><PlusIcon size={18} aria-hidden /></IconButton></Tooltip>
        <Tooltip content={t('background-remover.fit')}><IconButton label={t('background-remover.fit')} variant="ghost"
          disabled={!image} onClick={() => setCamera(undefined)}><CornersOutIcon size={18} aria-hidden /></IconButton></Tooltip>
      </div>
    </div>
  </div>;
}
