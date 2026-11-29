const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { createRequire } = require('node:module');
const path = require('node:path');
const { chromium, expect } = createRequire(path.resolve(process.env.PLAYWRIGHT_REQUIRE || 'package.json'))('@playwright/test');
const QRCode = require('qrcode');

const output = path.resolve('.local/qr-r2-c3-d/studio');
const evidence = __dirname;
const original = 'https://example.com';
const recognized = '  雪🦊\r\nA  ';
const styles = {
  standard: ['standard-square', null],
  a1: ['square', 'module'],
  a1c: ['ring', 'module'],
  a1p: ['planet', 'module'],
  r1: ['soft', 'module'],
  c1: ['soft', 'module'],
  h1: ['cut', 'module'],
  a2: ['soft', 'line'],
  sp1: ['dsj', 'composition'],
  c2: ['pixel', 'halftone'],
  g1: ['soft', 'module'],
};
const finders = [
  'standard-square', 'square', 'soft', 'cut', 'ring', 'dsj', 'pixel', 'planet',
  'dsj-soft', 'twin', 'bracket', 'stamp', 'bullseye', 'orbit',
];
const lineNames = [
  ['横线', 'Horizontal'], ['竖线', 'Vertical'], ['交错', 'Interlock'], ['放射', 'Radial'],
  ['右下斜线', 'Diagonal Down'], ['右上斜线', 'Diagonal Up'], ['交叉', 'Cross'],
];

async function select(page, label, name) {
  const field = page.getByRole('combobox', { name: label, exact: true });
  await field.click();
  await page.getByRole('option', { name, exact: true }).click();
  await expect(field).toHaveText(name);
}

async function saveFile(page, button, file) {
  const [item] = await Promise.all([page.waitForEvent('download'), button.click()]);
  await item.saveAs(path.join(output, file));
  return item.suggestedFilename();
}

async function rasterizeSvg(page, file, size) {
  const svg = await fs.readFile(path.join(output, file), 'utf8');
  const png = await page.evaluate(async ({ svg, size }) => {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const root = doc.documentElement;
    if (root.localName !== 'svg' || doc.querySelector('parsererror') ||
        root.getAttribute('width') !== String(size) || root.getAttribute('height') !== String(size) ||
        root.getAttribute('viewBox') !== `0 0 ${size} ${size}`) throw Error('Unexpected downloaded SVG');
    const image = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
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
  }, { svg, size });
  const raster = file.replace(/\.svg$/, '-svg.png');
  await fs.writeFile(path.join(output, raster), Buffer.from(png, 'base64'));
  return raster;
}

async function instrumentRecognition(page) {
  await page.addInitScript(() => {
    const originalPost = Worker.prototype.postMessage;
    const originalTerminate = Worker.prototype.terminate;
    const delayed = new Map();
    window.recognitionProbe = { hold: false, cancelled: 0, posted: 0 };
    Worker.prototype.postMessage = function (message, transfer) {
      const probe = window.recognitionProbe;
      if (!message?.pixels || message.expected !== undefined) return originalPost.call(this, message, transfer);
      probe.posted++;
      if (!probe.hold) return originalPost.call(this, message, transfer);
      delayed.set(this, setTimeout(() => {
        delayed.delete(this);
        originalPost.call(this, message, transfer);
      }, 1_000));
    };
    Worker.prototype.terminate = function () {
      if (delayed.has(this)) {
        clearTimeout(delayed.get(this));
        delayed.delete(this);
        window.recognitionProbe.cancelled++;
      }
      return originalTerminate.call(this);
    };
  });
}

async function workspace(browser, cn) {
  const region = cn ? 'cn' : 'global';
  const theme = cn ? 'dark' : 'light';
  const t = (zh, en) => cn ? zh : en;
  const viewport = { width: cn ? 1280 : 390, height: cn ? 1000 : 844 };
  const page = await browser.newPage({ viewport, colorScheme: theme, isMobile: !cn, hasTouch: !cn,
    reducedMotion: 'reduce', deviceScaleFactor: 1, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(theme => localStorage.setItem('t4f.appearance', theme), theme);
  await instrumentRecognition(page);
  await page.goto(`http://127.0.0.1:${cn ? 4321 : 4322}/tools/qr-code-generator/`);
  await expect(page.locator('html')).toHaveAttribute('data-appearance', theme);
  await expect(page.locator('[data-qr-preview-state="passed"]')).toBeVisible({ timeout: 45_000 });
  const tool = page.locator('[data-qr-studio]');
  const btn = (zh, en) => tool.getByRole('button', { name: t(zh, en), exact: true });
  const field = (zh, en) => tool.getByRole('textbox', { name: t(zh, en), exact: true });
  const text = field('文本或网址', 'Text or URL');
  const selectStyle = async id => {
    const option = tool.locator(`[data-qr-style-option="${id}"]`);
    await option.click();
    await expect(option).toHaveAttribute('aria-pressed', 'true');
    await expect(tool).toHaveAttribute('data-qr-style', id);
  };
  const styleGallery = tool.getByRole('group', { name: t('创意风格', 'Creative styles'), exact: true });
  const finder = tool.locator('[data-qr-finder]');
  const img = tool.getByRole('img', { name: t('二维码预览', 'QR preview'), exact: true });

  await expect(text).toHaveValue(original);
  await expect(styleGallery.getByRole('button')).toHaveCount(11);
  await expect.poll(() => styleGallery.locator('img').evaluateAll(images => images.every(image =>
    image.complete && image.naturalWidth === 128 && image.src.startsWith('data:image/svg+xml,')))).toBe(true);
  if (!cn) {
    assert(await styleGallery.evaluate(element => element.scrollWidth > element.clientWidth));
  }

  const advanced = tool.locator('summary').filter({ hasText: t('高级设置', 'Advanced settings') });
  await advanced.click();
  await select(page, t('容错等级', 'Error correction'), 'Q');
  await select(page, t('编码版本', 'QR version'), '5');
  await select(page, t('掩模', 'Mask'), '3');
  await advanced.click();

  const stylesChecked = [];
  for (const [id, [finderId, body]] of Object.entries(styles)) {
    await selectStyle(id);
    await expect(finder).toHaveAttribute('data-qr-finder', finderId);
    if (body) await expect(tool.locator('[data-qr-body]')).toHaveAttribute('data-qr-body', body);
    else await expect(tool.locator('[data-qr-body]')).toHaveCount(0);
    await expect(img).toBeVisible();
    stylesChecked.push(id);
  }
  await advanced.click();
  for (const [zh, en, value] of [
    ['容错等级', 'Error correction', 'Q'], ['编码版本', 'QR version', '5'], ['掩模', 'Mask', '3'],
  ]) await expect(page.getByRole('combobox', { name: t(zh, en), exact: true })).toHaveText(value);
  await advanced.click();
  await expect(text).toHaveValue(original);

  await selectStyle('a2');
  for (const label of lineNames) await select(page, t('线型', 'Line pattern'), t(...label));
  const lineWidth = tool.getByRole('slider', { name: t('线宽', 'Line width'), exact: true });
  const initialWidth = await lineWidth.getAttribute('aria-valuenow');
  await lineWidth.press('End');
  await expect(lineWidth).not.toHaveAttribute('aria-valuenow', initialWidth);
  await select(page, t('线型', 'Line pattern'), t('交错', 'Interlock'));
  await selectStyle('sp1');
  await expect(tool.getByRole('slider', { name: t('色块宽度', 'Color block width'), exact: true })).toBeVisible();
  await expect(tool.getByRole('slider', { name: t('X 笔画宽度', 'X stroke width'), exact: true })).toBeVisible();

  await selectStyle('a1');
  await finder.locator('summary').click();
  const finderButtons = finder.getByRole('group', { name: t('定位图案', 'Finder patterns'), exact: true }).getByRole('button');
  await expect(finderButtons).toHaveCount(finders.length);
  await expect.poll(() => finder.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth === 64))).toBe(true);
  for (const [index, id] of finders.entries()) {
    await finderButtons.nth(index).click();
    await expect(finder).toHaveAttribute('data-qr-finder', id);
    await expect(finderButtons.nth(index)).toHaveAttribute('aria-pressed', 'true');
  }
  const radius = finder.getByRole('slider', { name: t('轨道半径', 'Orbit radius'), exact: true });
  await radius.press('End');
  await expect(radius).toHaveAttribute('aria-valuenow', '3.1');
  const color = finder.getByLabel(t('定位颜色', 'Finder color'), { exact: true });
  await color.fill('#125678');
  await expect(color).toHaveValue('#125678');
  await btn('重置定位图案', 'Reset finder').click();
  await expect(radius).toHaveAttribute('aria-valuenow', '2.55');
  await expect(color).toHaveValue('#000000');
  await finder.locator('summary').click();

  await selectStyle('a1p');
  await btn('AI 创作', 'AI Studio').click();
  await expect(tool.getByRole('heading', { name: t('AI 创作尚未开放', 'AI Studio is coming later') })).toBeVisible();
  await expect(text).toHaveCount(0);
  await btn('返回 2D 创作', 'Back to 2D Studio').click();
  await expect(text).toHaveValue(original);
  await expect(tool).toHaveAttribute('data-qr-style', 'a1p');
  await btn('放大预览', 'Enlarge preview').click();
  await expect(tool.locator('[data-enlarged="true"]')).toBeVisible();
  await btn('恢复尺寸', 'Reset zoom').click();

  await selectStyle(cn ? 'a2' : 'g1');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await styleGallery.evaluate(element => { element.scrollLeft = 0; });
  await expect(img).toBeVisible();
  await expect(tool.locator('[data-qr-preview-state]:not([data-qr-preview-state="pending"])')).toBeVisible();
  await page.mouse.move(1, 1);
  const screenshot = cn ? 'cn-studio-dark.png' : 'global-studio-light.png';
  await tool.screenshot({ path: path.join(evidence, screenshot), animations: 'disabled' });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);

  await selectStyle('standard');
  const recognitionFile = tool.locator('[data-qr-recognition-input]');
  const image = { name: '识别原文.png', mimeType: 'image/png', buffer: await QRCode.toBuffer(recognized, { width: 420 }) };
  await recognitionFile.setInputFiles(image);
  await expect(text).toHaveValue(recognized.replace(/\r\n/g, ' '));
  await expect(tool.locator('[data-qr-preview-state="passed"]')).toBeVisible();

  const size = 513;
  await field('输出尺寸 (px)', 'Output size (px)').fill(String(size));
  const downloads = [];
  for (const format of cn ? ['png', 'svg'] : ['jpeg']) {
    const label = format.toUpperCase();
    await select(page, t('文件格式', 'File format'), label);
    if (format === 'jpeg') await field('JPEG 质量 (%)', 'JPEG quality (%)').fill('73');
    await btn('验证文件', 'Verify file').click();
    await expect(tool.locator('[data-qr-file-state="passed"]')).toBeVisible({ timeout: 20_000 });
    const extension = format === 'jpeg' ? 'jpg' : format;
    const file = `${region}-verified.${extension}`;
    const name = await saveFile(page, btn('下载文件', 'Download file'), file);
    assert.match(name, new RegExp(`^qr-\\d{8}-\\d{6}-\\d{3}(?:-\\d+)?\\.${extension}$`));
    const raster = format === 'svg' ? await rasterizeSvg(page, file, size) : file;
    downloads.push({ format, file, raster, name, content: recognized, size, bytes: (await fs.stat(path.join(output, file))).size,
      quality: format === 'jpeg' ? 73 : undefined, jsqr: 'pass' });
    await field('输出尺寸 (px)', 'Output size (px)').fill('514');
    await expect(btn('下载文件', 'Download file')).toHaveCount(0);
    await field('输出尺寸 (px)', 'Output size (px)').fill(String(size));
  }

  await page.evaluate(() => { window.recognitionProbe.hold = true; });
  await recognitionFile.setInputFiles(image);
  await expect(btn('取消识别', 'Cancel scan')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.recognitionProbe.posted)).toBe(2);
  await text.fill('Kept after new edits');
  await expect(btn('识别图片', 'Scan image')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.recognitionProbe.cancelled)).toBe(1);
  await expect(text).toHaveValue('Kept after new edits');
  await expect(img).toBeVisible();
  assert.deepEqual(errors, []);
  await page.close();
  return { region, locale: t('zh', 'en'), theme, viewport, styles: stylesChecked, finders,
    linePatterns: lineNames.length, recognized, abortedRecognition: true, screenshot, downloads };
}

async function checkLab(browser) {
  const page = await browser.newPage({ acceptDownloads: true });
  await page.goto('http://127.0.0.1:4322/lab/image-fusion');
  await expect(page.locator('[data-image-fusion-lab]')).toBeVisible({ timeout: 35_000 });
  await page.getByRole('button', { name: 'Run all three methods' }).click();
  await saveFile(page, page.getByRole('button', { name: 'Results JSON' }), 'lab.json');
  const lab = JSON.parse(await fs.readFile(path.join(output, 'lab.json'), 'utf8'));
  assert.equal(lab.results.length, 3);
  assert(lab.results.every(result => result.scans.length === 6 && result.scans.every(scan => scan.status === 'pass')));
  await saveFile(page, page.getByRole('button', { name: 'Download selected PNG' }), 'lab.png');
  await page.close();
  return { methods: lab.results.length, checks: lab.results.reduce((sum, result) => sum + result.scans.length, 0) };
}

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const workspaces = [];
    for (const isCn of [true, false]) {
      const result = await workspace(browser, isCn);
      workspaces.push(result);
      console.log(result.region, result.styles.length, 'styles,', result.finders.length, 'finders,', result.downloads.length, 'downloads');
    }
    const lab = await checkLab(browser);
    const results = { chromium: browser.version(), workspaces, lab };
    await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2) + '\n');
    console.log('Image Fusion Lab:', lab.checks, 'passed scans');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
