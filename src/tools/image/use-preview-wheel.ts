import { useEffect, useEffectEvent, type RefObject } from 'react';
import { clamp, previewPoint, type PreviewPoint } from './preview-geometry';

export function usePreviewWheel(viewport: RefObject<HTMLElement | null>,
  zoom: (factor: number, point: PreviewPoint, event: WheelEvent) => boolean, allowDuringDrag = false) {
  const apply = useEffectEvent(zoom);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || !event.deltaY || (event.buttons && !allowDuringDrag)) return;
      const rect = element.getBoundingClientRect();
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1);
      const factor = Math.exp(-clamp(pixels, -240, 240) * 0.002);
      if (!apply(factor, previewPoint(rect, event.clientX, event.clientY), event)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, [viewport, allowDuringDrag]);
}
