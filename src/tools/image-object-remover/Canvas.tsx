import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { CornersOutIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { ComparisonDivider } from '../../ui/ComparisonDivider';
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
  const data = new ImageData(editor.rgba, editor.width, editor.height);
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

export function Canvas({ editor, t, tool, brush, compare, disabled, changed }: {
  editor: Editor; t: Translate; tool: Tool; brush: number; compare: boolean; disabled: boolean; changed: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const original = useRef<HTMLCanvasElement>(null), cursor = useRef<HTMLDivElement>(null);
  const points = useRef(new Map<number, Point>());
  const drawing = useRef<{ id: number; point: Point; tool: Tool; size: number }>(undefined);
  const [box, setBox] = useState<CropRect>();
  const [split, setSplit] = useState(50);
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
    original.current?.getContext('2d')?.putImageData(new ImageData(editor.original, width, height), 0, 0);
  }, [editor, revision, width, height, compare]);
  useEffect(() => {
    if (cursor.current) cursor.current.hidden = true;
  }, [activeTool]);

  function zoom(factor: number, start?: Point, end = start) {
    const next = constrain(zoomAndPan(current, factor, range, start, end), editor, size);
    if (next.x === current.x && next.y === current.y && next.scale === scale) return false;
    setView(next);
    return true;
  }
  usePreviewWheel(stage, (factor, point) => !points.current.size && zoom(factor, point));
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
    points.current.clear();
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
  function down(e: PointerEvent<HTMLDivElement>) {
    const active = points.current;
    if (active.size >= 2 || e.button !== 0 && e.button !== 1) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pointer(e);
    active.set(e.pointerId, p);
    if (active.size === 2) cancelStroke();
    if (active.size > 1 || activeTool === 'pan' || pan.active.current || e.button === 1) {
      e.currentTarget.toggleAttribute('data-moving', true);
      cursor.current!.hidden = true;
    } else if (inside(source(p))) {
      drawing.current = { point: source(p), id: e.pointerId, tool: activeTool, size: brush };
      paint(p);
    }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const p = pointer(e), active = points.current, ring = cursor.current!;
    ring.hidden = activeTool === 'pan' || activeTool === 'rectangle' || pan.active.current ||
      e.currentTarget.hasAttribute('data-moving') || !inside(source(p)) || e.pointerType === 'touch' && !drawing.current;
    ring.style.translate = `${p.x + size.width / 2}px ${p.y + size.height / 2}px`;
    if (!active.has(e.pointerId)) return;
    const before = gesture(active);
    active.set(e.pointerId, p);
    if (drawing.current) paint(p);
    else {
      const after = gesture(active);
      zoom(before.distance && after.distance ? after.distance / before.distance : 1, before.center, after.center);
    }
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    if (!points.current.delete(e.pointerId)) return;
    if (drawing.current?.id === e.pointerId) {
      if (e.type === 'pointerup') {
        paint(pointer(e), true);
        drawing.current = undefined;
        changed();
      } else cancelStroke();
    }
    if (e.pointerType === 'touch') cursor.current!.hidden = true;
    if (!points.current.size) e.currentTarget.removeAttribute('data-moving');
  }

  return <>
    <div ref={stage} className={s.stage} role="region" tabIndex={0} aria-label={t('image.viewer.viewport')}
      aria-description={t('image-object-remover.hint')} data-tool={activeTool}
      onPointerDown={down} onPointerMove={move} onPointerCancel={up} onPointerUp={up} onLostPointerCapture={up}
      onPointerLeave={() => { cursor.current!.hidden = true; }}
      onBlur={() => { cancel(); pan.release(); }}
      onKeyDown={e => {
        if (points.current.size) { e.stopPropagation(); return; }
        if (pan.keyDown(e)) { cursor.current!.hidden = true; return; }
        handleViewShortcut(e, { zoom, fit: reset, actual, pan: step => zoom(1, origin, step) });
      }} onKeyUp={pan.keyUp}>
      <div className={s.frame} style={frame}>
        <canvas ref={canvas} width={width} height={height} />
        {compare && <canvas ref={original} width={width} height={height} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />}
        {box && <div className={s.rectangle} style={{ left: box.x * scale, top: box.y * scale,
          width: box.width * scale, height: box.height * scale }} />}
      </div>
      {compare && <ComparisonDivider label={t('image.compare')} beforeLabel={t('image.original')} afterLabel={t('image.output')}
        viewport={size} frame={frame} value={split} onChange={setSplit} />}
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
