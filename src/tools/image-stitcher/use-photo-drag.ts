import { useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { galleryScroll } from '../comic-page-organizer/gallery-layout';
import type { GalleryDrop } from '../comic-page-organizer/use-gallery-drag';
import { previewPoint, type PreviewPoint as Point } from '../image/preview-geometry';
import type { CropRect } from '../image-resize-crop/geometry';
import { cellAt, dropTarget, type Layout, type Plan } from './layout';

type Drag = { from: number; track: boolean; x: number; y: number };
type Candidate = { from: number; x: number; y: number; touch: boolean };

// Track and canvas share a drop surface. Moving the marker or the ghost
// doesn't redraw the bitmap. Only changes to the source or viewport need it.
export function usePhotoDrag({ host, dropRef, plan, kind, disabled, sourceAt, scale, left, top, scroll, commit }: {
  host: RefObject<HTMLDivElement | null>; dropRef: RefObject<GalleryDrop | null>;
  plan: Plan; kind: Layout; disabled: boolean;
  sourceAt: (point: Point) => Point; scale: number; left: number; top: number;
  scroll: (delta: Point) => void; commit: (id: string, to: number, swap: boolean) => void;
}) {
  const marker = useRef<HTMLDivElement>(null), ghost = useRef<HTMLDivElement>(null);
  const pending = useRef<Candidate>(undefined), active = useRef<Drag>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [source, setSource] = useState<Pick<Drag, 'from' | 'track'>>();
  const suppress = useRef(false);

  function mark(rect?: CropRect, mode?: 'hover' | 'swap' | 'insert') {
    const node = marker.current;
    if (!node) return;
    node.hidden = !rect;
    if (!rect) return;
    if (node.dataset.mode !== mode) node.dataset.mode = mode;
    const x = left + rect.x * scale, y = top + rect.y * scale;
    Object.assign(node.style, {
      left: (rect.width ? x : x - 2) + 'px', top: (rect.height ? y : y - 2) + 'px',
      width: (rect.width ? rect.width * scale : 4) + 'px', height: (rect.height ? rect.height * scale : 4) + 'px',
    });
  }
  function hover(p?: Point) {
    if (active.current || pending.current) return;
    const tiled = kind === 'grid' || kind === 'layouts';
    mark(!disabled && tiled && p ? plan.items[cellAt(plan, sourceAt(p))]?.cell : undefined, 'hover');
  }
  useLayoutEffect(() => {
    if (!active.current) mark();
  }, [scale, left, top]);

  function cancel() {
    clearTimeout(timer.current);
    pending.current = undefined;
    active.current = undefined;
    setSource(undefined);
    mark();
  }
  useLayoutEffect(() => {
    cancel();
    return () => { clearTimeout(timer.current); };
  }, [plan, disabled]);

  function inside(r: DOMRect, x: number, y: number) {
    return x >= Math.max(0, r.left) && x < Math.min(innerWidth, r.right) &&
      y >= Math.max(0, r.top) && y < Math.min(innerHeight, r.bottom);
  }
  function target(from: number, x: number, y: number, rect = host.current?.getBoundingClientRect()) {
    if (!rect || disabled || !inside(rect, x, y)) return;
    return dropTarget(plan, kind, from, sourceAt(previewPoint(rect, x, y)));
  }
  function activate(from: number, track: boolean, x: number, y: number) {
    pending.current = undefined;
    active.current = { from, track, x, y };
    setSource({ from, track });
    if (!track) suppress.current = true;
  }
  function arm(from: number, x: number, y: number, touch: boolean) {
    mark();
    pending.current = { from, x, y, touch };
    if (touch) timer.current = setTimeout(() => activate(from, false, x, y), 220);
  }
  function move(x: number, y: number) {
    const start = pending.current;
    if (start) {
      if (Math.hypot(x - start.x, y - start.y) < (start.touch ? 8 : 5)) return true;
      if (start.touch) { cancel(); return false; }
      activate(start.from, false, x, y);
    }
    if (!active.current) return false;
    active.current.x = x;
    active.current.y = y;
    return true;
  }
  function drop(from: number, x: number, y: number) {
    const result = target(from, x, y);
    cancel();
    if (result) commit(plan.items[from].id, result.to, result.swap);
  }
  function release(x: number, y: number) {
    if (pending.current) move(x, y);
    const clicked = pending.current?.from;
    if (active.current) drop(active.current.from, x, y);
    else cancel();
    return clicked;
  }

  useImperativeHandle(dropRef, () => ({
    over(id, x, y) {
      const rect = host.current?.getBoundingClientRect();
      if (!rect || disabled || !inside(rect, x, y)) {
        if (active.current?.track) cancel();
        return;
      }
      const from = plan.items.findIndex(item => item.id === id);
      if (from < 0) return;
      if (active.current?.track) move(x, y);
      else activate(from, true, x, y);
    },
    drop(id, x, y) { drop(plan.items.findIndex(item => item.id === id), x, y); },
    leave() { if (active.current?.track) cancel(); },
  }));

  // Keep hit testing even when the pointer is stationary as the viewport pans.
  const frame = useEffectEvent((elapsed: number) => {
    if (!active.current || !host.current) return;
    const { from, x, y } = active.current;
    const r = host.current.getBoundingClientRect();
    if (ghost.current) ghost.current.style.transform = `translate3d(${x + 12}px, ${y + 12}px, 0)`;
    const result = target(from, x, y, r);
    mark(result?.marker, result?.swap ? 'swap' : 'insert');
    if (!inside(r, x, y)) return;
    const dx = galleryScroll(x, Math.max(0, r.left), Math.min(innerWidth, r.right));
    const dy = galleryScroll(y, Math.max(0, r.top), Math.min(innerHeight, r.bottom));
    if (dx || dy) scroll({ x: -dx * elapsed * .06, y: -dy * elapsed * .06 });
  });
  useLayoutEffect(() => {
    if (!source) return;
    let ticket = 0, last = performance.now();
    function tick(now: number) {
      if (!active.current) return;
      frame(Math.min(32, now - last));
      last = now;
      ticket = requestAnimationFrame(tick);
    }
    tick(last);
    return () => cancelAnimationFrame(ticket);
  }, [source]);
  return { marker, ghost, source, arm, move, release, cancel, hover, suppress };
}
