import { useCallback, useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ArrowsOutIcon, CheckerboardIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Tooltip';
import { clamp, constrain, fitScale, zoomAt, zoomRange, type PreviewPoint, type PreviewView } from '../image/preview-geometry';
import type { Dimensions } from './protocol';
import s from './BackgroundRemover.module.scss';

export type PreviewMode = 'original' | 'result' | 'mask';
type Background = 'checker' | 'white' | 'black';
const backgrounds = [
  ['checker', 'background-remover.checker'],
  ['white', 'background-remover.white'],
  ['black', 'background-remover.black'],
] as const;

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

export function RemovalCanvas({ t, locale, image, url, mode, label, intake, overlay }: {
  t: Translate;
  locale: string;
  image?: Dimensions;
  url?: string;
  mode: PreviewMode;
  label: string;
  intake: ReactNode;
  overlay?: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const points = useRef(new Map<number, PreviewPoint>());
  const filter = useId();
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [view, setView] = useState<PreviewView>();
  const [background, setBackground] = useState<Background>('checker');
  const media = image ?? { width: 1, height: 1 };
  const fit = fitScale(media, { width: Math.max(1, size.width - 32), height: Math.max(1, size.height - 32) });
  const range = zoomRange(fit);
  const centered = { scale: fit, x: 0, y: 0 };
  const current = constrain(view ?? centered, media, size);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const transform = useCallback((factor: number, start: PreviewPoint, end = start) => {
    if (!image) return;
    setView(previous => {
      const before = constrain(previous ?? { scale: fit, x: 0, y: 0 }, image, size);
      const next = zoomAt(before, clamp(before.scale * factor, range.min, range.max), start);
      return constrain({ ...next, x: next.x + end.x - start.x, y: next.y + end.y - start.y }, image, size);
    });
  }, [fit, image, range.max, range.min, size]);
  const zoom = (factor: number) => transform(factor, { x: 0, y: 0 });

  useEffect(() => {
    const element = stage.current;
    if (!element || !image) return;
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      transform(Math.exp(-event.deltaY * 0.008), pointInStage(element, event.clientX, event.clientY));
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, [image, transform]);

  const pointerPoint = (event: PointerEvent<HTMLDivElement>) =>
    pointInStage(event.currentTarget, event.clientX, event.clientY);
  const movePointer = (event: PointerEvent<HTMLDivElement>) => {
    const active = points.current;
    if (!active.has(event.pointerId)) return;
    const before = gesture(active);
    active.set(event.pointerId, pointerPoint(event));
    const after = gesture(active);
    transform(before.span > 0 && after.span > 0 ? after.span / before.span : 1, before.center, after.center);
  };
  const endPointer = (event: PointerEvent<HTMLDivElement>) => { points.current.delete(event.pointerId); };
  const actualSize = () => setView({ scale: 1, x: 0, y: 0 });
  const arrowOffsets: Record<string, PreviewPoint> = {
    ArrowLeft: { x: -32, y: 0 }, ArrowRight: { x: 32, y: 0 },
    ArrowUp: { x: 0, y: -32 }, ArrowDown: { x: 0, y: 32 },
  };

  return <>
    <div className={s.tools} role="group" aria-label={t('background-remover.background')}>
      {backgrounds.map(([value, key]) => (
        <Tooltip key={value} content={t(key)}>
          <IconButton label={t(key)} variant="ghost" aria-pressed={background === value}
            disabled={!image || mode === 'mask'} onClick={() => setBackground(value)}>
            {value === 'checker' ? <CheckerboardIcon size={20} aria-hidden /> : <span className={s.swatch} data-swatch={value} aria-hidden />}
          </IconButton>
        </Tooltip>
      ))}
    </div>
    <div className={s.stage} data-removal-stage>
      <div ref={stage} className={s.viewport} role={image ? 'region' : undefined} tabIndex={image ? 0 : undefined}
        aria-label={image ? t('background-remover.canvas') : undefined} data-picture={image ? '' : undefined}
        onPointerDown={event => {
          if (!image || event.button !== 0 || points.current.size >= 2) return;
          points.current.set(event.pointerId, pointerPoint(event));
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={movePointer} onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={endPointer}
        onKeyDown={event => {
          if (!image || event.target !== event.currentTarget) return;
          if (event.key === '0') setView(undefined);
          else if (event.key === '1') actualSize();
          else if (event.key === '+' || event.key === '=') zoom(1.25);
          else if (event.key === '-') zoom(0.8);
          else if (Object.hasOwn(arrowOffsets, event.key)) transform(1, { x: 0, y: 0 }, arrowOffsets[event.key]);
          else return;
          event.preventDefault();
        }}>
        {image && <div className={s.picture} data-background={mode === 'mask' ? 'black' : background}
          style={{ width: image.width * current.scale, height: image.height * current.scale, translate: `${current.x}px ${current.y}px` }}>
          {url && <img src={url} alt={label} draggable={false} data-preview-mode={mode}
            style={mode === 'mask' ? { filter: `url(#${filter})` } : undefined} />}
        </div>}
        <div hidden={!!image} className={s.intake}>{intake}</div>
      </div>
      {overlay}
      <svg width="0" height="0" className={s.filter} aria-hidden="true" focusable="false">
        <filter id={filter} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" />
        </filter>
      </svg>
    </div>
    <div className={s.zoom}>
      <Tooltip content={t('background-remover.zoomOut')}><IconButton label={t('background-remover.zoomOut')} variant="ghost" disabled={!image || current.scale <= range.min} onClick={() => zoom(0.8)}><MinusIcon size={18} aria-hidden /></IconButton></Tooltip>
      <Tooltip content={t('background-remover.actual')}><Button aria-label={t('background-remover.actual')} variant="ghost" className={s.zoomReadout} disabled={!image} onClick={actualSize}>{image ? new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(current.scale) : '—'}</Button></Tooltip>
      <Tooltip content={t('background-remover.zoomIn')}><IconButton label={t('background-remover.zoomIn')} variant="ghost" disabled={!image || current.scale >= range.max} onClick={() => zoom(1.25)}><PlusIcon size={18} aria-hidden /></IconButton></Tooltip>
      <Tooltip content={t('background-remover.fit')}>
        <Button variant="secondary" aria-label={t('background-remover.fit')} disabled={!image} onClick={() => setView(undefined)}>
          <span className={s.fitLabel}>{t('background-remover.fit')}</span>
          <ArrowsOutIcon size={18} className={s.fitIcon} aria-hidden />
        </Button>
      </Tooltip>
    </div>
  </>;
}
