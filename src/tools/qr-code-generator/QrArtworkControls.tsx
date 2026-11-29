import { useReducedMotion } from 'motion/react';
import { MinusIcon, PlusIcon } from '@phosphor-icons/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Locale } from '../../i18n/locale';
import { IconButton } from '../../ui/Button';
import { tr } from '../general/ui';
import { styleIds, styleRegistry, type StyleId } from './styles/catalog';
import s from './qr-workspace.module.scss';

export const sizePresets = ['128', '256', '512', '1024', '2048'];
const styleCount = styleIds.length;
const carouselStyles = [...styleIds, ...styleIds, ...styleIds];
const middleSlot = (id: StyleId) => styleCount + styleIds.indexOf(id);

function trackGeometry(viewport: HTMLDivElement) {
  const first = viewport.firstElementChild?.firstElementChild;
  const firstRect = first?.getBoundingClientRect();
  const secondRect = first?.nextElementSibling?.getBoundingClientRect();
  const step = firstRect && secondRect ? secondRect.left - firstRect.left : 0;
  const start = ((firstRect?.width ?? 0) - viewport.getBoundingClientRect().width) / 2;
  return { step, start };
}

function centeredSlot(viewport: HTMLDivElement) {
  const { step, start } = trackGeometry(viewport);
  return step > 0 ? Math.round((viewport.scrollLeft - start) / step) : styleCount;
}

function scrollToSlot(viewport: HTMLDivElement, slot: number, smooth: boolean) {
  const { step, start } = trackGeometry(viewport);
  const left = start + step * slot;
  if (!step || Math.abs(viewport.scrollLeft - left) < 1) return false;
  if (smooth) viewport.scrollTo({ left, behavior: 'smooth' });
  else viewport.scrollLeft = left;
  return true;
}

export function OutputSize({ locale, value, onChange }: { locale: Locale; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const presetsId = useId();
  const sizeLabel = tr(locale, '输出尺寸（像素）', 'Output size (pixels)');
  const toggleLabel = open ? tr(locale, '收起尺寸预设', 'Hide size presets') : tr(locale, '展开尺寸预设', 'Show size presets');

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  return <div className={s.sizeControl} ref={root}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    onKeyDown={event => {
      if (event.key !== 'Escape' || !open) return;
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    }}>
    <IconButton ref={trigger} label={toggleLabel} title={toggleLabel} variant="ghost" aria-expanded={open}
      aria-controls={presetsId} onClick={() => setOpen(current => !current)}>
      {open ? <MinusIcon size={15} aria-hidden /> : <PlusIcon size={15} aria-hidden />}
    </IconButton>
    <input aria-label={sizeLabel} inputMode="numeric" value={value} onChange={event => onChange(event.target.value)} />
    <span aria-hidden="true">px</span>
    <div id={presetsId} className={s.sizePresets} data-open={open || undefined} inert={!open} role="group" aria-label={sizeLabel}>
      <div className={s.presetClip}>
        <div className={s.presetList}>
          {sizePresets.map(preset => <button key={preset} type="button" aria-pressed={value === preset}
            onClick={() => {
              onChange(preset);
              setOpen(false);
              trigger.current?.focus();
            }}>{preset}</button>)}
        </div>
      </div>
    </div>
  </div>;
}

export function ArtworkCarousel({ locale, selected, images, onSelect }: {
  locale: Locale;
  selected: StyleId;
  images: Readonly<Record<StyleId, string>>;
  onSelect: (id: StyleId) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const current = useRef(selected);
  const pointer = useRef<{ id: number; x: number; left: number } | null>(null);
  const dragged = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reducedMotion = useReducedMotion();
  const easeScroll = !reducedMotion;

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const align = () => scrollToSlot(element, middleSlot(current.current), false);
    align();
    if (typeof ResizeObserver === 'undefined') return;
    const resize = new ResizeObserver(align);
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (current.current === selected) return;
    current.current = selected;
    if (viewport.current) scrollToSlot(viewport.current, middleSlot(selected), easeScroll);
  }, [selected, easeScroll]);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  const choose = (id: StyleId) => {
    if (current.current === id) return;
    current.current = id;
    onSelect(id);
  };

  const finishScroll = (element: HTMLDivElement) => {
    if (pointer.current && dragged.current) return;
    const slot = centeredSlot(element);
    delete element.dataset.dragging;
    const id = carouselStyles[slot];
    if (!id) return;
    const middle = middleSlot(id);
    if (slot !== middle) {
      // The matching cards are already in place, so moving back into the middle copy is invisible.
      scrollToSlot(element, middle, false);
    }
    choose(id);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== pointer.current?.id) return;
    pointer.current = null;
    if (!dragged.current) return;
    const element = event.currentTarget;
    const slot = centeredSlot(element);
    if (!scrollToSlot(element, slot, easeScroll)) finishScroll(element);
  };

  const carousel = <div className={s.artCarousel} ref={viewport} role="group" aria-label={tr(locale, '艺术风格', 'Art style')}
    onScrollEnd={event => finishScroll(event.currentTarget)}
    onScroll={event => {
      const element = event.currentTarget;
      if (Reflect.has(element, 'onscrollend')) return;
      clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(() => finishScroll(element), 120);
    }}
    onPointerDown={event => {
      dragged.current = false;
      if (event.pointerType === 'mouse' && event.button === 0) {
        pointer.current = { id: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft };
      }
    }}
    onPointerMove={event => {
      const start = pointer.current;
      if (!start || event.pointerId !== start.id) return;
      const delta = event.clientX - start.x;
      if (!dragged.current) {
        if (Math.abs(delta) < 4) return;
        dragged.current = true;
        event.currentTarget.dataset.dragging = 'true';
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      event.currentTarget.scrollLeft = start.left - delta;
    }}
    onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
    onPointerLeave={() => { if (!dragged.current) pointer.current = null; }}
    onClickCapture={event => {
      if (dragged.current && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    }}
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const element = event.currentTarget;
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      const index = (styleIds.indexOf(current.current) + direction + styleCount) % styleCount;
      const id = styleIds[index];
      const middle = middleSlot(id);
      const center = centeredSlot(element);
      const slot = middle + Math.round((center - middle) / styleCount) * styleCount;
      (element.firstElementChild?.children[middle] as HTMLButtonElement | undefined)?.focus({ preventScroll: true });
      choose(id);
      scrollToSlot(element, slot, easeScroll);
    }}>
    <div className={s.carouselTrack}>
      {carouselStyles.map((id, slot) => {
        const label = styleRegistry[id].title[locale];
        const active = id === selected;
        const pick = () => {
          if (viewport.current) scrollToSlot(viewport.current, slot, easeScroll);
          choose(id);
        };
        const thumbnail = <>
          <img src={images[id]} alt="" draggable={false} width={288} height={288} />
          <span>{label}</span>
        </>;
        if (slot !== middleSlot(id)) {
          return <div key={slot} className={s.artThumb} data-selected={active || undefined} title={label}
            aria-hidden="true" onClick={pick}>{thumbnail}</div>;
        }
        return <button key={slot} type="button" className={s.artThumb} data-selected={active || undefined} title={label}
          tabIndex={active ? 0 : -1} aria-pressed={active} onClick={pick}>
          {thumbnail}
        </button>;
      })}
    </div>
  </div>;

  return <div className={s.carouselFrame}>{carousel}</div>;
}
