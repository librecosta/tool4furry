import { useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import {
  ArrowClockwiseIcon, ArrowCounterClockwiseIcon, FlipHorizontalIcon, FlipVerticalIcon,
  MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, CornersOutIcon,
} from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { clamp, previewPoint, zoomAndPan, zoomAt, type PreviewPoint, type PreviewView } from '../image/preview-geometry';
import { handleViewShortcut, viewKeys } from '../image/preview-shortcuts';
import { usePreviewWheel } from '../image/use-preview-wheel';
import {
  avatarAppearance, avatarZoomRange, avatarBase, drawAvatar, initialFraming, normalizedAngle, orientFraming, previewSizes,
  type AvatarAppearance, type AvatarStyle, type AvatarTransform, type Framing,
} from './avatar';
import s from './AvatarCropper.module.scss';

const backdropLabels = { checker: 'avatar-cropper.checker', light: 'avatar-cropper.light', dark: 'avatar-cropper.dark' } as const;
type Backdrop = keyof typeof backdropLabels;
type UpdateFraming = (update: (previous: Framing) => Framing) => void;
const center = (a: PreviewPoint, b: PreviewPoint) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = (a: PreviewPoint, b: PreviewPoint) => Math.hypot(a.x - b.x, a.y - b.y);
const add = (view: PreviewView, movement: PreviewPoint) => ({ x: view.x + movement.x, y: view.y + movement.y });

function useAvatarPainting(
  region: RefObject<HTMLElement | null>, source: ImageBitmap,
  { x, y, scale, angle, flipX, flipY, composition }: AvatarTransform,
  { radius, borderWidth, borderColor, background, matte }: AvatarAppearance,
  rasterSize?: number,
) {
  useLayoutEffect(() => {
    // Keep only the latest committed transform for the next browser paint.
    const pending = requestAnimationFrame(() => {
      if (!source.width || !region.current) return;
      const transform = { x, y, scale, angle, flipX, flipY, composition };
      const appearance = { radius, borderWidth, borderColor, background, matte };
      for (const canvas of region.current.querySelectorAll('canvas')) {
        const size = rasterSize ?? canvas.width;
        if (canvas.width !== size) canvas.width = size;
        if (canvas.height !== size) canvas.height = size;
        const context = canvas.getContext('2d');
        if (context) drawAvatar(context, source, transform, appearance, size);
      }
    });
    return () => cancelAnimationFrame(pending);
  }, [region, source, x, y, scale, angle, flipX, flipY, composition, radius, borderWidth, borderColor, background, matte, rasterSize]);
}

export function AvatarCanvas({ source, framing, update, settings, t }: {
  source: ImageBitmap; framing: Framing; update: UpdateFraming; settings: AvatarStyle; t: Translate;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const previews = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, PreviewPoint>());
  const [edge, setEdge] = useState(384);
  const [backdrop, setBackdrop] = useState<Backdrop>('checker');
  useLayoutEffect(() => {
    const element = viewport.current!;
    const measure = () => setEdge(element.getBoundingClientRect().width);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  const zoom = (factor: number, point?: PreviewPoint) =>
    update(current => ({ ...current, ...zoomAndPan(current, factor, avatarZoomRange(current), point) }));
  usePreviewWheel(viewport, (factor, point) => {
    zoom(factor, { x: point.x / edge, y: point.y / edge });
    return true;
  });

  const position = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = previewPoint(rect, event.clientX, event.clientY);
    return { x: point.x / rect.width, y: point.y / rect.height };
  };
  const finish = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
  };
  const rotate = (amount: number) => update(current => orientFraming(current, { ...current, angle: normalizedAngle(current.angle + amount) }));
  const shortcutFit = () => update(current => ({ ...current, x: 0, y: 0, scale: 1 }));
  const actual = () => update(current => {
    const { min, max } = avatarZoomRange(current);
    const scale = clamp(1 / (edge * avatarBase(source, current)), min, max);
    return { ...current, ...zoomAt(current, scale, { x: 0, y: 0 }) };
  });
  const renderSize = Math.max(1, Math.round(edge * Math.min(window.devicePixelRatio || 1, 3)));
  const appearance = avatarAppearance(settings);
  const radius = appearance.radius * 100;
  useAvatarPainting(viewport, source, framing, appearance, renderSize);
  useAvatarPainting(previews, source, framing, appearance);

  return <div className={s.editor}>
    <div className={s.stage} data-backdrop={backdrop}>
      <div ref={viewport} data-avatar-frame className={s.frame} tabIndex={0} role="group"
        aria-label={t('avatar-cropper.frame')} aria-description={t('image.viewer.instructions')}
        onKeyDown={event => handleViewShortcut(event, {
          zoom, fit: shortcutFit, actual,
          pan: delta => update(current => ({ ...current, ...add(current, { x: delta.x / edge, y: delta.y / edge }) })),
        })}
        onPointerDown={event => {
          if ((event.button !== 0 && event.button !== 1) || pointers.current.size >= 2) return;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          pointers.current.set(event.pointerId, position(event));
        }}
        onPointerMove={event => {
          const previous = pointers.current.get(event.pointerId);
          if (!previous) return;
          const point = position(event);
          pointers.current.set(event.pointerId, point);
          const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
          if (!other) {
            const delta = { x: point.x - previous.x, y: point.y - previous.y };
            update(current => ({ ...current, ...add(current, delta) }));
            return;
          }
          const before = distance(previous, other);
          const factor = before > 0 ? distance(point, other) / before : 1;
          const start = center(previous, other);
          const end = center(point, other);
          update(current => ({ ...current, ...zoomAndPan(current, factor, avatarZoomRange(current), start, end) }));
        }}
        onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
        <canvas aria-hidden="true" />
        <svg className={s.frameOutline} viewBox="0 0 100 100" aria-hidden="true">
          <rect width="100" height="100" rx={radius} vectorEffect="non-scaling-stroke" className={s.outlineBacking} />
          <rect width="100" height="100" rx={radius} vectorEffect="non-scaling-stroke" className={s.outlineDash} />
        </svg>
      </div>
    </div>
    <div className={s.viewBar}>
      <div className={s.tools} role="group" aria-label={t('avatar-cropper.tools')}>
        <CanvasToolButton label={t('image.viewer.zoomOut')} icon={MagnifyingGlassMinusIcon} onClick={() => zoom(.8)} shortcut={viewKeys.zoomOut} />
        <CanvasToolButton label={t('image.viewer.zoomIn')} icon={MagnifyingGlassPlusIcon} onClick={() => zoom(1.25)} shortcut={viewKeys.zoomIn} />
        <CanvasToolButton label={t('avatar-cropper.rotateLeft')} icon={ArrowCounterClockwiseIcon} onClick={() => rotate(-90)} />
        <CanvasToolButton label={t('avatar-cropper.rotateRight')} icon={ArrowClockwiseIcon} onClick={() => rotate(90)} />
        <CanvasToolButton label={t('avatar-cropper.flipX')} icon={FlipHorizontalIcon}
          onClick={() => update(current => orientFraming(current, { ...current, flipX: !current.flipX }))} pressed={framing.flipX} />
        <CanvasToolButton label={t('avatar-cropper.flipY')} icon={FlipVerticalIcon}
          onClick={() => update(current => orientFraming(current, { ...current, flipY: !current.flipY }))} pressed={framing.flipY} />
        <CanvasToolButton label={t('avatar-cropper.reset')} icon={CornersOutIcon}
          onClick={() => update(current => ({ ...initialFraming, composition: current.composition }))} />
      </div>
      <SegmentedControl label={t('avatar-cropper.backdrop')} density="compact" value={backdrop}
        items={(Object.keys(backdropLabels) as Backdrop[]).map(value => ({ value, label: t(backdropLabels[value]) }))} onValueChange={setBackdrop} />
    </div>
    <div ref={previews} className={s.smallPreviews} role="group" tabIndex={0} aria-label={t('avatar-cropper.previews')}>
      {previewSizes.map(size => <figure key={size}>
        <div className={s.sample} data-backdrop={backdrop}>
          <canvas width={size} height={size} aria-hidden="true" />
        </div>
        <figcaption>{size} px</figcaption>
      </figure>)}
    </div>
  </div>;
}
