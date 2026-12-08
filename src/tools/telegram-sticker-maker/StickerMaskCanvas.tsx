import { useLayoutEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { MaskStroke, readMaskTile, unionRect, writeMaskTile, type Brush, type Mask, type MaskTile } from '../image/mask-edits';
import { magicDirection, type MaskTool } from '../image/mask-tools';
import type { ColorSettings } from '../image/MaskControls';
import { paintMaskedForeground } from '../image/masked-foreground';
import type { frameFor } from '../image/orientation';
import type { PreviewPoint } from '../image/preview-geometry';
import type { useColorEditing } from '../image/use-color-editing';
import type { CropRect, Size } from '../image-resize-crop/geometry';
import { stickerMaskPixels } from './sticker-mask';
import type { StickerEditMask } from './session';
import s from './TelegramStickerMaker.module.scss';

export type StickerMaskEditing = {
  mask?: StickerEditMask;
  commit: (expected: StickerEditMask, tiles: readonly MaskTile[]) => StickerEditMask | undefined;
};

type Gesture = {
  id: number;
  start: PreviewPoint;
  point: PreviewPoint;
  box: DOMRect;
  frame: ReturnType<typeof frameFor>;
  brush: Brush;
  stroke?: MaskStroke;
};
type CursorPoint = Pick<PointerEvent<HTMLDivElement>, 'clientX' | 'clientY' | 'pointerType'>;

export type MaskPointer = { id: number; type: string; client: PreviewPoint; cancel: () => void };

export function StickerMaskCanvas({ original, size, crop, frame, scale, mask, commit, tool, brush, color,
  colorEditing, maskPointer, allowPan, error }: {
  original: string;
  size: Size;
  crop: CropRect;
  frame: ReturnType<typeof frameFor>;
  scale: number;
  mask: StickerEditMask;
  commit: StickerMaskEditing['commit'];
  tool: MaskTool;
  brush: Omit<Brush, 'restore'>;
  color: ColorSettings;
  colorEditing: ReturnType<typeof useColorEditing>;
  maskPointer: RefObject<MaskPointer | undefined>;
  allowPan: () => boolean;
  error: (error?: 'transparent' | 'pixels') => void;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const originalImage = useRef<HTMLImageElement>(null);
  const foreground = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const cursorPoint = useRef<CursorPoint>(undefined);
  const editable = useRef<{ state: StickerEditMask; pixels: Mask }>(undefined);
  const gesture = useRef<Gesture>(undefined);
  const damage = useRef<CropRect>(undefined);
  const raf = useRef<number>(undefined);
  const direction = magicDirection(tool);
  const restore = tool === 'restore' || tool === 'magic-restore';

  function paint() {
    const image = originalImage.current;
    const ctx = foreground.current?.getContext('2d');
    const pixels = editable.current?.pixels;
    const rect = damage.current;
    if (!image?.naturalWidth || !ctx || !pixels || !rect) return;
    damage.current = undefined;
    paintMaskedForeground(ctx, image, pixels, size.width, rect);
  }

  function schedule(rect?: CropRect) {
    if (!rect) return;
    damage.current = unionRect(damage.current, rect);
    if (raf.current !== undefined) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = undefined;
      paint();
    });
  }

  useLayoutEffect(() => {
    if (editable.current?.state !== mask) {
      gesture.current?.stroke?.finish(false);
      gesture.current = undefined;
      maskPointer.current = undefined;
      editable.current = {
        state: mask,
        pixels: stickerMaskPixels(size, { initial: mask.segmentation.result?.mask, tiles: mask.tiles }),
      };
    }
    schedule(crop);
    return () => {
      if (raf.current !== undefined) cancelAnimationFrame(raf.current);
      raf.current = undefined;
    };
  }, [mask, size.width, size.height, crop.x, crop.y, crop.width, crop.height]);
  useLayoutEffect(() => () => { maskPointer.current = undefined; }, [maskPointer]);

  function findPoint(point: PreviewPoint, box: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>, orientation: Gesture['frame']) {
    return orientation.sourcePoint({
      x: (point.x - box.left) / box.width * orientation.width,
      y: (point.y - box.top) / box.height * orientation.height,
    });
  }

  function showCursor(event: CursorPoint, box: DOMRect) {
    const ring = cursor.current;
    if (!ring) return;
    const x = event.clientX - box.left, y = event.clientY - box.top;
    ring.hidden = !!direction || allowPan() || event.pointerType === 'touch' && !gesture.current ||
      x < 0 || y < 0 || x > box.width || y > box.height;
    if (ring.hidden) return;
    ring.style.width = ring.style.height = Math.max(3, brush.size * scale) + 'px';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
  }
  function updateCursor(event: CursorPoint) {
    cursorPoint.current = { clientX: event.clientX, clientY: event.clientY, pointerType: event.pointerType };
    if (surface.current) showCursor(cursorPoint.current, surface.current.getBoundingClientRect());
  }
  useLayoutEffect(() => {
    if (cursorPoint.current && surface.current) showCursor(cursorPoint.current, surface.current.getBoundingClientRect());
  });

  function sourcePoint(active: Gesture, point: PreviewPoint, element: HTMLDivElement) {
    // The document can scroll during a stroke while the source scale stays fixed.
    const { left, top } = element.getBoundingClientRect();
    return findPoint(point, { left, top, width: active.box.width, height: active.box.height }, active.frame);
  }

  function paintTo(active: Gesture, point: PreviewPoint, element: HTMLDivElement) {
    const next = sourcePoint(active, point, element);
    schedule(active.stroke?.paint(active.point, next, active.brush, crop));
    active.point = next;
  }

  function cancelGesture() {
    const tiles = gesture.current?.stroke?.finish(false);
    if (tiles) for (const tile of tiles) schedule(tile.rect);
    gesture.current = undefined;
    maskPointer.current = undefined;
    cursorPoint.current = undefined;
    if (cursor.current) cursor.current.hidden = true;
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    const draft = editable.current;
    if (!active || active.id !== event.pointerId || !draft) return;
    event.stopPropagation();
    const point = { x: event.clientX, y: event.clientY };
    const finished = event.type === 'pointerup';
    if (active.stroke) {
      if (finished) paintTo(active, point, event.currentTarget);
      const tiles = active.stroke.finish(finished);
      if (!finished) {
        for (const tile of tiles) schedule(tile.rect);
      } else if (tiles.length) {
        const next = commit(draft.state, tiles.map(tile => readMaskTile(draft.pixels, size.width, tile)));
        if (next) draft.state = next;
        else {
          for (const tile of tiles) {
            writeMaskTile(draft.pixels, size.width, tile);
            schedule(tile.rect);
          }
        }
      }
    } else if (direction && finished && originalImage.current && Math.hypot(point.x - active.start.x, point.y - active.start.y) < 8) {
      const source = sourcePoint(active, point, event.currentTarget);
      const x = Math.floor(source.x), y = Math.floor(source.y);
      if (x >= crop.x && y >= crop.y && x < crop.x + crop.width && y < crop.y + crop.height) {
        void colorEditing.run(originalImage.current, draft.pixels, {
          seed: y * size.width + x, crop, direction, tolerance: color.tolerance, connected: color.scope === 'connected',
        }, response => {
          if (editable.current !== draft) return;
          if ('error' in response) { error(response.error); return; }
          if (!('tiles' in response)) return;
          const { tiles } = response;
          const next = commit(draft.state, tiles);
          if (!next) return;
          draft.state = next;
          for (const tile of tiles) {
            writeMaskTile(draft.pixels, size.width, tile);
            schedule(tile.rect);
          }
        }, true);
      }
    }
    gesture.current = undefined;
    maskPointer.current = undefined;
    updateCursor(event);
  }

  const [a, b, c, d, x, y] = frame.matrix;
  return <div ref={surface} className={s.maskSurface} data-sticker-mask={tool} aria-busy={colorEditing.pending || undefined}
    onPointerDown={event => {
      if (event.button === 1 || allowPan()) return;
      event.stopPropagation();
      if (event.button !== 0 || gesture.current || colorEditing.pending || !editable.current || !originalImage.current?.naturalWidth) return;
      const parent = event.currentTarget.closest<HTMLElement>('[data-sticker-stage]');
      parent?.focus({ preventScroll: true });
      const box = event.currentTarget.getBoundingClientRect();
      const point = { x: event.clientX, y: event.clientY };
      const draft = editable.current;
      const active: Gesture = { id: event.pointerId, start: point, box, frame, point: findPoint(point, box, frame),
        brush: { ...brush, restore }, stroke: direction ? undefined : new MaskStroke(draft.pixels, size) };
      gesture.current = active;
      maskPointer.current = { id: active.id, type: event.pointerType, client: point, cancel: cancelGesture };
      event.currentTarget.setPointerCapture(event.pointerId);
      error();
      if (active.stroke) paintTo(active, point, event.currentTarget);
      updateCursor(event);
    }}
    onPointerMove={event => {
      const active = gesture.current;
      if (active?.id === event.pointerId && maskPointer.current) {
        event.stopPropagation();
        maskPointer.current.client = { x: event.clientX, y: event.clientY };
        if (active.stroke) paintTo(active, maskPointer.current.client, event.currentTarget);
      }
      updateCursor(event);
    }}
    onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
    onPointerLeave={() => { cursorPoint.current = undefined; if (cursor.current) cursor.current.hidden = true; }}>
    <div className={s.maskPlane} style={{ width: size.width, height: size.height,
      transform: 'matrix(' + [a * scale, b * scale, c * scale, d * scale, x * scale, y * scale].join(',') + ')' }}>
      <img ref={originalImage} src={original} alt="" draggable={false} data-mask-ghost={restore || undefined}
        onLoad={() => schedule(crop)} />
      <canvas ref={foreground} width={size.width} height={size.height} data-mask-foreground aria-hidden />
    </div>
    <div ref={cursor} className={s.maskCursor} hidden aria-hidden />
  </div>;
}
