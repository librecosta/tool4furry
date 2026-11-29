// Run from the repo root with the CN DEV service active.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createRequire } = require('node:module');
const { chromium } = createRequire(path.resolve(process.env.PLAYWRIGHT_REQUIRE || 'package.json'))('@playwright/test');

const origin = 'http://127.0.0.1:4321';
const out = path.resolve('.local/qr-r2-c3-d/engines');
const base = '/src/tools/qr-code-generator';
const assetId = 'crimson-aurora';
const localName = 'rocky-coast.webp';

function fixtures({ styles, lines }) {
  return [
    ...styles.map(style => ({ id: style, group: 'style', style, format: 'png', size: 513 })),
    ...lines.map(lineType => ({ id: lineType, group: 'line', style: 'a2', lineType, format: 'png', size: 513 })),
    ...['a2', 'sp1', 'c2'].flatMap(style => [
      { id: style, group: 'file', style, format: 'svg', size: 513 },
      { id: style, group: 'file', style, format: 'jpeg', size: 257, quality: 0.72 },
    ]),
    { id: 'shared-image', group: 'image', style: 'c2', format: 'png', size: 513, assetId },
    { id: 'local-image', group: 'image', style: 'c2', format: 'png', size: 513, localName },
  ];
}

async function sampleFile(page, sample, localBytes) {
  const { bytes, rasterBytes, ...result } = await page.evaluate(async ({ base, sample, localBytes }) => {
    const { createStyleSample } = await import(base + '/recipe/creative.ts');
    const { prepareQrDesign, composeQrDesign, layoutArtwork, serializeArtwork } = await import(base + '/rendering/artwork.ts');
    const { primitiveBounds } = await import(base + '/rendering/geometry.ts');
    const { ModuleKind } = await import(base + '/matrix/classification.ts');
    const { artworkBlob, verifyPreview } = await import(base + '/delivery/files.ts');
    const { verifyActualFile, withSvgCanvas } = await import(base + '/verification/file.ts');
    const start = performance.now();
    const { size, format, quality } = sample;
    const signal = new AbortController().signal;
    const recipe = createStyleSample(sample.style);
    if (sample.lineType) recipe.body = { ...recipe.body, lineType: sample.lineType };
    let field;
    let sourceImage;
    if (sample.assetId || sample.localName) {
      const { ImageResources } = await import('/src/tools/image/resources.ts');
      const { sampleImageField } = await import(base + '/engines/halftone/image-field.ts');
      const { decodeQrImage } = await import(base + '/qr-image.ts');
      const resources = new ImageResources();
      let blob;
      if (sample.assetId) {
        const { creativeImageUrl, getCreativeAsset } = await import('/src/assets/creative/index.ts');
        const asset = getCreativeAsset(sample.assetId);
        const response = await fetch(await creativeImageUrl(asset), { signal });
        if (!response.ok) throw Error('Shared asset download failed');
        blob = await response.blob();
        recipe.body = { ...recipe.body, source: { kind: 'asset', id: asset.id, revision: asset.revision } };
      } else {
        blob = new File([Uint8Array.fromBase64(localBytes)], sample.localName, { type: 'image/webp' });
        recipe.body = { ...recipe.body, source: { kind: 'local' }, fit: 'contain', zoom: 1.25, x: 0.4, y: -0.3 };
      }
      const bitmap = await decodeQrImage(blob, resources, signal);
      try {
        sourceImage = { reference: sample.assetId || sample.localName, width: bitmap.width, height: bitmap.height, bytes: blob.size };
        field = sampleImageField(bitmap, prepareQrDesign(recipe).matrix.size, recipe.body, resources);
      } finally {
        resources.close(bitmap);
      }
      if (resources.canvasesCreated !== resources.canvasesReleased || resources.bitmapsCreated !== resources.bitmapsClosed) {
        throw Error('Image sampler did not release resources');
      }
    }
    const { artwork, matrix, payload } = composeQrDesign(prepareQrDesign(recipe), field);
    const source = serializeArtwork(artwork, size);
    const renderMs = +(performance.now() - start).toFixed(2);
    const svg = artworkBlob(source);
    const raster = (type, quality) => withSvgCanvas(svg, size, signal, canvas =>
      new Promise((resolve, reject) => canvas.toBlob(file => file?.type === 'image/' + type
        ? resolve(file) : reject(Error('Failed to encode ' + type)), 'image/' + type, quality)));
    const file = format === 'svg' ? svg : await raster(format, quality);
    const probe = async operation => {
      try {
        await operation();
        return 'pass';
      } catch (error) {
        if (error.code !== 'scanFailed') throw error;
        return error.code;
      }
    };
    const previewSize = 512;
    const preview = sample.group === 'style'
      ? await probe(() => verifyPreview({ artwork, matrix, payload }, artworkBlob(serializeArtwork(artwork, previewSize)), previewSize, signal))
      : undefined;
    const jsqr = await probe(() => verifyActualFile(file, { format, size, quality }, source, payload, signal));
    const { matrixStart, modulePixels } = layoutArtwork(artwork, size);

    const details = {};
    if (sample.group === 'style' && sample.style === 'sp1') {
      const layer = artwork.multiModule;
      const shapes = layer.marks;
      const major = (color, kind) => shapes.filter(mark => mark.color === color && mark.shape.kind === kind)
        .map(mark => primitiveBounds(mark.shape)).sort((a, b) => (b.width + b.height) - (a.width + a.height))[0];
      details.sp1 = {
        cross: major('#0B2D97', 'line'),
        red: major('#E02020', 'rect'),
        yellow: major('#F6B506', 'rect'),
      };
    }
    if (sample.style === 'c2' && format === 'png') {
      details.protection = await withSvgCanvas(svg, size, signal, async (_, context) => {
        const rgba = context.getImageData(0, 0, size, size).data;
        const edge = matrixStart + matrix.size * modulePixels;
        const at = (x, y, tone) => {
          const i = (y * size + x) * 4;
          return rgba[i] === tone && rgba[i + 1] === tone && rgba[i + 2] === tone && rgba[i + 3] === 255;
        };
        let quiet = 0;
        let functional = 0;
        let lightCenters = 0;
        let populatedLightCells = 0;
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            if (x < matrixStart || x >= edge || y < matrixStart || y >= edge) {
              if (!at(x, y, 255)) throw Error('C2 altered the quiet zone');
              quiet++;
              continue;
            }
            const col = Math.floor((x - matrixStart) / modulePixels);
            const row = Math.floor((y - matrixStart) / modulePixels);
            const cell = row * matrix.size + col;
            const kind = matrix.kinds[cell];
            if (kind !== ModuleKind.Data && kind !== ModuleKind.Finder) {
              if (!at(x, y, matrix.cells[cell] ? 0 : 255)) throw Error('C2 altered a protected functional module');
              functional++;
            }
          }
        }
        for (let row = 0; row < matrix.size; row++) {
          for (let col = 0; col < matrix.size; col++) {
            const index = row * matrix.size + col;
            if (matrix.cells[index] || matrix.kinds[index] !== ModuleKind.Data) continue;
            if (!at(matrixStart + col * modulePixels + Math.floor(modulePixels / 2),
              matrixStart + row * modulePixels + Math.floor(modulePixels / 2), 255)) {
              throw Error('C2 ink reached a light data center');
            }
            lightCenters++;
            const subgrid = artwork.halftone.dots;
            const stride = matrix.size * 3;
            const start = row * 3 * stride + col * 3;
            if ([0, 1, 2, stride, stride + 2, 2 * stride, 2 * stride + 1, 2 * stride + 2]
              .some(offset => subgrid[start + offset])) populatedLightCells++;
          }
        }
        if (!populatedLightCells) throw Error('C2 did not draw in light data peripheries');
        return { quiet, functional, lightCenters, populatedLightCells };
      });
    }

    const encode = async blob => new Uint8Array(await blob.arrayBuffer()).toBase64();
    return {
      bytes: await encode(file), rasterBytes: format === 'svg' ? await encode(await raster('png')) : undefined,
      body: recipe.body, finder: recipe.finder.id, sourceImage, content: payload.text, utf8: payload.bytes.toHex(),
      size, version: matrix.version, mask: matrix.mask, ecc: matrix.ecc, seed: recipe.seed, quality,
      matrixStart, modulePixels, preview, previewSize: preview ? previewSize : undefined, jsqr,
      primitives: artwork.primitiveCount, svgBytes: svg.size, renderMs, details,
    };
  }, { base, sample, localBytes });
  const tag = sample.group + '-' + sample.id;
  const file = tag + '.' + (sample.format === 'jpeg' ? 'jpg' : sample.format);
  const data = Buffer.from(bytes, 'base64');
  await fs.writeFile(path.join(out, file), data);
  const raster = rasterBytes ? tag + '-svg.png' : undefined;
  if (raster) await fs.writeFile(path.join(out, raster), Buffer.from(rasterBytes, 'base64'));
  return { ...sample, file, raster, fileBytes: data.length, ...result };
}

(async () => {
  await fs.mkdir(out, { recursive: true });
  const local = await fs.readFile(path.resolve('src/assets/creative/thumbnails', localName));
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(origin + '/');
    const catalogs = await page.evaluate(async base => {
      const { styleIds } = await import(base + '/styles/catalog.ts');
      const { lineTypes } = await import(base + '/engines/lines.ts');
      return { styles: styleIds, lines: lineTypes };
    }, base);
    assert.equal(catalogs.styles.length, 11);
    assert.equal(catalogs.lines.length, 7);
    const cases = [];
    for (const sample of fixtures(catalogs)) {
      const result = await sampleFile(page, sample, sample.localName ? local.toString('base64') : undefined);
      cases.push(result);
      console.log(result.file, result.jsqr, result.svgBytes, result.renderMs + 'ms');
    }
    await fs.writeFile(path.join(out, 'cases.json'), JSON.stringify({ chromium: browser.version(), cases }, null, 2) + '\n');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
