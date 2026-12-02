// Shared progressive enhancement for Astro and React native disclosures.
// Without this script, summary and ordinary catalog links remain usable.
(() => {
  const selector = 'details[data-tool-disclosure]';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const states = new WeakMap();
  const state = (el) => {
    if (!states.has(el)) states.set(el, { timer: 0, exit: 0, cleanup: null, suppressed: false, inside: false, pointerFocus: false });
    return states.get(el);
  };
  const cancel = (el) => clearTimeout(state(el).timer);
  const cancelExit = (el) => {
    clearTimeout(state(el).exit);
    state(el).cleanup?.();
    state(el).cleanup = null;
  };
  const interactive = (el, enabled) => {
    el.querySelector('summary').setAttribute('aria-expanded', String(enabled));
    const panel = el.querySelector('[data-tool-positioner]');
    panel.toggleAttribute('inert', !enabled);
    panel.setAttribute('aria-hidden', String(!enabled));
  };
  const finish = (el) => {
    cancelExit(el);
    el.open = false;
    delete el.dataset.toolMotion;
  };
  const close = (el, restore = false) => {
    cancel(el);
    if (restore || el.contains(document.activeElement)) el.querySelector('summary').focus();
    if (!el.open || el.dataset.toolMotion === 'closing') return;
    // Keep details rendered for the 420ms exit, but remove its links from
    // pointer, keyboard and accessibility navigation as soon as closing starts.
    interactive(el, false);
    el.dataset.toolMotion = 'closing';
    if (reducedMotion.matches) { finish(el); return; }
    const panel = el.querySelector('[data-tool-panel]');
    const ended = event => {
      if (event.target === panel && event.propertyName === 'mask-size') finish(el);
    };
    panel.addEventListener('transitionend', ended);
    state(el).cleanup = () => panel.removeEventListener('transitionend', ended);
    // Detached islands or interrupted CSS transitions may not emit an end event.
    state(el).exit = setTimeout(() => finish(el), 480);
  };
  const open = (el) => {
    cancel(el);
    cancelExit(el);
    if (!el.isConnected) return;
    document.querySelectorAll(`${selector}[open]`).forEach(other => {
      if (other !== el) close(other);
    });
    if (!el.open) {
      el.dataset.toolMotion = 'opening';
      el.open = true;
      // Establish the masked first frame after native details becomes visible.
      el.querySelector('[data-tool-panel]').getBoundingClientRect();
    }
    delete el.dataset.toolMotion;
    interactive(el, true);
    state(el).suppressed = false;
  };
  const disclosure = (target) => target instanceof Element ? target.closest(selector) : null;
  const finePointer = (event) => event.pointerType !== 'touch' && matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.addEventListener('pointerover', event => {
    const el = disclosure(event.target);
    if (!el || !finePointer(event)) return;
    state(el).inside = true;
    if (el.contains(event.relatedTarget)) return;
    cancel(el);
    if (!state(el).suppressed) state(el).timer = setTimeout(() => open(el), 120);
  });
  document.addEventListener('pointerout', event => {
    const el = disclosure(event.target);
    if (!el || !finePointer(event) || el.contains(event.relatedTarget)) return;
    state(el).inside = false;
    cancel(el);
    state(el).suppressed = false;
    state(el).timer = setTimeout(() => {
      if (state(el).inside) return;
      // Keyboard focus keeps the links usable. A pointer-selected filter should
      // not pin the drawer open after the pointer has genuinely left its box.
      if (state(el).pointerFocus || !el.contains(document.activeElement) || document.activeElement === el.querySelector('summary')) close(el);
    }, 180);
  });
  document.addEventListener('click', event => {
    const el = disclosure(event.target);
    const filter = event.target instanceof Element ? event.target.closest('[data-tool-filter]') : null;
    if (el && filter && el.contains(filter)) {
      const group = filter.dataset.toolFilter;
      if (!Array.from(el.querySelectorAll('[data-tool-group]')).some(panel => panel.dataset.toolGroup === group)) return;
      cancel(el);
      el.querySelectorAll('[data-tool-filter]').forEach(button => {
        button.setAttribute('aria-pressed', String(button === filter));
      });
      el.querySelectorAll('[data-tool-group]').forEach(panel => {
        panel.hidden = panel.dataset.toolGroup !== group;
        if (!panel.hidden) panel.scrollTop = 0;
      });
      return;
    }
    const summary = event.target instanceof Element ? event.target.closest('summary') : null;
    if (!el || summary?.parentElement !== el) return;
    event.preventDefault();
    cancel(el);
    if (el.open && el.dataset.toolMotion !== 'closing') { state(el).suppressed = true; close(el); }
    else open(el);
  });
  document.addEventListener('pointerdown', event => {
    const target = disclosure(event.target);
    if (target) state(target).pointerFocus = true;
    document.querySelectorAll(`${selector}[open]`).forEach(el => {
      if (!el.contains(event.target)) close(el);
    });
  });
  document.addEventListener('keydown', event => {
    const target = disclosure(event.target);
    if (target) state(target).pointerFocus = false;
    if (event.key !== 'Escape') return;
    const opened = document.querySelector(`${selector}[open]`);
    if (opened) { event.preventDefault(); state(opened).suppressed = true; close(opened, true); }
  });
  document.addEventListener('focusout', event => {
    const el = disclosure(event.target);
    if (el && !el.contains(event.relatedTarget)) close(el);
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches)
      document.querySelectorAll(`${selector}[data-tool-motion="closing"]`).forEach(finish);
  });
})();

// Language navigation shares the native disclosure enhancement entry.
(() => {
  const selector = 'details[data-language-menu]';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const exits = new WeakMap();
  const from = target => target instanceof Element ? target.closest(selector) : null;
  const trigger = menu => menu.querySelector('[data-language-trigger]');
  const panel = menu => menu.querySelector('[data-language-panel]');
  const opened = () => document.querySelectorAll(`${selector}[open]`);
  const closing = menu => menu.hasAttribute('data-language-closing');

  function fit(menu) {
    const box = panel(menu);
    box.style.removeProperty('--language-shift');
    const bounds = box.getBoundingClientRect();
    const viewport = window.visualViewport;
    const left = (viewport?.offsetLeft ?? 0) + 16;
    const right = left + (viewport?.width ?? window.innerWidth) - 32;
    const bottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight) - 16;
    const shift = Math.max(left - bounds.left, Math.min(0, right - bounds.right));
    if (shift) box.style.setProperty('--language-shift', `${Math.ceil(shift)}px`);
    box.style.setProperty('--language-space', `${Math.max(0, Math.floor(bottom - bounds.top))}px`);
  }

  function finish(menu) {
    clearTimeout(exits.get(menu));
    menu.open = false;
    menu.removeAttribute('data-language-closing');
    const box = panel(menu);
    box.removeAttribute('inert');
    box.removeAttribute('aria-hidden');
    box.style.removeProperty('--language-shift');
    box.style.removeProperty('--language-space');
  }

  function close(menu, restore = false) {
    if (!menu.open || closing(menu)) return;
    const summary = trigger(menu);
    if (restore) summary.focus({ preventScroll: true });
    summary.setAttribute('aria-expanded', 'false');
    if (reducedMotion.matches) { finish(menu); return; }
    const box = panel(menu);
    box.setAttribute('inert', '');
    box.setAttribute('aria-hidden', 'true');
    menu.setAttribute('data-language-closing', '');
    exits.set(menu, setTimeout(() => finish(menu), 120));
  }

  function open(menu) {
    for (const other of opened()) if (other !== menu) close(other);
    clearTimeout(exits.get(menu));
    menu.removeAttribute('data-language-closing');
    menu.open = true;
    const box = panel(menu);
    box.removeAttribute('inert');
    box.removeAttribute('aria-hidden');
    trigger(menu).setAttribute('aria-expanded', 'true');
    fit(menu);
  }

  document.addEventListener('click', event => {
    const menu = from(event.target);
    if (!menu || event.defaultPrevented) return;
    if (event.target.closest('[data-language-trigger]')) {
      event.preventDefault();
      if (menu.open && !closing(menu)) close(menu);
      else open(menu);
    } else if (event.button === 0 && !event.altKey && !event.ctrlKey && !event.shiftKey && !event.metaKey &&
        event.target.closest('a[data-language-link][aria-current="true"]')) {
      event.preventDefault();
      close(menu, true);
    }
  });

  document.addEventListener('pointerdown', event => {
    for (const menu of opened()) if (!menu.contains(event.target)) close(menu);
  });

  document.addEventListener('focusout', event => {
    const menu = from(event.target);
    if (menu && !menu.contains(event.relatedTarget)) close(menu);
  });

  // Window capture gives the inner disclosure the first Escape in a canvas
  // overflow popover. A second Escape reaches the outer popover normally.
  window.addEventListener('keydown', event => {
    const menu = from(event.target);
    if (!menu) return;
    const active = menu.open && !closing(menu);
    const { key } = event;
    if (key === 'Escape' && active) {
      event.preventDefault();
      event.stopPropagation();
      close(menu, true);
      return;
    }
    if (key !== 'ArrowDown' && key !== 'ArrowUp' && !(active && (key === 'Home' || key === 'End'))) return;
    event.preventDefault();
    event.stopPropagation();
    if (!active) open(menu);
    const links = [...menu.querySelectorAll('[data-language-choice]')];
    const index = links.indexOf(document.activeElement);
    let next;
    if (key === 'Home' || (index < 0 && key === 'ArrowDown')) next = 0;
    else if (key === 'End' || (index < 0 && key === 'ArrowUp')) next = links.length - 1;
    else next = (index + (key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    links[next]?.focus();
  }, true);

  const refit = () => { for (const menu of opened()) if (!closing(menu)) fit(menu); };
  window.addEventListener('resize', refit);
  window.visualViewport?.addEventListener('resize', refit);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) for (const menu of opened()) if (closing(menu)) finish(menu);
  });
})();
