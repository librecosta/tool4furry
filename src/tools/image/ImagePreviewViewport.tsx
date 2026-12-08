import s from './ImagePreviewViewport.module.scss';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  ArrowCounterClockwiseIcon,
  FrameCornersIcon,
  MinusIcon,
  PlusIcon,
  ImageBrokenIcon,
} from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { handleViewShortcut, viewKeys } from './preview-shortcuts';
import { usePreviewWheel } from './use-preview-wheel';
import {
  constrain,
  fitScale,
  previewPoint,
  zoomAndPan,
  zoomRange,
  type PreviewPoint,
  type PreviewSize,
  type PreviewView,
} from './preview-geometry';

export interface ImagePreviewLabels {
  fit: string;
  actual: string;
  zoomIn: string;
  zoomOut: string;
  reset: string;
  viewport: string;
  instructions: string;
  loading: string;
  error: string;
}
interface Props {
  src: string;
  width: number;
  height: number;
  alt: string;
  labels: ImagePreviewLabels;
  onError: () => void;
  onLoad?: () => void;
}

/** Native image rendering only. The caller owns the URL and supplies verified dimensions. */
export function ImagePreviewViewport({
  src,
  width,
  height,
  alt,
  labels,
  onError,
  onLoad,
}: Props) {
  const canvas = useRef<HTMLDivElement>(null);
  const size = useRef<PreviewSize>({ width: 1, height: 1 });
  const current = useRef<PreviewView>({ scale: 1, x: 0, y: 0 });
  const points = useRef(new Map<number, PreviewPoint>());
  const [view, setView] = useState(current.current);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const image = { width, height };
  const update = (next: PreviewView) => {
    current.current = constrain(next, image, size.current);
    setView(current.current);
  };
  const fit = () =>
    update({ scale: fitScale(image, size.current), x: 0, y: 0 });
  const actual = () => update({ scale: 1, x: 0, y: 0 });
  const transform = (factor: number, start?: PreviewPoint, end = start) => {
    const range = zoomRange(fitScale(image, size.current));
    const next = zoomAndPan(current.current, factor, range, start, end);
    if (next.scale === current.current.scale && next.x === current.current.x && next.y === current.current.y) return false;
    update(next);
    return true;
  };
  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    fit();
  }, [src, width, height]);
  useEffect(() => {
    const element = canvas.current!;
    const releasePointers = () => {
      for (const id of points.current.keys())
        if (element.hasPointerCapture?.(id)) element.releasePointerCapture(id);
      points.current.clear();
    };
    const resize = () => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (
        size.current.width === rect.width &&
        size.current.height === rect.height
      )
        return;
      size.current = { width: rect.width, height: rect.height };
      releasePointers();
      fit();
    };
    resize();
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(resize);
    observer?.observe(element);
    if (!observer) window.addEventListener('resize', resize);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      releasePointers();
    };
  }, [src, width, height]);
  usePreviewWheel(canvas, (factor, anchor) => loaded && !failed && !points.current.size && transform(factor, anchor));
  const point = (event: PointerEvent<HTMLDivElement>) =>
    previewPoint(event.currentTarget.getBoundingClientRect(), event.clientX, event.clientY);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!points.current.has(event.pointerId)) return;
    const before = [...points.current.values()].slice(0, 2);
    const previous = points.current.get(event.pointerId)!;
    const next = point(event);
    points.current.set(event.pointerId, next);
    const after = [...points.current.values()].slice(0, 2);
    if (before.length === 2) {
      const center = (pair: PreviewPoint[]) => ({
        x: (pair[0].x + pair[1].x) / 2,
        y: (pair[0].y + pair[1].y) / 2,
      });
      const distance = (pair: PreviewPoint[]) =>
        Math.hypot(pair[1].x - pair[0].x, pair[1].y - pair[0].y);
      transform(distance(after) / Math.max(1, distance(before)), center(before), center(after));
    } else
      update({
        ...current.current,
        x: current.current.x + next.x - previous.x,
        y: current.current.y + next.y - previous.y,
      });
  };
  const range = zoomRange(fitScale(image, size.current));
  const disabled = !loaded || failed;
  return (
    <div className={s.viewer}>
      <div
        ref={canvas}
        tabIndex={0}
        role="region"
        aria-label={labels.viewport}
        aria-description={labels.instructions}
        data-image-preview-viewport
        className={[s.canvas, loaded && !failed && s.interactive].filter(Boolean).join(' ')}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          points.current.set(event.pointerId, point(event));
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={(event) => points.current.delete(event.pointerId)}
        onPointerCancel={(event) => points.current.delete(event.pointerId)}
        onLostPointerCapture={(event) => points.current.delete(event.pointerId)}
        onKeyDown={(event) => {
          if (!disabled && !points.current.size) handleViewShortcut(event, {
            zoom: transform, fit, actual, pan: step => transform(1, { x: 0, y: 0 }, step),
          });
        }}
      >
        {!failed && (
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            draggable={false}
            onLoad={() => {
              setLoaded(true);
              onLoad?.();
            }}
            onError={() => {
              setFailed(true);
              onError();
            }}
            className={[
              s.image,
              !loaded && s.loadingImage,
            ].filter(Boolean).join(' ')}
            style={{ width, height, transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px)) scale(${view.scale})` }}
          />
        )}
        {failed ? (
          <div role="alert" className={s.feedback}>
            <ImageBrokenIcon size={40} aria-hidden />
            <span>{labels.error}</span>
          </div>
        ) : (
          !loaded && (
            <p role="status" className={s.feedback}>
              {labels.loading}
            </p>
          )
        )}
      </div>
      <div
        role="group"
        aria-label={labels.viewport}
        className={s.controls}
      >
        <Tooltip content={<>{labels.zoomOut} · <kbd>{viewKeys.zoomOut.label}</kbd></>}>
          <IconButton
            label={labels.zoomOut}
            variant="ghost"
            size="sm"
            disabled={disabled || view.scale <= range.min}
            aria-keyshortcuts={viewKeys.zoomOut.aria}
            onClick={() => transform(0.8)}
          >
            <MinusIcon size={20} aria-hidden />
          </IconButton>
        </Tooltip>
        <span className={s.percentage}>
          {Math.round(view.scale * 100)}%
        </span>
        <Tooltip content={<>{labels.zoomIn} · <kbd>{viewKeys.zoomIn.label}</kbd></>}>
          <IconButton
            label={labels.zoomIn}
            variant="ghost"
            size="sm"
            disabled={disabled || view.scale >= range.max}
            aria-keyshortcuts={viewKeys.zoomIn.aria}
            onClick={() => transform(1.25)}
          >
            <PlusIcon size={20} aria-hidden />
          </IconButton>
        </Tooltip>
        <Tooltip content={<>{labels.actual} · <kbd>{viewKeys.actual.label}</kbd></>}><Button
          size="sm"
          variant="ghost"
          aria-label={labels.actual}
          disabled={disabled}
          aria-keyshortcuts={viewKeys.actual.aria}
          onClick={actual}
        >
          100%
        </Button></Tooltip>
        <Tooltip content={<>{labels.fit} · <kbd>{viewKeys.fit.label}</kbd></>}>
          <IconButton
            label={labels.fit}
            variant="ghost"
            size="sm"
            disabled={disabled}
            aria-keyshortcuts={viewKeys.fit.aria}
            onClick={fit}
          >
            <FrameCornersIcon size={20} aria-hidden />
          </IconButton>
        </Tooltip>
        <Tooltip content={labels.reset}>
          <IconButton
            label={labels.reset}
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={fit}
          >
            <ArrowCounterClockwiseIcon size={20} aria-hidden />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  );
}
