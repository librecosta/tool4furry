import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { compile } from 'sass-embedded';
import { afterEach, describe, expect, it, vi } from 'vitest';

const source = readFileSync('src/styles/navigation-disclosure.js', 'utf8');
let dom;
function page(fine = true, scripted = true, reduced = false) {
  let motion;
  dom = new JSDOM(`<body>
    <details data-tool-disclosure><summary>Featured Tools</summary><div data-tool-positioner><div data-tool-panel>
      <div role="group" aria-label="Tool selections">
        <a data-tool-browse-all href="/tools/">Browse all</a>
        <button type="button" data-tool-filter="featured" aria-pressed="true">Featured</button>
        <button type="button" data-tool-filter="composer" aria-pressed="false"><span>Audio Engineers</span></button>
      </div>
      <div>
        <section data-tool-group="featured"><a href="/tools/example/">Example</a></section>
        <section data-tool-group="composer" hidden><p>No tools available yet.</p></section>
      </div>
    </div></div></details>
    <button>Outside</button>${scripted ? `<script>${source}</script>` : ''}
  </body>`, {
    runScripts: scripted ? 'dangerously' : undefined,
    beforeParse(window) {
      motion = Object.assign(new window.EventTarget(), { matches: reduced });
      window.matchMedia = query => query.includes('prefers-reduced-motion') ? motion : { matches: fine };
    },
  });
  const { window } = dom;
  const details = window.document.querySelector('details');
  const summary = details.querySelector('summary');
  const link = details.querySelector('[data-tool-group="featured"] > a');
  const panel = details.querySelector('[data-tool-panel]');
  const positioner = details.querySelector('[data-tool-positioner]');
  const outside = window.document.querySelector('body > button');
  const pointer = (target, type, relatedTarget = null, pointerType = 'mouse') => target.dispatchEvent(Object.assign(new window.Event(type, { bubbles: true }), { relatedTarget, pointerType }));
  const endExit = () => panel.dispatchEvent(Object.assign(new window.Event('transitionend', { bubbles: true }), { propertyName: 'mask-size' }));
  return { window, details, summary, link, panel, positioner, outside, pointer, motion, endExit };
}
afterEach(() => { dom?.window.close(); vi.useRealTimers(); });

describe('shared native toolbox enhancement', () => {
  it('keeps the full positioner hit box independent of the 420ms visual clip', () => {
    const css = compile('src/components/site/ToolboxDisclosure.module.scss').css;
    const positioner = css.match(/\.positioner\s*\{([^}]+)\}/)[1];
    const panel = css.match(/\.panel\s*\{([^}]+)\}/)[1];
    expect(positioner).toContain('pointer-events: auto');
    expect(positioner).not.toMatch(/clip-path:|opacity:|transition/);
    expect(css).toMatch(/\.positioner:where\([^}]+pointer-events: none/s);
    expect(panel).not.toContain('clip-path:');
    expect(panel).toContain('mask-size: 100% calc(100% - var(--toolbox-hidden))');
    expect(panel).toContain('mask-size 420ms');
    expect(css).toContain('transition-duration: 0ms');
  });

  it('lays out the desktop filter column beside the tools and stacks the mobile layout', () => {
    const css = compile('src/components/site/ToolboxDisclosure.module.scss').css;
    expect(css).toMatch(/\.panel\s*\{[^}]*grid-template-columns: 160px minmax\(0, 1fr\)/);
    expect(css).toMatch(/\.filters\s*\{[^}]*flex-direction: column/);
    expect(css).toMatch(/@media \(max-width: 600px\)\s*\{\s*\.panel\s*\{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
    expect(css).toMatch(/@media \(max-width: 600px\)\s*\{\s*\.filters\s*\{[^}]*flex-direction: row/);
  });

  it('cancels a pending leave when the pointer returns to the stable outer area', () => {
    vi.useFakeTimers();
    const { details, summary, positioner, outside, pointer } = page();
    pointer(summary, 'pointerover'); vi.advanceTimersByTime(120);
    pointer(summary, 'pointerout', outside); vi.advanceTimersByTime(150);
    pointer(positioner, 'pointerover', outside); vi.advanceTimersByTime(200);
    expect(details.open).toBe(true);
    expect(details.dataset.toolMotion).not.toBe('closing');
  });

  it('finishes the exit from the visual panel event, not the outer box or its children', () => {
    vi.useFakeTimers();
    const { window, details, summary, positioner, panel, endExit } = page();
    summary.click(); summary.click();
    positioner.dispatchEvent(Object.assign(new window.Event('transitionend', { bubbles: true }), { propertyName: 'mask-size' }));
    panel.dispatchEvent(Object.assign(new window.Event('transitionend', { bubbles: true }), { propertyName: 'opacity' }));
    expect(details.open).toBe(true);
    vi.advanceTimersByTime(420); endExit();
    expect(details.open).toBe(false);
    vi.advanceTimersByTime(0); // Native details queues its own toggle event.
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps featured and catalog links navigable in reading order', () => {
    const { window, details, summary, panel, link } = page();
    const browseAll = panel.querySelector('[data-tool-browse-all]');
    summary.click();
    const clicks = [];
    window.document.addEventListener('click', event => {
      clicks.push([event.target, event.defaultPrevented]);
      event.preventDefault(); // Avoid jsdom's unsupported navigation.
    });
    browseAll.click();
    link.click();
    expect(details.open).toBe(true);
    expect([...panel.querySelectorAll('a')]).toEqual([browseAll, link]);
    expect(clicks).toEqual([[browseAll, false], [link, false]]);
  });

  it('switches between a curated right panel and an empty role while keeping the drawer open', () => {
    const { window, details, summary, panel } = page();
    const featured = panel.querySelector('[data-tool-filter="featured"]');
    const composer = panel.querySelector('[data-tool-filter="composer"]');
    const featuredPanel = panel.querySelector('[data-tool-group="featured"]');
    const composerPanel = panel.querySelector('[data-tool-group="composer"]');
    summary.click();
    composer.querySelector('span').click();
    expect(composer.getAttribute('aria-pressed')).toBe('true');
    expect(featured.getAttribute('aria-pressed')).toBe('false');
    expect(featuredPanel.hidden).toBe(true);
    expect(composerPanel.hidden).toBe(false);
    expect(composerPanel.querySelector('a')).toBeNull();
    expect(window.location.href).toBe('about:blank');
    featured.dataset.toolFilter = 'unknown';
    featured.click();
    expect(composerPanel.hidden).toBe(false);
    featured.dataset.toolFilter = 'featured';
    featured.focus();
    featured.click(); // Native button activation also supplies the click for Enter or Space.
    expect(window.document.activeElement).toBe(featured);
    expect(featuredPanel.hidden).toBe(false);
    expect(composerPanel.hidden).toBe(true);
    expect(details.open).toBe(true);
  });

  it('delays fine-pointer hover, bridges the panel, and delays leaving', () => {
    vi.useFakeTimers();
    const { details, summary, link, panel, pointer, endExit } = page();
    pointer(summary, 'pointerover');
    vi.advanceTimersByTime(119);
    expect(details.open).toBe(false);
    vi.advanceTimersByTime(1);
    expect(details.open).toBe(true);
    pointer(summary, 'pointerout', panel);
    pointer(panel, 'pointerover', summary);
    pointer(panel, 'pointerout', link);
    pointer(link, 'pointerover', panel);
    vi.advanceTimersByTime(200);
    expect(details.open).toBe(true);
    pointer(link, 'pointerout');
    vi.advanceTimersByTime(179);
    expect(details.open).toBe(true);
    vi.advanceTimersByTime(1);
    expect(details.dataset.toolMotion).toBe('closing');
    vi.advanceTimersByTime(420); endExit();
    expect(details.open).toBe(false);
  });

  it('does not immediately reopen after click-close until the pointer leaves', () => {
    vi.useFakeTimers();
    const { details, summary, pointer, endExit } = page();
    pointer(summary, 'pointerover'); vi.advanceTimersByTime(120);
    summary.click();
    pointer(summary, 'pointerover'); vi.advanceTimersByTime(300);
    expect(details.dataset.toolMotion).toBe('closing');
    vi.advanceTimersByTime(120); endExit();
    expect(details.open).toBe(false);
    pointer(summary, 'pointerout'); pointer(summary, 'pointerover');
    vi.advanceTimersByTime(120);
    expect(details.open).toBe(true);
    summary.click(); summary.click();
    expect(details.open).toBe(true);
  });

  it.each([false, true])('keeps touch click-only even with fine media=%s', fine => {
    vi.useFakeTimers();
    const { details, summary, pointer, endExit } = page(fine);
    pointer(summary, 'pointerover', null, 'touch'); vi.advanceTimersByTime(300);
    expect(details.open).toBe(false);
    summary.click();
    expect(details.open).toBe(true);
    summary.click();
    vi.advanceTimersByTime(420); endExit();
    expect(details.open).toBe(false);
  });

  it('dismisses on outside pointer and Escape, restoring focus from hidden content', () => {
    const { window, details, summary, link, outside, pointer, endExit } = page();
    summary.click(); link.focus(); pointer(outside, 'pointerdown');
    expect(details.open).toBe(true); // Remains rendered throughout the exit.
    expect(details.querySelector('[data-tool-positioner]').hasAttribute('inert')).toBe(true);
    expect(summary.getAttribute('aria-expanded')).toBe('false');
    endExit();
    expect(details.open).toBe(false);
    expect(window.document.activeElement).toBe(summary);
    summary.click(); link.focus();
    link.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    endExit();
    expect(details.open).toBe(false);
    expect(window.document.activeElement).toBe(summary);
    expect(window.document.body.style.overflow).toBe('');
  });

  it('allows normal focus movement through links and closes when focus leaves', () => {
    vi.useFakeTimers();
    const { details, summary, link, outside, pointer, endExit } = page();
    summary.click(); link.focus(); pointer(link, 'pointerout');
    vi.advanceTimersByTime(180);
    expect(details.open).toBe(true);
    outside.focus();
    endExit();
    expect(details.open).toBe(false);
    expect(outside.ownerDocument.activeElement).toBe(outside);
  });

  it('allows leaving a pointer-focused item while retaining keyboard focus semantics', () => {
    vi.useFakeTimers();
    const { window, details, summary, link, pointer, endExit } = page();
    summary.click(); pointer(link, 'pointerdown'); link.focus();
    pointer(link, 'pointerout'); vi.advanceTimersByTime(180);
    expect(details.dataset.toolMotion).toBe('closing'); endExit();
    summary.click(); pointer(link, 'pointerdown'); link.focus();
    link.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    pointer(link, 'pointerout'); vi.advanceTimersByTime(180);
    expect(details.open).toBe(true);
    expect(details.dataset.toolMotion).not.toBe('closing');
  });

  it('enhances React disclosures mounted after the initial document script', () => {
    const { window } = page();
    const added = window.document.createElement('details');
    added.dataset.toolDisclosure = '';
    added.innerHTML = '<summary>New toolbox</summary><div data-tool-positioner><div data-tool-panel><a href="/tools/">All</a></div></div>';
    window.document.body.append(added);
    added.querySelector('summary').click();
    expect(added.open).toBe(true);
  });

  it('keeps exit links inert/hidden and ignores child transition ends, with a bounded fallback', () => {
    vi.useFakeTimers();
    const { window, details, summary, link, positioner } = page();
    summary.click(); summary.click();
    expect(positioner.hasAttribute('inert')).toBe(true);
    expect(positioner.getAttribute('aria-hidden')).toBe('true');
    link.dispatchEvent(Object.assign(new window.Event('transitionend', { bubbles: true }), { propertyName: 'mask-size' }));
    vi.advanceTimersByTime(420);
    expect(details.open).toBe(true);
    vi.advanceTimersByTime(60);
    expect(details.open).toBe(false);
    expect(details.hasAttribute('data-tool-motion')).toBe(false);
  });

  it('reverses an exit on click or renewed hover without a stale completion closing the new panel', () => {
    vi.useFakeTimers();
    const { details, summary, positioner, pointer, endExit } = page();
    summary.click(); summary.click(); vi.advanceTimersByTime(200);
    summary.click(); endExit(); vi.advanceTimersByTime(500);
    expect(details.open).toBe(true);
    expect(positioner.hasAttribute('inert')).toBe(false);
    expect(summary.getAttribute('aria-expanded')).toBe('true');
    pointer(summary, 'pointerout'); vi.advanceTimersByTime(180);
    expect(details.dataset.toolMotion).toBe('closing');
    pointer(summary, 'pointerover'); vi.advanceTimersByTime(120);
    endExit(); vi.advanceTimersByTime(500);
    expect(details.open).toBe(true);
    expect(details.hasAttribute('data-tool-motion')).toBe(false);
  });

  it('closes immediately with reduced motion, including a preference change mid-exit', () => {
    const { window, details, summary, motion } = page(true, true, true);
    summary.click(); summary.click();
    expect(details.open).toBe(false);
    motion.matches = false;
    summary.click(); summary.click();
    expect(details.dataset.toolMotion).toBe('closing');
    motion.matches = true; motion.dispatchEvent(new window.Event('change'));
    expect(details.open).toBe(false);
  });

  it('does not let a removed disclosure exit affect its remounted replacement', () => {
    vi.useFakeTimers();
    const { details, summary } = page();
    summary.click(); summary.click();
    const replacement = details.cloneNode(true);
    replacement.open = false;
    replacement.removeAttribute('data-tool-motion');
    details.replaceWith(replacement);
    replacement.querySelector('summary').click();
    vi.advanceTimersByTime(600);
    expect(replacement.open).toBe(true);
    expect(replacement.querySelector('[data-tool-positioner]').hasAttribute('inert')).toBe(false);
  });

  it('ignores a pending hover opening on an island that has been removed', () => {
    vi.useFakeTimers();
    const { details, summary, pointer } = page();
    pointer(summary, 'pointerover');
    const replacement = details.cloneNode(true);
    details.replaceWith(replacement);
    replacement.querySelector('summary').click();
    vi.advanceTimersByTime(700);
    expect(details.open).toBe(false);
    expect(replacement.open).toBe(true);
    expect(replacement.dataset.toolMotion).toBeUndefined();
  });

  it('retains native summary expansion and ordinary links without JavaScript', () => {
    const { details, summary, link } = page(false, false);
    summary.click();
    expect(details.open).toBe(true);
    expect(link.getAttribute('href')).toBe('/tools/example/');
    expect(details.querySelector('[data-tool-browse-all]').getAttribute('href')).toBe('/tools/');
    expect(details.querySelector('[role="menu"]')).toBeNull();
  });
});

function languagePage(scripted = true, reduced = true) {
  dom = new JSDOM(`<body><button id="before">Previous</button>
    <details data-language-menu>
      <summary data-language-trigger>EN</summary>
      <div data-language-panel>
        <a data-language-link data-language-choice href="/zh/tools/shared/">简体中文</a>
        <a data-language-link data-language-choice href="/tools/shared/" aria-current="true">English</a>
        <a data-language-region-link data-language-choice href="https://tool4furry.cn/en/tools/shared/">China site</a>
      </div>
    </details>
    <button id="after">Next</button>${scripted ? `<script>${source}</script>` : ''}</body>`, {
    url: 'https://tool4furry.com/tools/shared/',
    runScripts: scripted ? 'dangerously' : undefined,
    beforeParse(window) {
      const motion = Object.assign(new window.EventTarget(), { matches: reduced });
      window.matchMedia = () => motion;
    },
  });
  const { window } = dom;
  const { document } = window;
  const menu = document.querySelector('details');
  const summary = menu.querySelector('summary');
  const panel = menu.querySelector('[data-language-panel]');
  const links = [...panel.querySelectorAll('a')];
  const before = document.querySelector('#before');
  const after = document.querySelector('#after');
  const key = (value) => document.activeElement.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }),
  );
  return { window, document, menu, summary, panel, links, before, after, key };
}

describe('unified language menu enhancement', () => {
  it('keeps native disclosure and real locale and region links with scripts disabled', () => {
    const { menu, summary, links } = languagePage(false);
    summary.click();
    expect(menu.open).toBe(true);
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/zh/tools/shared/', '/tools/shared/', 'https://tool4furry.cn/en/tools/shared/',
    ]);
    expect(menu.querySelector('[role="menu"]')).toBeNull();
  });

  it('opens from either direction, cycles across languages and region, and restores focus on Escape', () => {
    const { document, menu, summary, links, key } = languagePage();
    const nestedEscape = vi.fn();
    document.addEventListener('keydown', nestedEscape, true);
    summary.focus();
    key('ArrowDown');
    expect(menu.open).toBe(true);
    expect(document.activeElement).toBe(links[0]);
    key('ArrowUp');
    expect(document.activeElement).toBe(links[2]);
    key('ArrowDown');
    expect(document.activeElement).toBe(links[0]);
    key('End');
    expect(document.activeElement).toBe(links[2]);
    key('Home');
    expect(document.activeElement).toBe(links[0]);
    key('Escape');
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(summary);
    expect(nestedEscape).not.toHaveBeenCalled();
    key('Escape');
    expect(nestedEscape).toHaveBeenCalledTimes(1);
    key('ArrowUp');
    expect(document.activeElement).toBe(links[2]);
  });

  it('closes when keyboard focus or pointer leaves and does not steal focus', () => {
    const { window, document, menu, summary, links, before, after } = languagePage();
    summary.click();
    links[0].focus();
    before.focus();
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(before);
    summary.click();
    after.dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(before);
  });

  it('dismisses a current-language selection without following the link and disables exits immediately', () => {
    vi.useFakeTimers();
    const { window, document, menu, summary, panel, links } = languagePage(true, false);
    summary.click();
    links[1].focus();
    const click = new window.MouseEvent('click', { bubbles: true, cancelable: true });
    links[1].dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(summary);
    expect(menu.open).toBe(true);
    expect(summary.getAttribute('aria-expanded')).toBe('false');
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(panel.getAttribute('aria-hidden')).toBe('true');
    summary.click();
    vi.advanceTimersByTime(150);
    expect(menu.open).toBe(true);
    expect(panel.hasAttribute('inert')).toBe(false);
    summary.click();
    vi.advanceTimersByTime(150);
    expect(menu.open).toBe(false);
  });
});
