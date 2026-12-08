import { magicDirection } from '../image/mask-tools';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { CornersOutIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { clamp, constrain, fitScale, previewPoint, zoomAndPan, zoomRange, type PreviewPoint, type PreviewSize, type PreviewView } from '../image/preview-geometry';
import { handleViewShortcut, viewKeys } from '../image/preview-shortcuts';
import { usePreviewWheel } from '../image/use-preview-wheel';
import { useTemporaryPan } from '../image/use-temporary-pan';
import { fullCrop } from '../image-resize-crop/geometry';
import { ComparisonDivider } from '../../ui/ComparisonDivider';
import { frameFor } from '../image/orientation';
import type { Composition } from './composition';
import type { PreviewBackdrop } from './BackgroundControls';
import { canvasTools, type EditingTool } from './editing-tools';
import type { Brush, Mask } from '../image/mask-edits';
import type { PreviewMode, RemovalImage } from './removal-image';
import s from './BackgroundRemover.module.scss';

const origin = { x: 0, y: 0 };

function gesture(points: ReadonlyMap<number, PreviewPoint>) {
  const [first, second] = points.values();
  if (!second) return { center: first, span: 0 };
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    span: Math.hypot(first.x - second.x, first.y - second.y),
  };
}

export function RemovalCanvas({ t, locale, image, composition, backgroundImage, previewMask, mode, tool, disabled, brush,
  onTool, onEdit, onPick, backdrop, adjustmentControls, historyControls, fileActions, previewControls, workspaceActions, intake, crop, overlay }: {
  t: Translate;
  locale: string;
  image?: RemovalImage;
  composition?: Composition;
  backgroundImage?: ImageBitmap;
  previewMask?: Mask;
  mode: PreviewMode;
  tool: EditingTool;
  disabled: boolean;
  brush: Omit<Brush, 'restore'>;
  onTool: (tool: EditingTool) => void;
  onEdit: () => void;
  onPick: (point: PreviewPoint) => void;
  backdrop: PreviewBackdrop;
  adjustmentControls: ReactNode;
  historyControls: ReactNode;
  fileActions: ReactNode;
  previewControls: ReactNode;
  workspaceActions: ReactNode;
  intake: ReactNode;
  crop?: (viewport: PreviewSize, view: PreviewView) => ReactNode;
  overlay?: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const temporaryPan = useTemporaryPan(stage, cancelGesture);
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
  const liveView = useRef(current);
  useLayoutEffect(() => { liveView.current = current; });
  const left = size.width / 2 + current.x - width * current.scale / 2;
  const top = size.height / 2 + current.y - height * current.scale / 2;
  const magic = magicDirection(tool);
  const canSample = !disabled && !!magic && (mode === 'original' || mode === 'result');
  const activeTool = disabled || comparing || tool === 'crop' || mode === 'original' && !canSample || mode === 'mask' && magic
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

  const fitCanvas = () => {
    liveView.current = { ...origin, scale: fit };
    setCamera(undefined);
  };
  const actualSize = () => {
    liveView.current = { ...origin, scale: 1 };
    setCamera(liveView.current);
  };
  const transform = (factor: number, start?: PreviewPoint, end = start) => {
    const before = liveView.current;
    const next = constrain(zoomAndPan(before, factor, range, start, end), media, size);
    if (next.scale === before.scale && next.x === before.x && next.y === before.y) return false;
    liveView.current = next;
    setCamera(next);
    return true;
  };
  usePreviewWheel(stage, (factor, point) => !!image && !points.current.size && transform(factor, point));

  const pointerPoint = (event: PointerEvent<HTMLDivElement>) =>
    previewPoint(event.currentTarget.getBoundingClientRect(), event.clientX, event.clientY);
  const toOutput = (point: PreviewPoint) => ({
    x: (point.x + size.width / 2 - left) / current.scale,
    y: (point.y + size.height / 2 - top) / current.scale,
  });
  const inside = ({ x, y }: PreviewPoint) => x >= 0 && y >= 0 && x < width && y < height;
  const hideCursor = () => { if (cursor.current) cursor.current.hidden = true; };
  const showCursor = (point: PreviewPoint, pointerType: string) => {
    const ring = cursor.current;
    if (!ring) return;
    if (!painting || temporaryPan.active.current || panning.current || pinch.current ||
      pointerType === 'touch' && !drawing.current || !inside(toOutput(point))) {
      ring.hidden = true;
      return;
    }
    const extent = Math.max(3, brush.size * current.scale);
    ring.style.width = ring.style.height = `${extent}px`;
    ring.style.translate = `${point.x + size.width / 2}px ${point.y + size.height / 2}px`;
    ring.hidden = false;
  };
  useLayoutEffect(() => {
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
  function cancelGesture() {
    const ids = [...points.current.keys()];
    points.current.clear();
    for (const id of ids) if (stage.current?.hasPointerCapture(id)) stage.current.releasePointerCapture(id);
    picking.current = undefined;
    panning.current = pinch.current = false;
    stage.current?.removeAttribute('data-pan-drag');
    if (drawing.current && image?.editor.endStroke(false)) schedulePaint();
    drawing.current = undefined;
    hideCursor();
  }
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
      stage.current?.removeAttribute('data-pan-drag');
    }
    if (!commit && event.type === 'pointercancel') temporaryPan.release();
    showCursor(point, event.pointerType);
  };

  return <div className={s.workspace}>
    <div className={s.toolbar}>
      <div className={s.toolbarStart}>
        <div className={s.tools} role="group" aria-label={t('background-remover.editTools')}>
          {canvasTools.map(({ id, label, icon: Icon, shortcut }) => <Tooltip key={id}
            content={shortcut ? <>{t(label)} · <kbd>{shortcut}</kbd></> : t(label)}>
            <IconButton size="compact" label={t(label)} variant="ghost" aria-pressed={tool === id} aria-keyshortcuts={shortcut}
              disabled={!image || disabled && id !== 'view'}
              onClick={() => onTool(id)}><Icon size={18} aria-hidden /></IconButton>
          </Tooltip>)}
        </div>
        {adjustmentControls}
      </div>
      {historyControls}
      {fileActions}
    </div>
    {workspaceActions}
    <div className={s.stage} data-removal-stage>
      <div ref={stage} className={s.viewport} role={image ? 'region' : undefined} tabIndex={image ? 0 : undefined}
        aria-label={image ? t('background-remover.canvas') : undefined}
        aria-description={image && !crop && !canSample ? t(painting ? 'background-remover.paintHint' : 'background-remover.panHint') : undefined}
        data-picture={image ? '' : undefined}
        data-tool={activeTool}
        onBlur={() => { temporaryPan.release(); cancelGesture(); }}
        onKeyUp={event => { temporaryPan.keyUp(event); if (!points.current.size && cursorPoint.current) showCursor(cursorPoint.current.point, cursorPoint.current.type); }}
        onKeyDown={event => {
          if (!image || points.current.size) return;
          if (!cropping && temporaryPan.keyDown(event)) { hideCursor(); return; }
          handleViewShortcut(event, { zoom: transform, fit: fitCanvas, actual: actualSize, pan: step => transform(1, origin, step) });
        }}
        onPointerDownCapture={event => {
          if (cropping && event.target instanceof HTMLCanvasElement) event.currentTarget.focus({ preventScroll: true });
        }}
        onPointerDown={event => {
          if (!image || !frame || cropping || event.button !== 0 && event.button !== 1 || points.current.size >= 2) return;
          event.preventDefault();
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
          panning.current = event.button === 1 || temporaryPan.active.current || activeTool === 'view' || activeTool === 'adjust';
          if (panning.current) stage.current?.setAttribute('data-pan-drag', '');
          const out = toOutput(point);
          if (!panning.current && inside(out) && painting) {
            const start = frame.sourcePoint(out);
            drawing.current = { id: event.pointerId, point: start, brush: { ...brush, restore: activeTool === 'restore' } };
            image.editor.beginStroke();
            paintTo(event, point);
          } else if (!panning.current && inside(out) && canSample) picking.current = point;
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
        onPointerLeave={() => { cursorPoint.current = undefined; hideCursor(); }}>
        {image && !crop && <>
          <div className={s.picture} data-background={mode === 'mask' ? 'mask' : backdrop}
            style={{ width: width * current.scale, height: height * current.scale, translate: `${current.x}px ${current.y}px` }} />
          <canvas ref={canvas} className={s.composite} data-preview-mode={mode} aria-hidden />
          {comparing && <ComparisonDivider label={t('background-remover.compareDivider')} beforeLabel={t('background-remover.before')}
            afterLabel={t('background-remover.after')} viewport={size} value={split} onChange={setSplit}
            frame={{ left, top, width: width * current.scale, height: height * current.scale }} />}
          <div ref={cursor} hidden className={s.brushCursor} aria-hidden />
        </>}
        {crop?.(size, current)}
        <div hidden={!!image} className={s.intake}>{intake}</div>
      </div>
      {overlay}
    </div>
    {previewControls}
    <div className={s.canvasFooter}>
      <div className={s.zoomButtons} role="group" aria-label={t('background-remover.zoom')}>
        <Tooltip content={<>{t('background-remover.zoomOut')} · <kbd>{viewKeys.zoomOut.label}</kbd></>}><IconButton size="compact" label={t('background-remover.zoomOut')} variant="ghost" aria-keyshortcuts={viewKeys.zoomOut.aria} disabled={!image || current.scale <= range.min} onClick={() => transform(0.8)}><MinusIcon size={18} aria-hidden /></IconButton></Tooltip>
        <Tooltip content={<>{t('background-remover.actual')} · <kbd>{viewKeys.actual.label}</kbd></>}><Button size="compact" aria-label={t('background-remover.actual')} variant="ghost" aria-keyshortcuts={viewKeys.actual.aria} className={s.zoomReadout} disabled={!image} onClick={actualSize}>{image ? new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(current.scale) : '—'}</Button></Tooltip>
        <Tooltip content={<>{t('background-remover.zoomIn')} · <kbd>{viewKeys.zoomIn.label}</kbd></>}><IconButton size="compact" label={t('background-remover.zoomIn')} variant="ghost" aria-keyshortcuts={viewKeys.zoomIn.aria} disabled={!image || current.scale >= range.max} onClick={() => transform(1.25)}><PlusIcon size={18} aria-hidden /></IconButton></Tooltip>
        <Tooltip content={<>{t('background-remover.fit')} · <kbd>{viewKeys.fit.label}</kbd></>}><IconButton size="compact" label={t('background-remover.fit')} variant="ghost" aria-keyshortcuts={viewKeys.fit.aria}
          disabled={!image} onClick={fitCanvas}><CornersOutIcon size={18} aria-hidden /></IconButton></Tooltip>
      </div>
    </div>
  </div>;
}
