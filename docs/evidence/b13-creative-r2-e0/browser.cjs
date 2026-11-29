const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { createRequire } = require('node:module');
const path = require('node:path');
const { chromium, expect } = createRequire(path.resolve(process.env.PLAYWRIGHT_REQUIRE || 'package.json'))('@playwright/test');
const QRCode = require('qrcode');

const output = path.resolve('.local/qr-r2-e0/studio');
const styleIds = ['standard', 'a1', 'a1c', 'a1p', 'a2', 'r1', 'c1', 'h1', 'g1', 'c2', 'sp1'];
const finderIds = ['standard-square', 'square', 'soft', 'cut', 'ring', 'dsj', 'pixel', 'planet', 'dsj-soft',
  'twin', 'bracket', 'stamp', 'bullseye', 'orbit'];
const lines = ['横线', '竖线', '交错', '放射', '右下斜线', '右上斜线', '交叉'];
const payload = '  雪🦊\r\nA  ';
const origin = port => 'http://127.0.0.1:' + port;

async function choose(page, label, option) {
  const field = page.getByRole('combobox', { name: label, exact: true });
  await field.click();
  await page.getByRole('option', { name: option, exact: true }).click();
  await expect(field).toHaveText(option);
}

async function typeValue(field, value) {
  await field.click();
  await field.press('Control+a');
  await field.pressSequentially(value);
  await expect(field).toHaveValue(value);
}

async function capture(item, name) {
  await item.screenshot({ path: path.join(__dirname, name), animations: 'disabled' });
}

async function readSvg(page, svg, file) {
  const png = await page.evaluate(async source => {
    const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
    if (root.localName !== 'svg') throw new Error('Invalid SVG');
    const size = Number(root.getAttribute('width'));
    const image = new Image();
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }));
    try {
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      canvas.getContext('2d').drawImage(image, 0, 0, size, size);
      return canvas.toDataURL().split(',')[1];
    } finally {
      URL.revokeObjectURL(url);
    }
  }, svg);
  await fs.writeFile(path.join(output, file), Buffer.from(png, 'base64'));
}

async function readPreview(page, preview, name) {
  const svg = await preview.evaluate(image => fetch(image.src).then(response => response.text()));
  await readSvg(page, svg, name + '.png');
  return svg;
}

async function interruptDownloads(page) {
  await page.addInitScript(() => {
    const post = Worker.prototype.postMessage;
    const stop = Worker.prototype.terminate;
    const held = new Map();
    window.fileProbe = { size: 0, posted: 0, cancelled: 0 };
    Worker.prototype.postMessage = function (message, transfer) {
      const probe = window.fileProbe;
      if (!message?.expected || !probe.size || message.pixels?.width !== probe.size) return post.call(this, message, transfer);
      probe.posted++;
      held.set(this, setTimeout(() => {
        held.delete(this);
        post.call(this, message, transfer);
      }, 2500));
    };
    Worker.prototype.terminate = function () {
      if (held.has(this)) {
        clearTimeout(held.get(this));
        held.delete(this);
        window.fileProbe.cancelled++;
      }
      return stop.call(this);
    };
  });
}

async function init(browser, port, viewport, theme, simulatePhone) {
  const page = await browser.newPage({ viewport, colorScheme: theme, isMobile: simulatePhone,
    hasTouch: simulatePhone, deviceScaleFactor: 1, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await interruptDownloads(page);
  await page.addInitScript(value => localStorage.setItem('t4f.appearance', value), theme);
  await page.goto(origin(port) + '/tools/qr-code-generator/');
  await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
  await expect(page.locator('html')).toHaveAttribute('data-appearance', theme);
  await expect(page.locator('[data-qr-studio]')).toBeVisible({ timeout: 35_000 });
  return { page, errors };
}

async function desktop(browser) {
  const viewport = { width: 1280, height: 1000 };
  const { page, errors } = await init(browser, 4321, viewport, 'dark', false);
  const workspace = page.locator('[data-qr-studio]');
  const parameters = page.locator('[data-qr-parameters]');
  const preview = workspace.getByRole('img', { name: '二维码预览' });
  const input = workspace.getByRole('textbox', { name: '文本或网址' });
  const gallery = parameters.getByRole('group', { name: '全部风格' });
  const style = id => gallery.locator('[data-qr-style-option="' + id + '"]');
  const finder = id => parameters.locator('[data-qr-finder-option="' + id + '"]');
  const carousel = workspace.getByRole('group', { name: '艺术风格' });
  const stageBtn = name => workspace.getByRole('button', { name, exact: true });
  const size = parameters.getByRole('textbox', { name: '输出尺寸 (px)' });
  const fileState = parameters.locator('[data-qr-file-state]');
  const previewState = parameters.locator('[data-qr-preview-state]');

  await expect(previewState).toHaveAttribute('data-qr-preview-state', 'passed');
  await capture(workspace, 'restored-workbench.png');
  await capture(workspace.locator('..'), 'workbench-and-controls.png');
  await expect(parameters.locator('details')).toHaveCount(0);
  assert.deepEqual((await gallery.locator('[data-qr-style-option]').evaluateAll(items => items.map(item => item.dataset.qrStyleOption))).sort(), [...styleIds].sort());
  assert.deepEqual((await parameters.locator('[data-qr-finder-option]').evaluateAll(items => items.map(item => item.dataset.qrFinderOption))).sort(), [...finderIds].sort());
  await capture(gallery, 'all-styles.png');
  await capture(parameters.locator('[data-qr-finder]'), 'all-finders.png');

  const styles = [];
  for (const id of styleIds) {
    await style(id).click();
    await expect(workspace).toHaveAttribute('data-qr-style', id);
    await expect(style(id)).toHaveAttribute('aria-pressed', 'true');
    await expect(preview).toBeVisible();
    styles.push(id);
  }
  await style('standard').click();
  await carousel.getByRole('button', { pressed: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(workspace).not.toHaveAttribute('data-qr-style', 'standard');
  await style('standard').click();
  const centered = carousel.getByRole('button', { pressed: true });
  await centered.scrollIntoViewIfNeeded();
  const down = await centered.boundingBox();
  assert(down);
  await page.mouse.move(down.x + down.width / 2, down.y + down.height / 2);
  await page.mouse.down();
  await page.mouse.move(down.x + down.width / 2 - 85, down.y + down.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(workspace).not.toHaveAttribute('data-qr-style', 'standard');

  const finders = [];
  for (const id of finderIds) {
    await finder(id).click();
    await expect(parameters.locator('[data-qr-finder]')).toHaveAttribute('data-qr-finder', id);
    await expect(finder(id)).toHaveAttribute('aria-pressed', 'true');
    finders.push(id);
  }
  await style('a2').click();
  const a2 = parameters.locator('[data-qr-body="line"]');
  const images = [];
  for (const line of lines) {
    const prior = await preview.getAttribute('src');
    const old = await a2.getByRole('combobox', { name: '线型' }).textContent();
    await choose(page, '线型', line);
    if (old !== line) await expect(preview).not.toHaveAttribute('src', prior);
    images.push(await preview.getAttribute('src'));
  }
  assert.equal(new Set(images).size, lines.length);
  await expect(a2.getByRole('slider', { name: '线宽' })).toBeVisible();
  await expect(a2.getByRole('slider', { name: '主体不透明度' })).toBeVisible();
  await capture(a2, 'a2-parameters.png');

  await style('sp1').click();
  const sp1 = parameters.locator('[data-qr-body="composition"]');
  await expect(sp1.getByRole('slider', { name: '色块宽度' })).toBeVisible();
  await expect(sp1.getByRole('slider', { name: 'X 笔画宽度' })).toBeVisible();
  await capture(sp1, 'sp1-parameters.png');

  await style('c2').click();
  const c2 = parameters.locator('[data-qr-body="halftone"]');
  const timing = page.getByRole('combobox', { name: '时序图案' });
  const alignment = page.getByRole('combobox', { name: '校正图案' });
  await expect(timing).toHaveText('融入图像');
  await expect(alignment).toHaveText('融入图像');
  await expect(c2.getByRole('combobox', { name: '图片适应' })).toBeDisabled();
  const mountains = await preview.getAttribute('src');
  await c2.getByRole('button', { name: '选择素材' }).click();
  await page.getByRole('radio', { name: '暮色光斑', exact: true }).click();
  await page.getByRole('button', { name: '使用图片', exact: true }).click();
  await expect(c2.getByText('图像已就绪')).toBeVisible();
  await expect(preview).not.toHaveAttribute('src', mountains);
  await choose(page, '图片适应', '完整显示');
  await capture(c2, 'c2-parameters.png');
  await c2.getByRole('button', { name: '使用山景', exact: true }).click();
  await expect(c2.getByText('内置山景', { exact: true })).toBeVisible();

  const autoVersion = await preview.getAttribute('src');
  await choose(page, '编码版本', '7');
  await expect(preview).not.toHaveAttribute('src', autoVersion);
  await expect(preview).toBeVisible();
  const artistic = await readPreview(page, preview, 'c2-artistic');
  const oldSrc = await preview.getAttribute('src');
  await choose(page, '时序图案', '标准黑白结构');
  await choose(page, '校正图案', '标准黑白结构');
  await expect(preview).not.toHaveAttribute('src', oldSrc);
  const structural = await readPreview(page, preview, 'c2-structural');
  assert.notEqual(artistic, structural);
  await choose(page, '编码版本', '自动');

  await style('standard').click();
  await workspace.getByRole('tab', { name: 'AI' }).click();
  await expect(workspace.getByText('AI 创作尚未开放')).toBeVisible();
  await expect(preview).toBeHidden();
  await workspace.getByRole('tab', { name: '2D' }).click();
  await expect(preview).toBeVisible();
  await stageBtn('全屏').click();
  await expect(stageBtn('退出全屏')).toBeVisible();
  const restore = await workspace.boundingBox();
  const scene = await stageBtn('退出全屏').evaluate(button => button.closest('[data-qr-expanded], :fullscreen') !== null);
  assert(restore && scene);
  await stageBtn('展开尺寸预设').click();
  const presetRow = workspace.getByRole('group', { name: '输出尺寸（像素）' });
  await expect(presetRow.getByRole('button', { name: '1024' })).toBeVisible();
  await capture(page, 'fullscreen-size-presets.png');
  await presetRow.getByRole('button', { name: '1024' }).click();
  await stageBtn('退出全屏').click();
  await expect(stageBtn('全屏')).toBeVisible();
  await expect(size).toHaveValue('1024');
  await typeValue(size, '513');
  await expect(workspace.getByRole('textbox', { name: '输出尺寸（像素）' })).toHaveValue('513');

  const qrImage = await new Promise((resolve, reject) => {
    QRCode.toBuffer([{ data: payload, mode: 'byte' }], { type: 'png', width: 512, margin: 4 },
      (error, buffer) => error ? reject(error) : resolve(buffer));
  });
  await parameters.locator('[data-qr-recognition-input]').setInputFiles({ name: 'input-qr.png', mimeType: 'image/png', buffer: qrImage });
  await expect(input).toHaveValue(payload.replace(/\r\n/, ' '));
  await expect(previewState).toHaveAttribute('data-qr-preview-state', 'passed');
  const downloads = [];
  for (const format of ['png', 'svg', 'jpeg']) {
    const exportSize = format === 'png' ? '2400' : '513';
    await typeValue(size, exportSize);
    const label = '下载 2D ' + format.toUpperCase();
    const [download] = await Promise.all([page.waitForEvent('download'), stageBtn(label).click()]);
    await expect(fileState).toHaveAttribute('data-qr-file-state', 'passed');
    const ext = format === 'jpeg' ? 'jpg' : format;
    assert.match(download.suggestedFilename(), new RegExp('^qr-\\d{8}-\\d{6}-\\d{3}(?:-\\d+)?\\.' + ext + '$'));
    const file = 'direct-' + format + '.' + ext;
    await download.saveAs(path.join(output, file));
    const raster = format === 'svg' ? 'direct-svg.png' : file;
    if (format === 'svg') await readSvg(page, await fs.readFile(path.join(output, file), 'utf8'), raster);
    downloads.push({ format, file, raster, name: download.suggestedFilename(), size: Number(exportSize),
      payload, bytes: (await fs.stat(path.join(output, file))).size });
  }
  let unexpectedDownloads = 0;
  page.on('download', () => unexpectedDownloads++);
  await page.evaluate(() => { window.fileProbe.size = 513; });
  await stageBtn('下载 2D PNG').click();
  await expect.poll(() => page.evaluate(() => window.fileProbe.posted)).toBe(1);
  await stageBtn('取消下载验证').click();
  await expect(fileState).toHaveAttribute('data-qr-file-state', 'cancelled');
  await expect.poll(() => page.evaluate(() => window.fileProbe.cancelled)).toBe(1);
  await stageBtn('下载 2D PNG').click();
  await expect.poll(() => page.evaluate(() => window.fileProbe.posted)).toBe(2);
  await typeValue(workspace.getByRole('textbox', { name: '输出尺寸（像素）' }), '514');
  await expect(fileState).toHaveAttribute('data-qr-file-state', 'idle');
  await expect.poll(() => page.evaluate(() => window.fileProbe.cancelled)).toBe(2);
  assert.equal(unexpectedDownloads, 0);
  assert.deepEqual(errors, []);
  await page.close();
  return { viewport, theme: 'dark', styles, finders, lineModes: lines.length, c2Asset: '暮色光斑', downloads,
    keyboardCarousel: true, dragCarousel: true, fullscreenAndSizePresets: true, independentFunctionalModes: true,
    cancelledFile: true, invalidatedFile: true };
}

async function mobile(browser) {
  const viewport = { width: 390, height: 844 };
  const { page, errors } = await init(browser, 4322, viewport, 'light', true);
  const workspace = page.locator('[data-qr-studio]');
  const parameters = page.locator('[data-qr-parameters]');
  await expect(workspace.getByRole('img', { name: 'QR preview' })).toBeVisible();
  await expect(parameters.getByRole('heading', { name: 'All controls' })).toBeVisible();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width);
  await capture(workspace, 'global-workbench-mobile.png');
  assert.deepEqual(errors, []);
  await page.close();
  return { viewport, theme: 'light', noPageOverflow: true };
}

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const result = { chromium: browser.version(), desktop: await desktop(browser), mobile: await mobile(browser) };
    await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log('E0 Studio browser interactions passed');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
