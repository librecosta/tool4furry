// Run from the repository root with both regional DEV services running.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createRequire } = require('node:module');
const { chromium, expect } = createRequire(path.resolve(process.env.PLAYWRIGHT_REQUIRE || 'package.json'))('@playwright/test');

const out = path.resolve('.local/qr-r2-c2');
const base = '/src/tools/qr-code-generator';
const contents = 'https://example.com';
const longer = ' https://example.com/雪/🦊?sample=' + '0123456789'.repeat(8) + '%20 ';
const styles = ['standard', 'a1', 'a1c', 'a1p', 'r1', 'c1', 'h1', 'g1'];
const ids = ['standard-square', 'square', 'soft', 'cut', 'ring', 'dsj', 'pixel', 'planet',
  'dsj-soft', 'twin', 'bracket', 'stamp', 'bullseye', 'orbit'];
const formats = ['png', 'svg', 'jpeg'];

function fixtures() {
  const catalog = ids.flatMap(finder => [
    ...formats.map(format => ({ group: 'finder', style: 'a1', finder, format, size: 513, protection: format === 'png' })),
    ...['min', 'max'].map(endpoint => ({ group: endpoint, style: 'a1', finder, format: 'png', size: 384, endpoint, protection: true })),
    { group: 'small', style: 'a1', finder, format: 'png', size: 128, protection: true },
    { group: 'v14', style: 'a1', finder, format: 'jpeg', size: 640, quality: 0.7, version: 14, mask: 5, content: longer },
  ]);
  const complete = styles.flatMap(style => formats.map(format => ({ group: 'preset', style, format, size: 513 })));
  const stresses = ['planet', 'bullseye', 'orbit'].flatMap(finder => [
    { group: 'v40-max', style: 'h1', finder, format: 'svg', size: 2048, version: 40, mask: 7, endpoint: 'max', protection: true, content: longer },
    { group: 'v40', style: 'a1', finder, format: 'png', size: 768, version: 40, mask: 0, protection: true, content: longer },
  ]);
  return [...catalog, ...complete, ...stresses, { group: 'boosted', style: 'a1c', format: 'png', size: 513, boost: true }];
}

async function sampleFile(page, sample) {
  const { bytes, rendered, ...result } = await page.evaluate(async ({ base, sample, contents }) => {
    const { createStyleSample } = await import(base + '/recipe/creative.ts');
    const { finderRegistry } = await import(base + '/finders/catalog.ts');
    const { layoutArtwork, serializeArtwork, buildQrDesign } = await import(base + '/rendering/artwork.ts');
    const { ModuleKind, finderOrigins } = await import(base + '/matrix/classification.ts');
    const { artworkBlob, verifyPreview } = await import(base + '/delivery/files.ts');
    const { verifyActualFile, withSvgCanvas } = await import(base + '/verification/file.ts');

    const start = performance.now();
    const { size, format, version, mask } = sample;
    const quality = format === 'jpeg' ? sample.quality ?? 0.9 : undefined;
    const signal = new AbortController().signal;
    const recipe = createStyleSample(sample.style);
    const content = sample.content ?? contents;
    recipe.content = { kind: 'text', value: content };
    if (version) recipe.encoding = { ...recipe.encoding, version, mask };
    if (sample.finder) {
      const definition = finderRegistry[sample.finder];
      recipe.finder = sample.endpoint ? { ...definition.defaults, params: Object.fromEntries(
        Object.entries(definition.controls).map(([key, value]) => [key, value[sample.endpoint]]),
      ) } : definition.defaults;
    }
    if (sample.boost) {
      recipe.appearance = { ...recipe.appearance, opacity: 0.8 };
      recipe.body = { ...recipe.body, size: { kind: 'fixed', value: 0.7 } };
    }
    const design = buildQrDesign(recipe);
    const { artwork, matrix, payload } = design;
    const source = serializeArtwork(artwork, size);
    const elapsed = +(performance.now() - start).toFixed(2);
    const svg = artworkBlob(source);
    const probe = async operation => {
      try {
        await operation();
        return 'pass';
      } catch (error) {
        if (error.code !== 'scanFailed') throw error;
        return error.code;
      }
    };
    const raster = (blob, type = 'png', quality) => withSvgCanvas(blob, size, signal, canvas =>
      new Promise((resolve, reject) => canvas.toBlob(file =>
        file?.type === 'image/' + type ? resolve(file) : reject(Error('encode ' + type)), 'image/' + type, quality)));
    const actual = format === 'svg' ? svg : await raster(svg, format, quality);
    const previewSize = 512;
    const preview = (sample.group === 'finder' || sample.group === 'preset') && format === 'png'
      ? await probe(() => verifyPreview(design, artworkBlob(serializeArtwork(artwork, previewSize)), previewSize, signal))
      : undefined;
    const scan = await probe(() => verifyActualFile(actual, { format, size, quality }, source, payload, signal));
    const { matrixStart, modulePixels } = layoutArtwork(artwork, size);

    let protection;
    if (sample.protection) {
      const pixels = blob => withSvgCanvas(blob, size, signal, async (_, ctx) => ctx.getImageData(0, 0, size, size).data);
      const full = await pixels(svg);
      const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
      const layer = doc.documentElement.lastElementChild;
      assertShape(layer, artwork.finders ? 'fill' : 'shape-rendering');
      const withoutFinder = artwork.finders ? await (async () => {
        layer.remove();
        return pixels(artworkBlob(new XMLSerializer().serializeToString(doc)));
      })() : undefined;
      function assertShape(element, attribute) {
        if (!element?.hasAttribute(attribute)) throw Error('unexpected finder or grid layer');
      }
      const edge = matrixStart + matrix.size * modulePixels;
      const toneAt = (index, level) => full[index] === level && full[index + 1] === level &&
        full[index + 2] === level && full[index + 3] === 255;
      const regions = finderOrigins(matrix.size);
      const finderInkPixels = [0, 0, 0];
      let quiet = 0;
      let protectedPixels = 0;
      let adjacentDataPixels = 0;
      for (let y = 0, index = 0; y < size; y++) {
        for (let x = 0; x < size; x++, index += 4) {
          const outside = x < matrixStart || x >= edge || y < matrixStart || y >= edge;
          if (outside) {
            if (!toneAt(index, 255)) throw Error('quiet zone spill at ' + x + ', ' + y + ' for ' + recipe.finder.id + ' with ' + Array.from(full.slice(index, index + 4)));
            quiet++;
          } else {
            const row = Math.floor((y - matrixStart) / modulePixels);
            const col = Math.floor((x - matrixStart) / modulePixels);
            const cell = row * matrix.size + col;
            if (matrix.kinds[cell] === ModuleKind.Finder && withoutFinder) {
              const slot = regions.findIndex(([r, c]) => row >= r && row < r + 7 && col >= c && col < c + 7);
              if (!toneAt(index, 255)) finderInkPixels[slot]++;
              continue;
            }
            if (matrix.kinds[cell] !== ModuleKind.Data) {
              if (!toneAt(index, matrix.cells[cell] ? 0 : 255)) throw Error('functional module changed');
              protectedPixels++;
            }
            if (!withoutFinder) continue;
            for (let channel = 0; channel < 4; channel++) {
              if (full[index + channel] !== withoutFinder[index + channel]) throw Error('Finder changed a pixel beyond its 7×7 region');
            }
            if (matrix.kinds[cell] === ModuleKind.Data && regions.some(([r, c]) =>
              row >= r - 3 && row < r + 10 && col >= c - 3 && col < c + 10)) adjacentDataPixels++;
          }
        }
      }
      if (withoutFinder && (!finderInkPixels.every(count => count > 0))) {
        throw Error('inconsistent locator ink at one of the three origins');
      }
      protection = { quiet, protectedPixels, adjacentDataPixels, finderInkPixels };
    }

    const encode = async blob => new Uint8Array(await blob.arrayBuffer()).toBase64();
    return {
      bytes: await encode(actual), rendered: format === 'svg' ? await encode(await raster(svg)) : undefined,
      finder: recipe.finder.id, params: recipe.finder.params, content, size, format, quality, scan, preview, previewSize: preview ? previewSize : undefined,
      version: matrix.version, mask: matrix.mask, ecc: matrix.ecc, modulePixels,
      utf8: payload.bytes.toHex(), protection, primitives: artwork.primitiveCount, svgBytes: svg.size, elapsed,
    };
  }, { base, sample, contents });

  const tag = sample.group + '-' + (sample.finder ?? sample.style);
  const file = tag + '.' + (sample.format === 'jpeg' ? 'jpg' : sample.format);
  const contentsBytes = Buffer.from(bytes, 'base64');
  await fs.writeFile(path.join(out, file), contentsBytes);
  const raster = rendered ? tag + '-svg.png' : undefined;
  if (raster) await fs.writeFile(path.join(out, raster), Buffer.from(rendered, 'base64'));
  return { group: sample.group, style: sample.style, file, raster, fileBytes: contentsBytes.length, ...result };
}

async function select(page, label, name) {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await page.getByRole('option', { name, exact: typeof name === 'string' }).click();
}

async function download(page, button, file) {
  const [item] = await Promise.all([page.waitForEvent('download'), button.click()]);
  await item.saveAs(path.join(out, file));
  return item.suggestedFilename();
}

async function workspace(browser, cn) {
  const theme = cn ? 'dark' : 'light';
  const locale = (zh, en) => cn ? zh : en;
  const page = await browser.newPage({ viewport: { width: cn ? 1280 : 390, height: cn ? 1000 : 844 },
    colorScheme: theme, deviceScaleFactor: 1, isMobile: !cn, hasTouch: !cn, reducedMotion: 'reduce', acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(theme => localStorage.setItem('t4f.appearance', theme), theme);
  await page.goto('http://127.0.0.1:' + (cn ? 4321 : 4322) + '/tools/qr-code-generator/');
  await expect(page.locator('[data-qr-preview-state="passed"]')).toBeVisible({ timeout: 45000 });
  await expect(page.locator('html')).toHaveAttribute('data-appearance', theme);
  const tool = page.locator('[data-qr-foundation]');
  const style = locale('样式', 'Style');
  const ecc = locale('容错等级', 'Error correction');
  const setStyle = pattern => select(page, style, pattern);
  const verify = page.getByRole('button', { name: locale('验证文件', 'Verify file'), exact: true });
  const save = page.getByRole('button', { name: locale('下载文件', 'Download file'), exact: true });
  const details = tool.locator('[data-qr-finder]');
  const pick = name => details.getByRole('button', { name, exact: true }).click();
  await expect(details).toHaveAttribute('data-qr-finder', 'standard-square');
  await expect(tool.locator('summary')).not.toContainText(/restore|恢复旧版/i);

  await select(page, ecc, 'Q');
  await setStyle(/^A1P /);
  await expect(details).toHaveAttribute('data-qr-finder', 'planet');
  assert.equal(await page.getByRole('combobox', { name: ecc, exact: true }).innerText(), 'Q');
  await details.locator('summary').click();
  const gallery = details.getByRole('group', { name: locale('定位图案', 'Finder patterns'), exact: true });
  const buttons = gallery.getByRole('button');
  await expect(buttons).toHaveCount(14);
  await expect(gallery).toHaveCSS('display', 'grid');
  await expect(buttons.first()).toHaveCSS('border-top-width', '0px');
  assert(await details.locator('img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth === 64)));
  const radius = details.getByRole('slider', { name: locale('轨道半径', 'Orbit radius'), exact: true });
  await radius.press('End');
  await expect(radius).toHaveAttribute('aria-valuenow', '3.2');
  const ink = details.getByLabel(locale('定位颜色', 'Finder color'), { exact: true });
  await ink.fill('#125678');
  await expect(ink).toHaveValue('#125678');
  await pick(locale('重置定位图案', 'Reset finder'));
  await expect(radius).toHaveAttribute('aria-valuenow', '3');
  await expect(ink).toHaveValue('#000000');

  await setStyle(/^A1 · /);
  await expect(details).toHaveAttribute('data-qr-finder', 'square');
  await pick(locale('靶心（实验）', 'Bullseye (experimental)'));
  await expect(details).toHaveAttribute('data-qr-finder', 'bullseye');
  await verify.click();
  await expect(page.locator('[data-qr-file-state="failed"]')).toHaveCount(1, { timeout: 20000 });
  await expect(save).toHaveCount(0);
  await expect(tool.locator('img').first()).toBeVisible();
  await pick(locale('柔角', 'Soft'));
  await expect(details).toHaveAttribute('data-qr-finder', 'soft');
  const region = cn ? 'cn' : 'global';
  const downloads = [];
  if (cn) {
    await verify.click();
    await expect(save).toBeEnabled({ timeout: 20000 });
    const file = 'cn-verified-png.png';
    const name = await download(page, save, file);
    assert.match(name, /^qr-\d{8}-\d{6}-\d{3}(?:-\d+)?\.png$/);
    downloads.push({ region, name, file, finder: 'soft', content: contents, size: 512, format: 'png',
      fileBytes: (await fs.stat(path.join(out, file))).size });
  }
  const format = cn ? 'svg' : 'jpeg';
  await select(page, locale('文件格式', 'File format'), format.toUpperCase());
  await verify.click();
  await expect(save).toBeEnabled({ timeout: 20000 });
  const file = region + '-verified.' + (cn ? 'svg' : 'jpg');
  const name = await download(page, save, file);
  assert.match(name, /^qr-\d{8}-\d{6}-\d{3}(?:-\d+)?\.(svg|jpg)$/);
  let raster;
  if (cn) {
    raster = region + '-verified.png';
    const svg = await fs.readFile(path.join(out, file), 'utf8');
    const png = await page.evaluate(async ({ base, svg }) => {
      const { withSvgCanvas } = await import(base + '/verification/file.ts');
      return withSvgCanvas(new Blob([svg], { type: 'image/svg+xml' }), 512, new AbortController().signal,
        async canvas => canvas.toDataURL('image/png').split(',')[1]);
    }, { base, svg });
    await fs.writeFile(path.join(out, raster), Buffer.from(png, 'base64'));
  }
  await tool.screenshot({ path: path.join(out, cn ? 'cn-dark.png' : 'global-light.png') });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await pick(locale('切角', 'Cut'));
  await expect(save).toHaveCount(0);
  assert.deepEqual(errors, []);
  await page.close();
  downloads.push({ region, name, file, raster, finder: 'soft', content: contents, size: 512, format,
    fileBytes: (await fs.stat(path.join(out, file))).size });
  return downloads;
}

async function reference(browser) {
  const root = path.resolve(process.env.LIUBAI_ROOT, 'dist');
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, acceptDownloads: true });
  await page.route('http://liubai-qr.local/**', async route => {
    const relative = decodeURIComponent(new URL(route.request().url()).pathname).slice(1) || 'index.html';
    const file = path.resolve(root, relative);
    assert(file.startsWith(root + path.sep));
    const types = { '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png' };
    try {
      await route.fulfill({ body: await fs.readFile(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
    } catch {
      await route.fulfill({ status: 404 });
    }
  });
  await page.goto('http://liubai-qr.local/');
  await expect(page.locator('.style-card')).toHaveCount(10);
  for (const id of styles.slice(1)) {
    const card = page.locator('.style-card').filter({ has: page.locator('.style-code', { hasText: new RegExp('^' + id + '$', 'i') }) });
    await card.click();
    await download(page, page.getByRole('button', { name: 'PNG', exact: true }), 'reference-' + id + '.png');
  }
  await page.close();
}

async function labRegression(page) {
  await page.goto('http://127.0.0.1:4322/lab/image-fusion');
  await expect(page.locator('[data-image-fusion-lab]')).toBeVisible({ timeout: 35_000 });
  await page.getByRole('button', { name: 'Run all three methods' }).click();
  await download(page, page.getByRole('button', { name: 'Results JSON' }), 'lab.json');
  const lab = JSON.parse(await fs.readFile(path.join(out, 'lab.json'), 'utf8'));
  assert.equal(lab.results.length, 3);
  assert(lab.results.every(result => result.scans.length === 6 && result.scans.every(scan => scan.status === 'pass')));
  await download(page, page.getByRole('button', { name: 'Download selected PNG' }), 'lab.png');
}

(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ acceptDownloads: true });
    await page.goto('http://127.0.0.1:4321/tools/qr-code-generator/');
    await expect(page.locator('[data-qr-preview-state="passed"]')).toBeVisible({ timeout: 45000 });
    const cases = [];
    for (const sample of fixtures()) {
      const result = await sampleFile(page, sample);
      cases.push(result);
      console.log(result.file, result.scan, result.svgBytes);
    }
    const parameters = await page.evaluate(async base => {
      const { finderRegistry, finderIds } = await import(base + '/finders/catalog.ts');
      return Object.fromEntries(finderIds.map(id => [id, {
        status: finderRegistry[id].status, revision: finderRegistry[id].revision,
        controls: finderRegistry[id].controls,
      }]));
    }, base);
    await fs.writeFile(path.join(out, 'cases.json'), JSON.stringify({ chromium: browser.version(), cases, parameters }, null, 2) + '\n');
    await reference(browser);
    await labRegression(page);
    const downloads = [...await workspace(browser, true), ...await workspace(browser, false)];
    await fs.writeFile(path.join(out, 'downloads.json'), JSON.stringify(downloads, null, 2) + '\n');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
