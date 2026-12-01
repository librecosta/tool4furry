// @vitest-environment node
import { compile } from 'sass-embedded';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('keeps image workbench style exports available to their actual consumers', () => {
  const css = compile('src/tools/image/image-workbench.module.scss').css;
  const classes = new Set([...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map(([, name]) => name));
  for (const file of [
    'image-converter/ImageConverter', 'image-converter/BatchDownload',
    'image-resize-crop/ParameterControls', 'image-resize-crop/SingleEditor',
    'image-resize-crop/ImageResizeCrop', 'image-resize-crop/BatchPanel',
    'image-compressor/ImageCompressor', 'image-watermark/ImageWatermark', 'image-watermark/WatermarkPreview',
    'comic-page-organizer/ComicPageOrganizer', 'comic-page-organizer/ExportSettings',
  ]) {
    const source = readFileSync(`src/tools/${file}.tsx`, 'utf8');
    expect(source).toContain("from '../image/image-workbench.module.scss'");
    for (const [, name] of source.matchAll(/\bimageStyles\.(\w+)/g)) {
      expect(classes.has(name), `${file}: imageStyles.${name}`).toBe(true);
    }
  }
});

it('keeps the existing Wide Form geometry and a single shared responsive recipe for file workspaces', () => {
  const shell = compile('src/workbench/WorkbenchShell.module.scss').css;
  const form = compile('src/workbench/form-tool-layout.module.scss').css;
  expect(shell).toMatch(/\.formWide\s*\{[^}]*max-width:\s*1400px/);
  expect(form).toMatch(/\.container\s*\{[^}]*max-width:\s*960px/);
  expect(form).toMatch(/\.columns\.columns\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) 350px/);
  expect(form).toMatch(/@media \(max-width: 1050px\)\s*\{\s*\.columns\.columns\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\)/);
  expect(form).toMatch(/\.expanded\s*\{\s*max-width:\s*none/);
  expect(form).toMatch(/\.actions\s*\{[^}]*grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)/);
  // Converter's separate import/result slots retain their original placement.
  expect(form).toMatch(/\.aside\.aside\s*\{[^}]*grid-column:\s*2;[^}]*grid-row:\s*1\s*\/\s*span 3/);
  expect(form).toMatch(/\.main\s*\{[^}]*grid-column:\s*1;[^}]*grid-row:\s*2/);
});

it('keeps the shared panel, header and selection visuals available without a Converter style bridge', () => {
  const form = compile('src/workbench/form-tool-layout.module.scss').css;
  const panel = form.match(/\.settingsPanel\s*\{([^}]*)\}/)?.[1];
  expect(panel).toMatch(/gap:\s*var\(--t4f-space-16\);/);
  expect(panel).toMatch(/padding:\s*var\(--t4f-space-16\);/);
  expect(panel).toMatch(/background-color:\s*var\(--t4f-surface-panel\);/);
  expect(panel).toMatch(/border-radius:\s*var\(--t4f-radius-lg\);/);
  expect(form).toMatch(/\.settingsTitle\s*\{[^}]*font-size:\s*18px;[^}]*font-weight:\s*600/);
  const selection = compile('src/ui/selection.module.scss').css;
  expect(selection).toMatch(/\.group\s*\{[^}]*padding:\s*var\(--t4f-space-4\);[^}]*background-color:\s*var\(--t4f-input-surface\)/);
  expect(selection).toMatch(/\.item\.buttonFeedback\s*\{[^}]*min-height:\s*var\(--selection-size, var\(--t4f-control-height-regular\)\);[^}]*background-color:\s*transparent/);
  expect(selection).toContain('prefers-reduced-motion: reduce');
  const converter = compile('src/tools/image-converter/converter.styles.module.scss').css;
  // No duplicate panel values or preprocessor-specific composition bridge remains.
  expect(converter).not.toContain('composes:');
  expect(converter).not.toMatch(/\.settings\s*\{[^}]*background/);
  for (const file of ['image-converter/ImageConverter', 'batch-file-renamer/BatchFileRenamer', 'zip-manager/ZipManager']) {
    const source = readFileSync(`src/tools/${file}.tsx`, 'utf8');
    expect(source).toContain("import form from '../../workbench/form-tool-layout.module.scss'");
    expect(source).toContain('form.settingsPanel');
    expect(source).toContain('form.settingsHeader');
    expect(source).toContain('form.settingsTitle');
  }
  const renamer = compile('src/tools/batch-file-renamer/renamer.module.scss').css;
  expect(renamer).toContain('container-type: inline-size');
  expect(renamer).toMatch(/\.numberFields\s*\{\s*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  expect(renamer).toMatch(/@container \(min-width: 600px\)[\s\S]*\.advanced\s*\{\s*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  expect(renamer).toMatch(/\.nameInput\s*\{[^}]*max-width:\s*100%/);
});
