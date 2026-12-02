import { translate } from '../../i18n/runtime';
import { useReducedMotion } from 'motion/react';
import { MinusIcon, PlusIcon } from '@phosphor-icons/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Locale } from '../../i18n/locale';
import { IconButton } from '../../ui/Button';

import s from './qr-workspace.module.scss';

export const sizePresets = ['128', '256', '512', '1024', '2048'];
const middleSlot = <Id extends string>(ids: readonly Id[], id: Id) => ids.length + ids.indexOf(id);

function trackGeometry(viewport: HTMLDivElement) {
  const first = viewport.firstElementChild?.firstElementChild;
  const firstRect = first?.getBoundingClientRect();
  const secondRect = first?.nextElementSibling?.getBoundingClientRect();
  const step = firstRect && secondRect ? secondRect.left - firstRect.left : 0;
  const start = ((firstRect?.width ?? 0) - viewport.getBoundingClientRect().width) / 2;
  return { step, start };
}

function centeredSlot(viewport: HTMLDivElement, fallback: number) {
  const { step, start } = trackGeometry(viewport);
  return step > 0 ? Math.round((viewport.scrollLeft - start) / step) : fallback;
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
  const sizeLabel = translate(locale, "qr-code-generator.outputSizePixels");
  const toggleLabel = open ? translate(locale, "qr-code-generator.hideSizePresets") : translate(locale, "qr-code-generator.showSizePresets");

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

export function PresetCarousel<Id extends string>({ label, ids, selected, images, thumbnailBackground, titleOf, onSelect }: {
  label: string;
  ids: readonly Id[];
  selected: Id | undefined;
  images: Readonly<Record<Id, string>>;
  thumbnailBackground?: string;
  titleOf: (id: Id) => string;
  onSelect: (id: Id) => void;
}) {
  const count = ids.length;
  const slots = [...ids, ...ids, ...ids];
  const focusable = selected ?? ids[0];
  const viewport = useRef<HTMLDivElement>(null);
  const current = useRef(selected);
  const centered = useRef(focusable);
  const pointer = useRef<{ id: number; x: number; left: number } | null>(null);
  const dragged = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reducedMotion = useReducedMotion();
  const easeScroll = !reducedMotion;

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const align = () => scrollToSlot(element, middleSlot(ids, centered.current), false);
    align();
    if (typeof ResizeObserver === 'undefined') return;
    const resize = new ResizeObserver(align);
    resize.observe(element);
    return () => resize.disconnect();
  }, [ids]);

  useLayoutEffect(() => {
    if (current.current === selected) return;
    current.current = selected;
    centered.current = focusable;
    if (viewport.current) scrollToSlot(viewport.current, middleSlot(ids, focusable), easeScroll);
  }, [ids, selected, focusable, easeScroll]);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  const choose = (id: Id) => {
    centered.current = id;
    if (current.current === id) return;
    current.current = id;
    onSelect(id);
  };

  const finishScroll = (element: HTMLDivElement) => {
    if (pointer.current && dragged.current) return;
    const slot = centeredSlot(element, middleSlot(ids, centered.current));
    delete element.dataset.dragging;
    const id = slots[slot];
    if (!id) return;
    const middle = middleSlot(ids, id);
    if (slot !== middle) {
      // The matching cards are already in place, so moving back into the middle copy is invisible.
      scrollToSlot(element, middle, false);
    }
    if (id !== centered.current) choose(id);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== pointer.current?.id) return;
    pointer.current = null;
    if (!dragged.current) return;
    const element = event.currentTarget;
    const slot = centeredSlot(element, middleSlot(ids, centered.current));
    if (!scrollToSlot(element, slot, easeScroll)) finishScroll(element);
  };

  const carousel = <div className={s.artCarousel} ref={viewport} role="group" aria-label={label}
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
      const index = (ids.indexOf(centered.current) + direction + count) % count;
      const id = ids[index];
      const middle = middleSlot(ids, id);
      const center = centeredSlot(element, middleSlot(ids, centered.current));
      const slot = middle + Math.round((center - middle) / count) * count;
      (element.firstElementChild?.children[middle] as HTMLButtonElement | undefined)?.focus({ preventScroll: true });
      choose(id);
      scrollToSlot(element, slot, easeScroll);
    }}>
    <div className={s.carouselTrack}>
      {slots.map((id, slot) => {
        const title = titleOf(id);
        const active = id === selected;
        const pick = () => {
          if (viewport.current) scrollToSlot(viewport.current, slot, easeScroll);
          choose(id);
        };
        const thumbnail = <>
          <img src={images[id]} alt="" draggable={false} width={288} height={288}
            style={thumbnailBackground ? { background: thumbnailBackground } : undefined} />
          <span>{title}</span>
        </>;
        if (slot !== middleSlot(ids, id)) {
          return <div key={slot} className={s.artThumb} data-selected={active || undefined} title={title}
            aria-hidden="true" onClick={pick}>{thumbnail}</div>;
        }
        return <button key={slot} type="button" className={s.artThumb} data-selected={active || undefined} title={title}
          tabIndex={id === focusable ? 0 : -1} aria-pressed={active} onClick={pick}>
          {thumbnail}
        </button>;
      })}
    </div>
  </div>;

  return <div className={s.carouselFrame}>{carousel}</div>;
}
