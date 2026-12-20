import { useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { CornersOutIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { constrain, fitScale, previewPoint, zoomAndPan, zoomRange, type PreviewPoint as Point, type PreviewView } from '../image/preview-geometry';
import { handleViewShortcut, viewKeys } from '../image/preview-shortcuts';
import { usePreviewWheel } from '../image/use-preview-wheel';
import { useTemporaryPan } from '../image/use-temporary-pan';
import { fullCrop, type CropRect } from '../image-resize-crop/geometry';
import type { Editor } from './editor';
import s from './ImageObjectRemover.module.scss';

export type Tool = 'brush' | 'erase' | 'rectangle' | 'pan';
const origin = { x: 0, y: 0 };

function gesture(points: Map<number, Point>) {
  const [a, b] = points.values();
  return b ? {
    center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    distance: Math.hypot(a.x - b.x, a.y - b.y),
  } : { center: a, distance: 0 };
}

// Only the display surface gets the selection tint. Refresh a dirty region
// from straight RGBA instead of reading back composited pixels.
function draw(canvas: HTMLCanvasElement, editor: Editor, compare: boolean, rect = fullCrop(editor)) {
  const { x, y, width, height } = rect;
  if (!width || !height) return;
  const ctx = canvas.getContext('2d')!;
  const data = new ImageData(compare ? editor.original : editor.rgba, editor.width, editor.height);
  ctx.putImageData(data, 0, 0, x, y, width, height);
  if (compare || !editor.selected) return;
  ctx.fillStyle = 'rgba(255, 48, 103, 0.53)';
  for (let row = y; row < y + height; row++) {
    const start = row * editor.width;
    for (let i = x; i < x + width;) {
      if (!editor.mask[start + i]) { i++; continue; }
      const left = i++;
      while (i < x + width && editor.mask[start + i]) i++;
      ctx.fillRect(left, row, i - left, 1);
    }
  }
}

export function Canvas({ stage, editor, t, tool, brush, compare, disabled, changed }: {
  stage: RefObject<HTMLDivElement | null>;
  editor: Editor; t: Translate; tool: Tool; brush: number; compare: boolean; disabled: boolean; changed: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null), cursor = useRef<HTMLDivElement>(null);
  const points = useRef(new Map<number, Point>());
  const drawing = useRef<{ id: number; point: Point; tool: Tool; size: number }>(undefined);
  const [box, setBox] = useState<CropRect>();
  const mouseButton = useRef(0);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [view, setView] = useState<PreviewView>();
  const { width, height, revision } = editor;
  const fit = fitScale(editor, { width: Math.max(1, size.width - 32), height: Math.max(1, size.height - 32) });
  const range = zoomRange(fit);
  const current = constrain(view ?? { ...origin, scale: fit }, editor, size);
  const { scale } = current;
  const frame = {
    left: (size.width - width * scale) / 2 + current.x, top: (size.height - height * scale) / 2 + current.y,
    width: width * scale, height: height * scale,
  };
  const pan = useTemporaryPan(stage, cancel);
  const activeTool = compare || disabled ? 'pan' : tool;

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    draw(canvas.current!, editor, compare);
  }, [editor, revision, width, height, compare]);

  function zoom(factor: number, start?: Point, end = start) {
    const next = constrain(zoomAndPan(current, factor, range, start, end), editor, size);
    if (next.x === current.x && next.y === current.y && next.scale === scale) return false;
    setView(next);
    return true;
  }
  usePreviewWheel(stage, (factor, point) => !compare && !points.current.size && zoom(factor, point));
  const actual = () => setView({ ...origin, scale: 1 });
  const reset = () => setView(undefined);
  const pointer = (e: PointerEvent<HTMLDivElement>) =>
    previewPoint(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
  const source = (p: Point) => ({
    x: (p.x - current.x) / scale + width / 2, y: (p.y - current.y) / scale + height / 2,
  });
  const inside = (p: Point) => p.x >= 0 && p.x < width && p.y >= 0 && p.y < height;

  function cancelStroke() {
    if (!drawing.current) return;
    // Discard the provisional stroke when switching to a pinch gesture.
    drawing.current = undefined;
    editor.finish(false);
    setBox(undefined);
    if (canvas.current) draw(canvas.current, editor, compare);
  }
  function cancel() {
    cancelStroke();
    for (const id of points.current.keys()) {
      if (stage.current?.hasPointerCapture(id)) stage.current.releasePointerCapture(id);
    }
    points.current.clear();
    stage.current?.removeAttribute('data-secondary');
    if (cursor.current) cursor.current.hidden = true;
    stage.current?.removeAttribute('data-moving');
  }
  function paint(p: Point, commit = false) {
    const stroke = drawing.current!;
    const a = stroke.point, b = source(p);
    if (stroke.tool === 'rectangle') {
      const x = Math.max(0, Math.floor(Math.min(a.x, b.x))), y = Math.max(0, Math.floor(Math.min(a.y, b.y)));
      const rect = { x, y,
        width: Math.max(1, Math.min(width, Math.ceil(Math.max(a.x, b.x))) - x),
        height: Math.max(1, Math.min(height, Math.ceil(Math.max(a.y, b.y))) - y) };
      if (commit) editor.rectangle(rect);
      setBox(commit ? undefined : rect);
    } else {
      const dirty = editor.paint(a, b, stroke.size, stroke.tool === 'erase');
      stroke.point = b;
      draw(canvas.current!, editor, false, dirty);
      if (commit) editor.finish(true);
    }
  }
  function positionCursor(p: Point, touch: boolean) {
    const ring = cursor.current!;
    ring.hidden = !inside(source(p)) || touch && !drawing.current;
    ring.style.translate = `${p.x + size.width / 2}px ${p.y + size.height / 2}px`;
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    const active = points.current;
    if (compare || active.size >= 2 || e.button < 0 || e.button > 2) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pointer(e);
    active.set(e.pointerId, p);
    mouseButton.current = e.button;
    const action = e.button === 1 || pan.active.current ? 'pan'
      : e.button === 2 && !disabled ? 'erase' : activeTool;
    if (active.size === 2) cancelStroke();
    if (active.size > 1 || action === 'pan' || !inside(source(p))) {
      e.currentTarget.toggleAttribute('data-moving', true);
      cursor.current!.hidden = true;
    } else {
      e.currentTarget.toggleAttribute('data-secondary', e.button === 2);
      drawing.current = { point: source(p), id: e.pointerId, tool: action, size: brush };
      paint(p);
      positionCursor(p, e.pointerType === 'touch');
    }
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const p = pointer(e), active = points.current;
    positionCursor(p, e.pointerType === 'touch');
    if (!active.has(e.pointerId)) return;
    // Chorded mouse buttons report changes through pointermove. Finish the
    // original gesture when its button lifts, without changing tools mid-stroke.
    if (e.pointerType === 'mouse' && !(e.buttons & [1, 4, 2][mouseButton.current])) {
      finish(e, e.button === mouseButton.current);
      return;
    }
    const before = gesture(active);
    active.set(e.pointerId, p);
    if (drawing.current) paint(p);
    else {
      const after = gesture(active);
      zoom(before.distance && after.distance ? after.distance / before.distance : 1, before.center, after.center);
    }
  }

  function finish(e: PointerEvent<HTMLDivElement>, commit: boolean) {
    if (!points.current.delete(e.pointerId)) return;
    if (drawing.current?.id === e.pointerId) {
      if (commit) {
        paint(pointer(e), true);
        drawing.current = undefined;
        changed();
      } else cancelStroke();
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!points.current.size) {
      e.currentTarget.removeAttribute('data-secondary');
      e.currentTarget.removeAttribute('data-moving');
    }
    if (commit) positionCursor(pointer(e), e.pointerType === 'touch');
    else cursor.current!.hidden = true;
  }

  return <>
    <div ref={stage} className={s.stage} role="region" tabIndex={0} aria-label={t('image.viewer.viewport')}
      aria-description={t('image-object-remover.hint')} data-tool={activeTool}
      onContextMenu={e => e.preventDefault()}
      onPointerDown={down} onPointerMove={move} onPointerUp={e => finish(e, true)}
      onPointerCancel={e => finish(e, false)} onLostPointerCapture={e => finish(e, false)}
      onPointerLeave={() => { cursor.current!.hidden = true; }}
      onBlur={() => { cancel(); pan.release(); }}
      onKeyDown={e => {
        if (e.key === 'Escape' && (points.current.size || pan.active.current)) {
          e.preventDefault();
          cancel();
          pan.release();
          return;
        }
        if (points.current.size) { e.stopPropagation(); return; }
        if (compare || pan.keyDown(e)) return;
        handleViewShortcut(e, { zoom, fit: reset, actual, pan: step => zoom(1, origin, step) });
      }} onKeyUp={pan.keyUp}>
      <div className={s.frame} style={frame}>
        <canvas ref={canvas} width={width} height={height} />
        {box && <div className={s.rectangle} style={{ left: box.x * scale, top: box.y * scale,
          width: box.width * scale, height: box.height * scale }} />}
      </div>
      <div hidden ref={cursor} className={s.cursor} style={{ width: Math.max(3, brush * scale) }} />
    </div>
    <div className={s.footer}>
      <span>{width} × {height}</span>
      <div className={s.buttons}>
        <CanvasToolButton icon={MinusIcon} label={t('image.viewer.zoomOut')} shortcut={viewKeys.zoomOut}
          disabled={scale <= range.min} onClick={() => zoom(0.8)} />
        <Tooltip content={t('image.viewer.actual')}><Button size="compact" variant="ghost" aria-label={t('image.viewer.actual')}
          aria-keyshortcuts={viewKeys.actual.aria} onClick={actual}>{Math.round(scale * 100)}%</Button></Tooltip>
        <CanvasToolButton icon={PlusIcon} label={t('image.viewer.zoomIn')} shortcut={viewKeys.zoomIn}
          disabled={scale >= range.max} onClick={() => zoom(1.25)} />
        <CanvasToolButton icon={CornersOutIcon} label={t('image.viewer.fit')} shortcut={viewKeys.fit} onClick={reset} />
      </div>
    </div>
  </>;
}
