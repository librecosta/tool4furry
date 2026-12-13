import { useCallback, useEffect, useEffectEvent, useRef, type KeyboardEvent, type RefObject } from 'react';
import { acceptsCanvasKey } from './preview-shortcuts';

export function useTemporaryPan(viewport: RefObject<HTMLElement | null>, cancelGesture: () => void) {
  const active = useRef(false);
  const set = useCallback((held: boolean) => {
    active.current = held;
    viewport.current?.toggleAttribute('data-temporary-pan', held);
  }, [viewport]);
  const release = useCallback(() => set(false), [set]);
  const blur = useEffectEvent(() => { release(); cancelGesture(); });
  useEffect(() => {
    const onBlur = () => blur();
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, []);

  return { active, release,
    keyDown(event: KeyboardEvent<HTMLElement>) {
      if (event.key !== ' ' || !acceptsCanvasKey(event) || event.target !== event.currentTarget || event.ctrlKey || event.metaKey) return false;
      event.preventDefault();
      set(true);
      return true;
    },
    keyUp(event: KeyboardEvent<HTMLElement>) { if (event.key === ' ') release(); },
  };
}
