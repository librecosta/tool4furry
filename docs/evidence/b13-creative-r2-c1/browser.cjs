// Run from the repository root with pnpm dev serving both regions.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createRequire } = require('node:module');
const { chromium, expect } = createRequire(path.resolve(process.env.PLAYWRIGHT_REQUIRE || 'package.json'))('@playwright/test');

const ids = ['standard', 'a1', 'a1c', 'a1p', 'r1', 'c1', 'h1', 'g1'];
const out = path.resolve('.local/qr-r2-c1');
const payload = 'https://example.com';
const longPayload = 'https://example.com/r2?code=' + '1234567890'.repeat(7) + '%20';
const base = '/src/tools/qr-code-generator';
const png = { format: 'png' };
const jpeg = { format: 'jpeg', quality: 0.7 };
const svg = { format: 'svg' };

function fixtures() {
  const sizes = [128, 159, 212, 318];
  const standard = ids.flatMap(style => [
    ...[png, svg, { ...jpeg, quality: 0.9 }].map(format => ({ style, name: 'default', content: payload, size: 513, ...format,
      checkProtection: format.format === 'png' })),
    { style, name: 'half', content: payload, size: 256, fromSize: 513, ...png },
    ...sizes.map(size => ({ style, name: 'long-v7', content: longPayload, version: 7, mask: 3, size, ...png,
      checkProtection: size === 318 })),
    { style, name: 'long-v7', content: longPayload, version: 7, mask: 3, size: 318, ...jpeg },
  ]);
  const variants = [
    { style: 'a1', name: 'circle', shape: 'circle' },
    { style: 'a1p', name: 'seed-42', seed: 42 },
    { style: 'g1', name: 'linear-symbol', paint: { space: 'symbol' } },
    { style: 'g1', name: 'radial-primitive', paint: { kind: 'radial', space: 'primitive', x: 0.5, y: 0.5, radius: 0.72 } },
    { style: 'g1', name: 'radial-symbol', paint: { kind: 'radial', space: 'symbol', x: 0.5, y: 0.5, radius: 0.72 } },
    { style: 'a1c', name: 'opacity-05', opacity: 0.05, scanFailure: true },
  ].flatMap(variant => [png, svg].map(format => ({ content: payload, size: 513, ...variant, ...format })));
  const adjusted = [png, svg, jpeg].map(format =>
    ({ style: 'a1c', name: 'larger-dots', scale: 0.7, opacity: 0.8, content: payload, size: 513, ...format }));
  const stress = [
    { style: 'c1', name: 'v40' }, { style: 'h1', name: 'v40' }, { style: 'h1', name: 'v40-max-radius', scale: 1.3 },
  ].map(variant => ({ content: longPayload, version: 40, mask: 7, size: 2048, ...variant, ...svg }));
  return [...standard, ...variants, ...adjusted, ...stress];
}

async function encodedCase(page, fixture) {
  return page.evaluate(async ({ root, sample }) => {
    const { createStyleSample } = await import(root + '/recipe/creative.ts');
    const { buildQrDesign, layoutArtwork, serializeArtwork } = await import(root + '/rendering/artwork.ts');
    const { ModuleKind } = await import(root + '/matrix/classification.ts');
    const { artworkBlob, verifyPreview } = await import(root + '/delivery/files.ts');
    const { verifyActualFile, withSvgCanvas } = await import(root + '/verification/file.ts');
    const signal = new AbortController().signal;
    const recipe = createStyleSample(sample.style);
    recipe.content = { kind: 'text', value: sample.content };
    if (sample.version) recipe.encoding = { ...recipe.encoding, version: sample.version, mask: sample.mask };
    if (sample.shape) recipe.body = { ...recipe.body, shape: sample.shape };
    if (sample.scale) recipe.body = { ...recipe.body, size: { kind: 'fixed', value: sample.scale } };
    if (sample.seed !== undefined) recipe.seed = sample.seed;
    if (sample.paint) recipe.appearance = { ...recipe.appearance, body: { ...recipe.appearance.body, ...sample.paint } };
    if (sample.paint?.kind === 'radial') delete recipe.appearance.body.angle;
    if (sample.opacity !== undefined) recipe.appearance = { ...recipe.appearance, opacity: sample.opacity };

    const start = performance.now();
    const design = buildQrDesign(recipe);
    const { artwork, matrix } = design;
    const { size, format, quality, fromSize } = sample;
    const layout = layoutArtwork(artwork, fromSize || size);
    const source = serializeArtwork(artwork, fromSize || size);
    const milliseconds = +(performance.now() - start).toFixed(2);
    const original = artworkBlob(source);
    let preview;
    if (sample.name === 'default' && format === 'png') {
      const workSize = 512;
      const rendered = artworkBlob(serializeArtwork(artwork, workSize));
      preview = { size: workSize, scan: 'pass' };
      try {
        await verifyPreview(design, rendered, workSize, signal);
      } catch (error) {
        if (error.code !== 'scanFailed') throw error;
        preview.scan = error.code;
      }
    }
    let protection;
    let overflowExample;
    if (sample.checkProtection) {
      const full = await withSvgCanvas(original, size, signal, async (_, ctx) => ctx.getImageData(0, 0, size, size));
      const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
      const funcs = doc.querySelector('g[shape-rendering]');
      funcs.remove();
      const onlyBody = artworkBlob(new XMLSerializer().serializeToString(doc));
      const isolated = await withSvgCanvas(onlyBody, size, signal, async (_, ctx) => ctx.getImageData(0, 0, size, size));
      const { matrixStart, modulePixels } = layout;
      const edge = matrixStart + matrix.size * modulePixels;
      const pixel = (image, x, y, tone) => {
        const at = (y * size + x) * 4;
        return image.data[at] === tone && image.data[at+1] === tone && image.data[at+2] === tone && image.data[at+3] === 255;
      };
      let protectedPixels = 0;
      let quietPixels = 0;
      let darkCenters = 0;
      let lightCenters = 0;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (x < matrixStart || x >= edge || y < matrixStart || y >= edge) {
            if (!pixel(full,x,y,255) || !pixel(isolated,x,y,255)) throw Error('quiet zone spill');
            quietPixels++;
            continue;
          }
          const row = Math.floor((y - matrixStart) / modulePixels);
          const col = Math.floor((x - matrixStart) / modulePixels);
          const k = row * matrix.size + col;
          if (matrix.kinds[k] !== ModuleKind.Data) {
            if (!pixel(full,x,y,matrix.cells[k] ? 0 : 255) || !pixel(isolated,x,y,255)) throw Error('functional coverage or spill');
            protectedPixels++;
          } else if (x === matrixStart + col * modulePixels + Math.floor(modulePixels / 2) &&
              y === matrixStart + row * modulePixels + Math.floor(modulePixels / 2)) {
            if (pixel(full,x,y,255) === Boolean(matrix.cells[k])) throw Error('incorrect Data center');
            if (matrix.cells[k]) darkCenters++;
            else lightCenters++;
          }
        }
      }
      protection = { protectedPixels, quietPixels, darkCenters, lightCenters };
      if (sample.name === 'default' && (sample.style === 'h1' || sample.style === 'c1')) {
        const body = doc.querySelector('g[clip-path]');
        body.removeAttribute('clip-path');
        const rawBody = artworkBlob(new XMLSerializer().serializeToString(doc));
        const capture = blob => withSvgCanvas(blob, size, signal, async canvas => canvas.toDataURL('image/png').split(',')[1]);
        overflowExample = { raw: await capture(rawBody), protected: await capture(onlyBody) };
      }
    }
    const rasterize = (blob, width, type, quality) => withSvgCanvas(blob, fromSize || size, signal, canvas => {
      let target = canvas;
      if (width !== canvas.width) {
        target = Object.assign(document.createElement('canvas'), { width, height: width });
        target.getContext('2d').drawImage(canvas, 0, 0, width, width);
      }
      return new Promise((resolve, reject) => target.toBlob(file => {
        if (target !== canvas) target.width = target.height = 0;
        if (file?.type === type) resolve(file);
        else reject(Error('encode ' + type));
      }, type, quality));
    });
    const file = format === 'svg' ? original : await rasterize(original, size, 'image/' + format, quality);
    let scan = 'pass';
    const spec = format === 'jpeg' ? { format, size, quality } : { format, size };
    try {
      await verifyActualFile(file, spec, source, design.payload, signal);
    } catch (error) {
      if (error.code !== 'scanFailed') throw error;
      scan = error.code;
    }
    if (sample.scanFailure && scan === 'pass') throw Error('negative scan fixture unexpectedly passed');
    const encode = async blob => new Uint8Array(await blob.arrayBuffer()).toBase64();
    return {
      bytes: await encode(file),
      renderedSvg: format === 'svg' ? await encode(await rasterize(original, size, 'image/png')) : undefined,
      scan, milliseconds, preview, protection, overflowExample, version: matrix.version, ecc: matrix.ecc, mask: matrix.mask,
      modulePixels: layout.modulePixels, primitives: artwork.primitiveCount, svgBytes: original.size,
      clipRuns: artwork.creative?.clip?.length ?? 0, expectedUtf8: design.payload.bytes.toHex(),
    };
  }, { root: base, sample: fixture });
}

async function saveEvidence(page, sample) {
  const { bytes, renderedSvg, overflowExample, ...result } = await encodedCase(page, sample);
  const extension = sample.format === 'jpeg' ? 'jpg' : sample.format;
  const id = [sample.style, sample.name, sample.size].join('-');
  const file = id + '.' + extension;
  if (overflowExample) {
    for (const [condition, encoded] of Object.entries(overflowExample)) {
      await fs.writeFile(path.join(out, sample.style + '-body-' + condition + '.png'), Buffer.from(encoded, 'base64'));
    }
  }
  const data = Buffer.from(bytes, 'base64');
  await fs.writeFile(path.join(out, file), data);
  let raster;
  if (renderedSvg) {
    raster = id + '-svg.png';
    await fs.writeFile(path.join(out, raster), Buffer.from(renderedSvg, 'base64'));
  }
  return { ...sample, ...result, file, raster, fileBytes: data.length };
}

async function choose(page, label, name) {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await page.getByRole('option', { name }).click();
}

async function download(page, button, filename) {
  const [item] = await Promise.all([page.waitForEvent('download'), button.click()]);
  await item.saveAs(path.join(out, filename));
  return item.suggestedFilename();
}

async function workspace(browser, cn) {
  const theme = cn ? 'dark' : 'light';
  const label = (zh, en) => cn ? zh : en;
  const page = await browser.newPage({ viewport: { width: cn ? 1280 : 390, height: cn ? 1000 : 844 },
    colorScheme: theme, deviceScaleFactor: 1, isMobile: !cn, hasTouch: !cn, reducedMotion: 'reduce', acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(theme => localStorage.setItem('t4f.appearance', theme), theme);
  await page.goto('http://127.0.0.1:' + (cn ? 4321 : 4322) + '/tools/qr-code-generator/');
  await expect(page.locator('[data-qr-preview-state="passed"]')).toBeVisible({ timeout: 45_000 });
  assert.equal(await page.locator('html').getAttribute('data-appearance'), theme);
  const style = label('样式', 'Style');
  const ecc = label('容错等级', 'Error correction');
  const verify = page.getByRole('button', { name: label('验证文件', 'Verify file'), exact: true });
  const save = page.getByRole('button', { name: label('下载文件', 'Download file'), exact: true });
  await choose(page, style, /^G1 /);
  assert.equal(await page.getByRole('combobox', { name: ecc, exact: true }).innerText(), 'H');
  await choose(page, ecc, 'Q');
  await choose(page, style, /^A1P /);
  assert.equal(await page.getByRole('combobox', { name: ecc, exact: true }).innerText(), 'Q');
  await page.getByText(label('几何与材料', 'Geometry and paint'), { exact: true }).click();
  const strategy = label('尺寸策略', 'Size strategy');
  const seed = page.getByRole('textbox', { name: label('随机种子', 'Seed'), exact: true });
  await choose(page, strategy, label('固定', 'Fixed'));
  await expect(seed).toHaveCount(0);
  await choose(page, strategy, label('随机区间', 'Seeded range'));
  await expect(seed).toBeVisible();
  const source = page.locator('[data-qr-foundation] img').first();
  const oldUrl = await source.getAttribute('src');
  await seed.fill('42');
  await page.getByRole('button', { name: label('换一个种子', 'New seed') }).click();
  await expect(seed).not.toHaveValue('42');
  await expect(source).not.toHaveAttribute('src', oldUrl);
  await choose(page, style, /^A1C /);
  const opacity = page.getByRole('slider', { name: label('主体不透明度', 'Body opacity') });
  await opacity.press('Home');
  await expect(opacity).toHaveAttribute('aria-valuenow', '5');
  await verify.click();
  await expect(page.locator('[data-qr-file-state="failed"]')).toHaveCount(1, { timeout: 15_000 });
  await expect(save).toHaveCount(0);
  await expect(page.locator('[data-qr-style="a1c"] img')).toBeVisible();

  await choose(page, style, /^G1 /);
  await choose(page, ecc, 'H');
  await choose(page, label('渐变空间', 'Gradient space'), label('整张二维码', 'Whole symbol'));
  await choose(page, label('填充材料', 'Fill material'), label('径向渐变', 'Radial gradient'));
  await choose(page, label('文件格式', 'File format'), 'SVG');
  await verify.click();
  await expect(save).toBeEnabled({ timeout: 15_000 });
  const id = cn ? 'cn' : 'global';
  const file = id + '-download.svg';
  const raster = id + '-download.png';
  const name = await download(page, save, file);
  assert.match(name, /^qr-\d{8}-\d{6}-\d{3}(?:-\d+)?\.svg$/);
  const contents = await fs.readFile(path.join(out, file), 'utf8');
  const pixels = await page.evaluate(async ({ uri, contents }) => {
    const { withSvgCanvas } = await import(uri + '/verification/file.ts');
    return withSvgCanvas(new Blob([contents], { type: 'image/svg+xml' }), 512, new AbortController().signal,
      async canvas => canvas.toDataURL('image/png').split(',')[1]);
  }, { uri: base, contents });
  await fs.writeFile(path.join(out, raster), Buffer.from(pixels, 'base64'));
  await page.locator('[data-qr-foundation]').screenshot({ path: path.join(out, cn ? 'cn-dark.png' : 'global-light.png') });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await choose(page, style, /^C1 /);
  await expect(save).toHaveCount(0);
  assert.deepEqual(errors, []);
  return { page, downloaded: { region: id, name, file, raster, size: 512, content: payload, fileBytes: Buffer.byteLength(contents) } };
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
  for (const id of ids.slice(1)) {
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
  assert(lab.results.every(result => result.scans.length === 6 && result.scans[0].status === 'pass'));
  await download(page, page.getByRole('button', { name: 'Download selected PNG' }), 'lab.png');
}

(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const cn = await workspace(browser, true);
    const global = await workspace(browser, false);
    const cases = [];
    for (const sample of fixtures()) {
      const result = await saveEvidence(cn.page, sample);
      cases.push(result);
      console.log(result.file, result.scan, result.svgBytes);
    }
    await reference(browser);
    await labRegression(global.page);
    const downloads = [cn.downloaded, global.downloaded];
    await fs.writeFile(path.join(out, 'cases.json'), JSON.stringify({ chromium: browser.version(), cases, downloads }, null, 2) + '\n');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
