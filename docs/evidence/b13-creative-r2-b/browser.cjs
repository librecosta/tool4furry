// Run with pnpm dev active. PLAYWRIGHT_REQUIRE can point to a QA workspace package.json.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createRequire } = require('node:module');
const { chromium, expect } = createRequire(path.resolve(process.env.PLAYWRIGHT_REQUIRE || 'package.json'))('@playwright/test');
const out = path.resolve('.local/qr-r2-b/browser');
const records = [];
const names = new Set();
const unicode = ' https://example.test/雪?q=🦊%20\r\nA\rB\nC ';

async function select(page, label, value) {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: value, exact: true }).click();
}

async function saveDownload(page, button) {
  const next = page.waitForEvent('download');
  await page.getByRole('button', { name: button, exact: true }).click();
  const file = await next;
  return { name: file.suggestedFilename(), bytes: await fs.readFile(await file.path()) };
}

async function capture(page, record, bytes) {
  const extension = record.format === 'jpeg' ? 'jpg' : record.format;
  const file = record.id + '.' + extension;
  await fs.writeFile(path.join(out, file), bytes);
  let raster;
  if (record.format === 'svg') {
    raster = record.id + '-from-svg.png';
    const encoded = await page.evaluate(async ({ source, size }) => {
      const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
      if (root.localName !== 'svg' || root.getAttribute('viewBox') !== `0 0 ${size} ${size}`) throw Error('Invalid SVG');
      const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }));
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (image.naturalWidth !== size || image.naturalHeight !== size) throw Error('Wrong SVG dimensions');
        const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
        canvas.getContext('2d').drawImage(image, 0, 0);
        return canvas.toDataURL('image/png').split(',')[1];
      } finally {
        URL.revokeObjectURL(url);
      }
    }, { source: bytes.toString('utf8'), size: record.size });
    await fs.writeFile(path.join(out, raster), Buffer.from(encoded, 'base64'));
  }
  records.push({ ...record, file, raster, bytes: bytes.length, expectedUtf8: Buffer.from(record.content).toString('hex') });
}

async function workspace(browser, cn) {
  const id = cn ? 'cn-dark' : 'global-light';
  const width = cn ? 1280 : 390;
  const theme = cn ? 'dark' : 'light';
  const page = await browser.newPage({ viewport: { width, height: cn ? 1000 : 844 }, colorScheme: theme,
    deviceScaleFactor: 1, isMobile: !cn, hasTouch: !cn, reducedMotion: 'reduce', acceptDownloads: true });
  const label = (zh, en) => cn ? zh : en;
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(theme => localStorage.setItem('t4f.appearance', theme), theme);
  await page.goto(`http://127.0.0.1:${cn ? 4321 : 4322}/tools/qr-code-generator/`);
  await expect(page.locator('[data-qr-preview-state="passed"]')).toBeVisible({ timeout: 45_000 });
  assert.equal(await page.locator('html').getAttribute('data-appearance'), theme);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  const text = page.getByRole('textbox', { name: label('文本或网址', 'Text or URL') });
  const sizeField = page.getByRole('textbox', { name: label('输出尺寸 (px)', 'Output size (px)') });
  const verifyName = label('验证文件', 'Verify file');
  const downloadName = label('下载文件', 'Download file');
  await text.evaluate((input, value) => {
    input.focus();
    input.select();
    const clipboard = new DataTransfer();
    clipboard.setData('text/plain', value);
    input.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: clipboard }));
  }, unicode);
  await expect(text).toHaveValue(unicode.replace(/\r\n?|\n/g, ' '));
  await select(page, label('容错等级', 'Error correction'), 'Q');
  await sizeField.fill('513');
  for (const format of ['png', 'svg', 'jpeg']) {
    await select(page, label('文件格式', 'File format'), format.toUpperCase());
    await expect(page.getByRole('button', { name: downloadName })).toHaveCount(0);
    await page.getByRole('button', { name: verifyName }).click();
    await expect(page.locator('[data-qr-file-state="passed"]')).toBeVisible({ timeout: 20_000 });
    const file = await saveDownload(page, downloadName);
    assert.match(file.name, /^qr-\d{8}-\d{6}-\d{3}(?:-\d+)?\.(?:png|svg|jpg)$/);
    assert(!names.has(file.name));
    names.add(file.name);
    await capture(page, { id: `${id}-${format}`, size: 513, format, content: unicode, downloadedName: file.name }, file.bytes);
  }
  await page.locator('[data-qr-foundation]').screenshot({ path: path.join(out, id + '.png') });
  await page.getByRole('textbox', { name: label('JPEG 质量 (%)', 'JPEG quality (%)') }).fill('65');
  await expect(page.getByRole('button', { name: downloadName })).toHaveCount(0);
  await sizeField.fill('127');
  await expect(page.getByRole('button', { name: verifyName })).toBeDisabled();
  await sizeField.fill('515');
  await expect(page.getByRole('button', { name: verifyName })).toBeEnabled();
  if (cn) {
    const workerUrl = /qr-scan\.worker\.ts/;
    await page.route(workerUrl, route => route.abort());
    await page.getByRole('button', { name: verifyName }).click();
    await expect(page.locator('[data-qr-file-state="failed"]')).toHaveCount(1, { timeout: 12_000 });
    await expect(page.getByRole('button', { name: downloadName })).toHaveCount(0);
    await page.unroute(workerUrl);
    await text.fill('https://example.com/recovered');
    await expect(page.locator('[data-qr-preview-state="passed"]')).toBeVisible();
    await page.getByRole('button', { name: verifyName }).click();
    await expect(page.locator('[data-qr-file-state="passed"]')).toBeVisible();
  }
  assert.deepEqual(errors, []);
  return page;
}

async function matrixFiles(page) {
  const versionCases = [
    [1, 'L', 0, 129], [2, 'M', 1, 129], [6, 'Q', 2, 129], [7, 'H', 3, 129],
    [14, 'L', 4, 162], [32, 'Q', 6, 307], [40, 'H', 7, 371], [7, 'M', 5, 2048],
  ];
  for (const [version, ecc, mask, size] of versionCases) {
    for (const format of ['png', 'svg', 'jpeg']) {
      const content = 'QR R2-B A1';
      const fixture = { version, ecc, mask, size, format, content };
      const file = await page.evaluate(async ({ version, ecc, mask, size, format, content }) => {
        const base = '/src/tools/qr-code-generator';
        const { createStandardRecipe } = await import(base + '/recipe/creative.ts');
        const { buildQrDesign } = await import(base + '/rendering/artwork.ts');
        const { createVerifiedFile } = await import(base + '/delivery/files.ts');
        const recipe = createStandardRecipe(content, ecc);
        const design = buildQrDesign({ ...recipe, encoding: { ...recipe.encoding, version, mask } });
        const spec = format === 'jpeg' ? { format, size, quality: 0.92 } : { format, size };
        const file = await createVerifiedFile(design, { artwork: design.artwork, spec }, new AbortController().signal);
        return { mime: file.blob.type, data: Array.from(new Uint8Array(await file.blob.arrayBuffer())),
          version: design.matrix.version, mask: design.matrix.mask };
      }, fixture);
      assert.deepEqual([file.version, file.mask], [version, mask]);
      assert.equal(file.mime, format === 'svg' ? 'image/svg+xml' : 'image/' + format);
      await capture(page, { id: `v${version}-${size}-${format}`, ...fixture, mime: file.mime }, Buffer.from(file.data));
    }
  }
}

async function labRegression(page) {
  await page.goto('http://127.0.0.1:4322/lab/image-fusion');
  await expect(page.locator('[data-image-fusion-lab]')).toBeVisible({ timeout: 35_000 });
  await page.getByRole('button', { name: 'Run all three methods' }).click();
  const report = page.getByRole('button', { name: 'Results JSON' });
  await expect(report).toBeEnabled({ timeout: 40_000 });
  const data = JSON.parse((await saveDownload(page, 'Results JSON')).bytes);
  assert.equal(data.parameters.content, 'https://example.com');
  assert.equal(data.matrix.quietZone, 4);
  assert.equal(data.results.length, 3);
  assert(data.results.every(result => result.scans.length === 6 && result.scans[0].status === 'pass'));
  const png = await saveDownload(page, 'Download selected PNG');
  await capture(page, { id:'fusion-lab', format:'png', size:data.parameters.size, content:data.parameters.content }, png.bytes);
  return { matrix: data.matrix, runs: data.results.map(({ method, scans }) => ({ method, scans })) };
}

(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const cn = await workspace(browser, true);
    const global = await workspace(browser, false);
    await matrixFiles(cn);
    const lab = await labRegression(global);
    const result = { chromium: browser.version(), records, lab };
    await fs.writeFile(path.join(out, 'browser.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(result.chromium, records.length, 'verified files; Lab methods', lab.runs.length);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
