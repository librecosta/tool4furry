import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { ArrowArcLeftIcon, ArrowArcRightIcon, ArrowsOutLineHorizontalIcon, ArrowsOutLineVerticalIcon,
  CornersOutIcon, MinusIcon, PlusIcon, ScissorsIcon } from '@phosphor-icons/react';
import { Button } from '../../ui/Button';
import type { GalleryDrop } from '../comic-page-organizer/use-gallery-drag';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { clamp, constrain, fitScale, previewPoint, zoomAndPan, zoomRange,
  type PreviewPoint as Point, type PreviewView } from '../image/preview-geometry';
import { handleViewShortcut, historyKeys, viewKeys } from '../image/preview-shortcuts';
import { usePreviewWheel } from '../image/use-preview-wheel';
import { useTemporaryPan } from '../image/use-temporary-pan';
import { decodeChecked } from '../image/browser-codec';
import { ImageResources } from '../image/resources';
import { fullCrop, type CropRect } from '../image-resize-crop/geometry';
import { cellAt, coverFrame, fitFor, place, reframe, rotatedSize, type Plan, type Settings } from './layout';
import type { History, Material } from './materials';
import type { Labels } from './messages';
import type { Edit, EditChange } from './PhotoEditor';
import { background, intersects, paint } from './render';
import { Thumbnail } from './Track';
import { usePhotoDrag } from './use-photo-drag';
import s from './ImageStitcher.module.scss';

const origin = { x: 0, y: 0 };
const middle = (rect: CropRect) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
function gesture(points: Map<number, Point>) {
  const [a, b] = points.values();
  return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x - b.x, a.y - b.y) }
    : { ...a, span: 0 };
}

export function Preview({ t, plan, photos, index, settings, select, reveal, edit, begin, update, history, step, busy, dropRef, reorder }: {
  dropRef: RefObject<GalleryDrop | null>; reorder: (id: string, to: number, swap: boolean) => void;
  t: Labels; plan: Plan; photos: Material[]; index: number; settings: Settings;
  select: (index: number) => void; reveal?: { id: string }; edit?: Edit;
  begin: (type: Edit['type'], index: number) => void; update: (changes: EditChange) => void;
  busy: boolean; history: History; step: (direction: 'undo' | 'redo') => void;
}) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [view, setView] = useState<PreviewView>();
  const points = useRef(new Map<number, Point>());
  const action = useRef<'move' | 'photo' | 'frame' | 'crop' | null>(null);
  const start = useRef(origin);
  const [box, setBox] = useState<CropRect>();
  const active = plan.items[index];
  const current = photos[index], cropping = edit?.type === 'crop', framing = edit?.type === 'frame';
  const frame = framing && coverFrame(current, active.cell);
  const movable = frame && (frame.x > 0 || frame.y > 0);
  const initialPhoto = useRef(current.id);
  const strip = settings.layout === 'vertical' || settings.layout === 'horizontal';
  const vertical = settings.layout === 'vertical';
  const canFrame = (settings.layout === 'grid' || settings.layout === 'layouts') && fitFor(settings) === 'cover';
  const art = cropping ? rotatedSize(current) : plan;
  const { width, height } = art;
  const center = { x: size.width / 2, y: size.height / 2 };
  const available = { width: Math.max(1, size.width - 32), height: Math.max(1, size.height - 32) };
  const fit = fitScale(art, available), range = zoomRange(fit);
  const fitWidth = available.width / width, fitHeight = available.height / height;
  const tall = fitWidth > fitHeight * 2, wide = fitHeight > fitWidth * 2;
  // Allow edge cells to sit in the middle of the viewport while framing.
  const panViewport = framing ? { width: 0, height: 0 } : size;
  const at = (scale: number, point: Point) => constrain({ scale,
    x: (width / 2 - point.x) * scale, y: (height / 2 - point.y) * scale }, art, panViewport);
  function seamAt(i: number) {
    const a = plan.items[i].cell, b = plan.items[i + 1].cell;
    return vertical ? (a.y + a.height + b.y) / 2 : (a.x + a.width + b.x) / 2;
  }
  function initial() {
    if (framing && active.cell.width && active.cell.height) return at(Math.min(4, fitScale(active.cell, available) * .76), middle(active.cell));
    if (edit?.type === 'seam') {
      const seam = seamAt(edit.index);
      return at(vertical ? fitWidth : fitHeight, vertical ? { x: width / 2, y: seam } : { x: seam, y: height / 2 });
    }
    if (!cropping && (tall || wide)) {
      const startCell = plan.items.find(item => item.id === initialPhoto.current)?.cell;
      return at(Math.min(2, tall ? fitWidth : fitHeight), startCell ?? origin);
    }
    return { ...origin, scale: fit };
  }
  const shown = view ? constrain(view, art, panViewport) : initial();
  const { scale } = shown;
  const left = center.x + shown.x - width * scale / 2, top = center.y + shown.y - height * scale / 2;
  const sourceAt = (p: Point) => ({ x: (p.x + center.x - left) / scale, y: (p.y + center.y - top) / scale });
  const visible = { x: -left / scale, y: -top / scale, width: size.width / scale, height: size.height / scale };
  const [detail, setDetail] = useState<{ photo: Material['source']; image: ImageBitmap }>();
  const sort = usePhotoDrag({
    host, dropRef, plan, kind: settings.layout, disabled: busy || !!edit, sourceAt, scale, left, top,
    scroll: delta => move(1, origin, delta),
    commit(id, to, swap) {
      setView(shown);
      reorder(id, to, swap);
    },
  });
  const visibleIndex = cropping || intersects(active.draw, visible)
    ? index : plan.items.findIndex(item => intersects(item.draw, visible));
  const visiblePhoto = photos[visibleIndex], placement = plan.items[visibleIndex];
  // Pin the current detail bitmap while edge scrolling across other sources.
  const detailSource = sort.source ? detail?.photo : !busy && visiblePhoto && visiblePhoto.preview.width < visiblePhoto.width &&
    scale * (cropping ? 1 : placement.draw.width / (placement.turns % 2 ? placement.sample.height : placement.sample.width))
      > visiblePhoto.preview.width / visiblePhoto.width ? visiblePhoto.source : undefined;

  useLayoutEffect(() => {
    const node = host.current!;
    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (edit) node.focus({ preventScroll: true });
    measure();
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (!reveal || edit || size.width <= 1) return;
    const cell = plan.items.find(item => item.id === reveal.id)?.cell;
    if (cell && !intersects(cell, visible)) setView(at(scale, middle(cell)));
  }, [reveal]);

  // Keep one detailed image, prioritizing the selection while it's in view.
  // Scrolling long screenshots falls back to thumbnails until movement settles.
  useEffect(() => {
    if (!detailSource) return;
    const resources = new ImageResources(), photo = detailSource;
    let stale = false, image: ImageBitmap | undefined;
    const timer = setTimeout(async () => {
      try {
        image = await decodeChecked(photo.blob, photo.info, resources, history.limits);
        if (stale) resources.close(image);
        else setDetail({ photo, image });
      } catch { /* Keep the import preview when the larger decode cannot fit. */ }
    }, 120);
    return () => {
      clearTimeout(timer);
      stale = true;
      if (image) {
        resources.close(image);
        setDetail(undefined);
      }
    };
  }, [detailSource, history]);

  useLayoutEffect(() => {
    const el = canvas.current!, dpr = Math.min(devicePixelRatio, 2);
    const w = Math.round(size.width * dpr), h = Math.round(size.height * dpr);
    if (!w || !h) return;
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    const ctx = el.getContext('2d')!;
    ctx.resetTransform();
    ctx.clearRect(0, 0, w, h);
    ctx.scale(dpr, dpr);
    ctx.translate(left, top);
    ctx.scale(scale, scale);
    ctx.fillStyle = background(settings);
    ctx.fillRect(0, 0, width, height);
    const bitmap = (p: Material) => detail?.photo === p.source && detail.image.width ? detail.image : p.preview;
    const items = cropping ? [place({ ...current, crop: fullCrop(art) }, fullCrop(art), 'natural', 0)] : plan.items;
    items.forEach((item, i) => {
      if (!intersects(item.draw, visible)) return;
      const p = cropping ? current : photos[i];
      ctx.globalAlpha = sort.source?.from === i ? .36 : 1;
      paint(ctx, item, bitmap(p), p);
      ctx.globalAlpha = 1;
    });
    if (frame) {
      const c = active.cell;
      // Only the viewport gets the dimmed continuation of the current crop.
      ctx.save();
      ctx.beginPath();
      ctx.rect(visible.x, visible.y, visible.width, visible.height);
      ctx.roundRect(c.x, c.y, c.width, c.height, active.radius);
      ctx.clip('evenodd');
      ctx.fillStyle = 'rgba(12, 14, 28, .58)';
      ctx.fillRect(visible.x, visible.y, visible.width, visible.height);
      const { bounds } = frame;
      ctx.fillStyle = '#151724';
      ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
      ctx.globalAlpha = .52;
      paint(ctx, place(current, bounds, 'natural', 0), bitmap(current), current);
      ctx.restore();
    }
  }, [current, plan, detail, left, top, scale, size, cropping, framing, settings, sort.source]);

  function move(factor: number, from = origin, to = from) {
    const next = constrain(zoomAndPan(shown, factor, range, from, to), art, panViewport);
    if (next.x === shown.x && next.y === shown.y && next.scale === scale) return false;
    setView(next);
    return true;
  }
  const cancelGesture = () => {
    sort.cancel();
    points.current.clear();
    action.current = null;
    setBox(undefined);
    host.current?.removeAttribute('data-moving');
  };
  const pan = useTemporaryPan(host, cancelGesture);
  // Space over the canvas also works after using a framing button.
  useEffect(() => {
    const node = host.current!;
    function space(e: KeyboardEvent) {
      if (e.key !== ' ' || e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const shell = node.closest('section');
      const frameControl = framing && e.target instanceof HTMLButtonElement && shell?.contains(e.target);
      if (e.target !== document.body && e.target !== shell && !frameControl) return;
      if (!node.matches(':hover') || node.closest('[inert]') || node.querySelector('button:hover')) return;
      e.preventDefault();
      node.focus({ preventScroll: true });
      pan.hold();
    }
    document.addEventListener('keydown', space);
    return () => document.removeEventListener('keydown', space);
  }, [pan.hold, framing]);
  usePreviewWheel(host, (factor, point, event) => {
    if (framing) {
      host.current?.focus({ preventScroll: true });
      const anchor = sourceAt(point);
      update(p => reframe(p, active.cell, p.focus.zoom * factor, anchor));
      return true;
    }
    if (!event.ctrlKey && !event.metaKey && !edit && (tall || wide)) {
      const delta = Math.log(factor) * 500;
      return move(1, origin, tall ? { x: 0, y: delta } : { x: delta, y: 0 });
    }
    return move(factor, point);
  }, framing);
  function position(e: PointerEvent<HTMLDivElement>) {
    return previewPoint(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button > 1 || points.current.size >= 2 || (e.target as Element).closest('button')) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = position(e);
    points.current.set(e.pointerId, p);
    const moving = pan.active.current || e.button === 1 || (points.current.size > 1 && !framing);
    if (moving) { setBox(undefined); sort.cancel(); sort.suppress.current = true; }
    start.current = sourceAt(p);
    const hit = moving || edit ? -1 : cellAt(plan, start.current);
    if (hit >= 0) {
      action.current = 'photo';
      sort.arm(hit, e.clientX, e.clientY, e.pointerType === 'touch');
      return;
    }
    action.current = moving ? 'move' : cropping ? 'crop' : framing ? 'frame' : 'move';
    if (action.current === 'move' || movable) e.currentTarget.setAttribute('data-moving', '');
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!points.current.has(e.pointerId)) {
      if (!e.buttons && !points.current.size && e.pointerType !== 'touch') sort.hover(position(e));
      return;
    }
    const from = gesture(points.current);
    points.current.set(e.pointerId, position(e));
    const to = gesture(points.current);
    if (action.current === 'photo') {
      if (sort.move(e.clientX, e.clientY)) return;
      action.current = 'move';
      sort.suppress.current = true;
      e.currentTarget.setAttribute('data-moving', '');
    }
    const factor = from.span && to.span ? to.span / from.span : 1;
    if (action.current === 'move') move(factor, from, to);
    if (action.current === 'crop') {
      const a = start.current, b = sourceAt(to);
      const x = clamp(Math.round(Math.min(a.x, b.x)), 0, width - 1), y = clamp(Math.round(Math.min(a.y, b.y)), 0, height - 1);
      setBox({ x, y, width: clamp(Math.round(Math.max(a.x, b.x)) - x, 1, width - x),
        height: clamp(Math.round(Math.max(a.y, b.y)) - y, 1, height - y) });
    }
    if (action.current === 'frame') {
      const a = sourceAt(from), b = sourceAt(to);
      update(p => reframe(p, active.cell, p.focus.zoom * factor, a, b));
    }
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    if (action.current === 'frame' && points.current.has(e.pointerId)) drag(e);
    if (!points.current.delete(e.pointerId) || points.current.size) return;
    if (action.current === 'photo') {
      const clicked = sort.release(e.clientX, e.clientY);
      if (clicked !== undefined) {
        sort.suppress.current = false;
        select(clicked);
      }
    }
    if (action.current === 'crop' && box) update([{ ...current, crop: box }]);
    cancelGesture();
  }
  const selection = cropping ? box ?? current.crop : active.cell;
  let previousSeam = -Infinity;
  const seamButtons = !edit && strip && plan.items.slice(0, -1).map((_, i) => {
    const pos = seamAt(i) * scale + (vertical ? top : left);
    if (pos < 16 || pos > (vertical ? size.height : size.width) - 16 || pos - previousSeam < 36) return null;
    previousSeam = pos;
    return <button type="button" className={s.seam} data-vertical={vertical} key={i} title={t.seam}
      style={vertical ? { top: pos, right: 10 } : { left: pos, bottom: 10 }}
      aria-label={`${t.seam} ${i + 1} / ${i + 2}`} onClick={() => begin('seam', i)}>
      <ScissorsIcon size={16} aria-hidden />
    </button>;
  });

  return <>
    <div ref={host} role="region" aria-label={t.viewport} tabIndex={0} className={s.stage}
      aria-description={cropping ? t.cropHint : framing ? t.frameHint : t.panHint} data-edit={edit?.type}
      data-fixed={framing && !movable ? true : undefined} data-sorting={!!sort.source || undefined}
      onPointerLeave={() => sort.hover()} onContextMenu={e => { if (action.current === 'photo') e.preventDefault(); }}
      onPointerDown={down} onPointerMove={drag} onPointerUp={up}
      onPointerCancel={cancelGesture} onLostPointerCapture={e => { if (points.current.has(e.pointerId)) cancelGesture(); }}
      onClickCapture={e => {
        if (sort.suppress.current && !(e.target as Element).closest('button')) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onDoubleClick={e => {
        if (!canFrame || edit || sort.suppress.current || (e.target as Element).closest('button')) return;
        const i = cellAt(plan, sourceAt(previewPoint(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY)));
        if (i >= 0) begin('frame', i);
      }}
      onBlur={() => { pan.release(); cancelGesture(); }}
      onKeyDown={e => {
        if (!framing && points.current.size && e.key === 'Escape') {
          e.preventDefault();
          cancelGesture();
          return;
        }
        if (pan.keyDown(e)) return;
        if (points.current.size) return;
        handleViewShortcut(e, { zoom: factor => move(factor), fit: () => setView({ ...origin, scale: fit }),
          actual: () => setView(at(1, middle(active.cell))), pan: delta => move(1, origin, delta) });
      }} onKeyUp={pan.keyUp}>
      <div className={s.paper} style={{ left, top, width: width * scale, height: height * scale }} />
      <canvas ref={canvas} />
      <div className={s.selection} style={{ left: left + selection.x * scale, top: top + selection.y * scale,
        width: selection.width * scale, height: selection.height * scale, borderRadius: framing ? active.radius * scale : undefined }} />
      <div className={s.marker} hidden ref={sort.marker} aria-hidden />
      {sort.source && !sort.source.track && photos[sort.source.from] && createPortal(
        <div className={s.ghost} ref={sort.ghost} aria-hidden><Thumbnail photo={photos[sort.source.from]} /></div>,
        document.body)}
      {seamButtons}
    </div>
    <div className={s.bar}>
      <output>{plan.width} × {plan.height} px</output>
      <div className={s.actions}>
        <CanvasToolButton label={t.undo} icon={ArrowArcLeftIcon} shortcut={historyKeys.undo} disabled={!!edit || !history.canUndo} onClick={() => step('undo')} />
        <CanvasToolButton label={t.redo} icon={ArrowArcRightIcon} shortcut={historyKeys.redo} disabled={!!edit || !history.canRedo} onClick={() => step('redo')} />
      </div>
      <div className={s.actions}>
        <CanvasToolButton label={t.zoomOut} icon={MinusIcon} shortcut={viewKeys.zoomOut} onClick={() => move(.8)} />
        <Button variant="ghost" size="compact" title={t.actual} aria-label={t.actual} onClick={() => setView(at(1, middle(selection)))}>{Math.round(scale * 100)}%</Button>
        <CanvasToolButton label={t.zoomIn} icon={PlusIcon} shortcut={viewKeys.zoomIn} onClick={() => move(1.25)} />
        <CanvasToolButton label={t.fitWidth} icon={ArrowsOutLineHorizontalIcon} onClick={() => setView(at(fitWidth, origin))} />
        <CanvasToolButton label={t.fitHeight} icon={ArrowsOutLineVerticalIcon} onClick={() => setView(at(fitHeight, origin))} />
        <CanvasToolButton label={t.fitView} icon={CornersOutIcon} shortcut={viewKeys.fit} onClick={() => setView({ ...origin, scale: fit })} />
      </div>
    </div>
  </>;
}
