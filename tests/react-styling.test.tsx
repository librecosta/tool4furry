import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { initCompiler } from 'sass-embedded';
import { act, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot, type Root } from 'react-dom/client';
import { afterAll, describe, expect, it } from 'vitest';
import WorkbenchShell from '../src/workbench/WorkbenchShell';
import { getLabMessages } from '../src/lab/messages';
import { setViewport } from './setup';

const source = (file: string) => readFileSync(resolve(file), 'utf8');
const compiler = initCompiler();
const compile = (file: string) => compiler.compile(file);
afterAll(() => compiler.dispose());
const ui = readdirSync('src/ui').filter(file => file.endsWith('.tsx')).map(file => 'src/ui/' + file);
const migrated = [...ui, 'src/workbench/WorkbenchShell.tsx', 'src/tools/ToolPageFrame.tsx',
  'src/tools/ToolRuntime.tsx', 'src/components/site/ToolboxDisclosure.tsx',
  'src/components/site/NavigationControls.tsx', 'src/components/site/LanguageMenu.tsx'];

describe('React native styling and cascade ownership', () => {
  it('compiles and resolves every public component class without StyleX base styling', () => {
    for (const file of migrated) {
      const text = source(file);
      expect(text, file).not.toContain('@stylexjs/stylex');
      expect(text, file).not.toContain('stylex.create');
      for (const [, alias, module] of text.matchAll(/import (\w+) from '([^']+\.module\.scss)'/g)) {
        const css = compile(resolve(dirname(file), module)).css;
        const classes = new Set([...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map(([, name]) => name));
        for (const [, name] of text.replace(/^import .*$/gm, '').matchAll(new RegExp('\\b' + alias + '\\.(\\w+)', 'g'))) {
          expect(classes.has(name), `${file}: ${alias}.${name}`).toBe(true);
        }
      }
    }
    // Both rendering mechanisms import the exact same navigation asset.
    for (const name of ['NavigationControls', 'ToolboxDisclosure']) {
      for (const extension of ['tsx', 'astro']) {
        expect(source(`src/components/site/${name}.${extension}`)).toContain(`'./${name}.module.scss'`);
      }
    }
  });

  it('orders native controls, component variants and tool overrides without a legacy bridge', () => {
    expect(compile('src/styles/global.scss').css).toContain('@layer reset, base, t4f-controls, t4f-ui, t4f-tools;');
    expect(compile('src/ui/controls.module.scss').css).toContain('@layer t4f-controls');
    expect(compile('src/ui/controls.module.scss').css).toContain('.invalid.invalid');
    expect(compile('src/ui/FileDropzone.module.scss').css).toContain('@layer t4f-ui');
    const pdf = compile('src/tools/pdf-merge/merge.styles.module.scss').css;
    expect(pdf).toContain('@layer t4f-tools');
    expect(pdf).toContain('repeat(3, minmax(0, 1fr))');
    expect(pdf).toContain('border-width: 0');
    expect(pdf).toContain('height: 44px');
    expect(compile('src/tools/ToolPageFrame.module.scss').css).toMatch(/\.canvasFrame\s*\{[^}]*z-index: 1;/);
    const button = source('src/ui/Button.tsx');
    expect(button).not.toMatch(/stylex|xstyle|legacy/i);
    expect(button).toContain('className');
    for (const name of ['Field', 'FileTaskList']) expect(source('src/ui/' + name + '.tsx')).not.toContain('.legacy');
  });

  it('styles Base UI portal states without a workspace ancestor', () => {
    const select = compile('src/ui/SelectField.module.scss').css;
    expect(select).toContain('[data-selected]');
    expect(select).toContain('[data-highlighted]');
    expect(select).toContain('[data-disabled]');
    expect(select).toContain('var(--anchor-width)');
    expect(select).toContain('var(--available-height)');
    for (const part of ['trigger', 'popup', 'item']) {
      expect(select).toMatch(new RegExp('\\.' + part + '\\s*\\{[^}]*border: 0;[^}]*outline: none;'));
    }
    expect(select).toContain('transition-duration: var(--t4f-duration-fast)');
    expect(select).toContain('transition-duration: 180ms');
    expect(select).toContain('prefers-reduced-motion: reduce');
    for (const name of ['SelectField', 'Tooltip', 'ConfirmDialog', 'FilePreviewDialog', 'Toast']) {
      const css = compile(`src/ui/${name}.module.scss`).css;
      expect(css).toContain('var(--t4f-surface-floating)');
      expect(css).toContain('var(--t4f-layer-');
      expect(css).not.toContain('[data-workbench]');
    }
    const motion = compile('src/styles/motion.module.scss').css;
    expect(motion).toContain('[data-starting-style]');
    expect(motion).toContain('[data-ending-style]');
    expect(motion).toContain('prefers-reduced-motion: reduce');
  });

  it('keeps ordinary controls filled and restores explicit boundaries in forced colors', () => {
    const css = compile('src/ui/controls.module.scss').css;
    const rule = (name: string) => css.match(new RegExp('\\.' + name + ' \\{([^}]*)\\}'))?.[1];
    expect(rule('button')).toContain('border-color: transparent');
    expect(rule('secondary')).toContain('background-color: var(--secondary-fill)');
    expect(rule('secondary')).toContain('--secondary-fill: var(--secondary-surface, var(--t4f-surface-muted))');
    expect(rule('card')).toContain('--secondary-surface: var(--t4f-secondary-on-panel)');
    expect(compile('src/workbench/form-tool-layout.module.scss').css).toMatch(/\.settingsPanel \{[^}]*--secondary-surface: var\(--t4f-secondary-on-panel\)/);
    expect(compile('src/ui/FilePreviewDialog.module.scss').css).toMatch(/\.popup \{[^}]*--field-surface: var\(--t4f-input-on-floating\)/);
    expect(rule('active')).toContain('background-color: var(--t4f-control-selected)');
    expect(rule('active')).not.toMatch(/border|outline|box-shadow|text-decoration/);
    expect(rule('input')).toContain('border-color: transparent');
    expect(css).toMatch(/\.input:where\(:focus\) \{[^}]*background-color: color-mix/);
    expect(css).toMatch(/\.input:where\(\[aria-invalid=true\]\) \{[^}]*background-color: var\(--t4f-danger-surface\)/);
    expect(css).toMatch(/@media \(forced-colors: active\)[\s\S]*\.input:where\(:focus-visible\) \{[^}]*outline-color: Highlight/);
    const picker = compile('src/ui/date-time/date-time.module.scss').css;
    expect(picker).toMatch(/\.popup\s*\{[^}]*--field-surface: var\(--t4f-input-on-floating\)/);
    expect(picker).toMatch(/\.partInput:where\(:focus\) \{[^}]*background-color: color-mix/);
    expect(picker).toContain('transition: background-color 420ms ease-out');
  });

  it('keeps the drop boundary and native internal scrollbars independent of base Button and document chrome', () => {
    const dropzone = compile('src/ui/FileDropzone.module.scss').css;
    expect(dropzone).toMatch(/\.zone \{[^}]*border-style: dashed;[^}]*border-width: 2px;[^}]*border-color: var\(--t4f-dropzone-border\)/);
    expect(dropzone.match(/\.dragging \{([^}]*)\}/)?.[1]).toContain('border-color: var(--t4f-accent)');
    expect(dropzone.match(/\.dragging \{([^}]*)\}/)?.[1]).not.toContain('outline');
    expect(dropzone).toMatch(/\.zone:where\(:focus-visible[^}]*outline-color: Highlight/);

    const global = compile('src/styles/global.scss').css;
    expect(global).toMatch(/html \{[^}]*scrollbar-width: none/);
    expect(global).toMatch(/:where\(body \*\) \{[^}]*scrollbar-color: var\(--t4f-scrollbar-thumb\) transparent/);
    expect(global).toMatch(/::\-webkit-scrollbar \{\s*width: 6px;\s*height: 6px;/);
    expect(global).toMatch(/::\-webkit-scrollbar-button \{\s*display: none;/);
    expect(global).toMatch(/::\-webkit-scrollbar-thumb:active \{[^}]*var\(--t4f-scrollbar-thumb-active\)/);
  });

  it('themes native text feedback while preserving authored editors and browser input affordances', () => {
    const css = compile('src/styles/global.scss').css;
    expect(css).toMatch(/:not\(\.cm-editor, \.cm-editor \*\)\)::selection \{[^}]*var\(--t4f-control-selected\)/);
    expect(css).toMatch(/::placeholder \{[^}]*color: var\(--t4f-placeholder\);[^}]*opacity: 1/);
    expect(css).toContain('caret-color: var(--t4f-accent)');
    expect(css).toMatch(/:-webkit-autofill\) \{[^}]*box-shadow: inset/);
    expect(css).toMatch(/forced-colors: active\)[\s\S]*:-webkit-autofill\) \{[^}]*box-shadow: none/);
    expect(css).toContain('::-webkit-resizer');
    expect(css).toContain('::file-selector-button');
    expect(css).not.toMatch(/::-webkit-(?:inner-spin-button|search-cancel-button|credentials-auto-fill-button)/);
    expect(compile('src/components/site/ToolsCatalog.module.scss').css).toMatch(/\.input::-webkit-search-cancel-button \{[^}]*display: none/);
  });

  it('hydrates a narrow Canvas without replacing the workspace or parameter draft', async () => {
    const resize = setViewport(true);
    const view = <WorkbenchShell mode="canvas" labels={getLabMessages('en')}
      right={<input aria-label="Parameter draft" defaultValue="source" />}>
      <input aria-label="Canvas state" defaultValue="kept" />
    </WorkbenchShell>;
    const host = document.createElement('div');
    host.innerHTML = renderToString(view);
    document.body.append(host);
    const canvas = host.querySelector('[data-canvas-viewport]');
    const main = host.querySelector('input');
    const errors: unknown[] = [];
    let root: Root | undefined;
    try {
      await act(async () => { root = hydrateRoot(host, view, { onRecoverableError: error => errors.push(error) }); });
      expect(errors).toEqual([]);
      expect(host.querySelector('[data-canvas-viewport]')).toBe(canvas);
      expect(host.querySelector('input[aria-label="Canvas state"]')).toBe(main);
      const opener = host.querySelector<HTMLButtonElement>('[aria-controls][aria-expanded]')!;
      expect(opener.getAttribute('aria-expanded')).toBe('false');
      fireEvent.click(opener);
      const draft = host.querySelector<HTMLInputElement>('input[aria-label="Parameter draft"]')!;
      expect(host.querySelector('[role="dialog"]')).toBeTruthy();
      draft.value = 'retained';
      act(() => resize(false));
      act(() => resize(true));
      expect(host.querySelectorAll('input[aria-label="Parameter draft"]')).toHaveLength(1);
      expect(host.querySelector('input[aria-label="Parameter draft"]')).toBe(draft);
      expect(draft.value).toBe('retained');
      const css = compile('src/workbench/WorkbenchShell.module.scss').css;
      expect(css).toContain('@media (max-width: 900px)');
      expect(css).toContain('height: 100dvh');
      expect(source('src/workbench/WorkbenchShell.tsx')).not.toContain('{compact &&');
    } finally {
      await act(async () => root?.unmount());
      host.remove();
    }
  });
});
