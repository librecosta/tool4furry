// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { artworkBlob, createExportFile, requireCurrentFile, verifyPreview } from '../src/tools/qr-code-generator/delivery/files';
import { createQrNamer, defaultJpegMatte, type FileKey } from '../src/tools/qr-code-generator/delivery/spec';
import { createStandardRecipe, createStyleSample } from '../src/tools/qr-code-generator/recipe/creative';
import { buildQrDesign, serializeArtwork } from '../src/tools/qr-code-generator/rendering/artwork';
import { verifySvgStructure } from '../src/tools/qr-code-generator/verification/file';

const { inspectImage } = vi.hoisted(() => ({ inspectImage: vi.fn() }));
vi.mock('../src/tools/image/inspect-image', () => ({ inspectImage }));

const design = buildQrDesign(createStandardRecipe(' 雪🦊\r\nA '));
const size = 513;
const spec = { format: 'jpeg', size, quality: 0.72 } as const;
const key: FileKey = { artwork: design.artwork, spec };
const validJpeg = new Blob(['fake JPEG'], { type: 'image/jpeg' });
const close = vi.fn();
const bitmap = { width: size, height: size, close };
const decode = vi.fn();
const draw = vi.fn();
const encode = vi.fn();
const underpaint = vi.fn();
const objectUrl = vi.fn((_blob: Blob | MediaSource) => 'blob:preview');
const revoke = vi.fn();
const terminate = vi.fn();
const scan = vi.fn();
let worker: Worker;

beforeEach(() => {
  vi.clearAllMocks();
  inspectImage.mockResolvedValue({ format: 'jpeg', width: size, height: size, orientation: 1 });
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = objectUrl;
    static revokeObjectURL = revoke;
  });
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(size);
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(size);
  vi.spyOn(HTMLImageElement.prototype, 'src', 'set').mockImplementation(function (this: HTMLImageElement) {
    queueMicrotask(() => this.onload?.(new Event('load')));
  });
  const canvas: { getContext(type: '2d'): CanvasRenderingContext2D | null } = HTMLCanvasElement.prototype;
  vi.spyOn(canvas, 'getContext').mockReturnValue({
    drawImage: draw,
    getImageData: () => ({ data: new Uint8ClampedArray(4), width: size, height: size }),
    save() {},
    restore() {},
    fillRect(this: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
      underpaint(this.globalCompositeOperation, this.fillStyle, x, y, width, height);
    },
  } as unknown as CanvasRenderingContext2D);
  encode.mockImplementation(callback => callback(validJpeg));
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(encode);
  decode.mockResolvedValue(bitmap);
  vi.stubGlobal('createImageBitmap', decode);
  scan.mockImplementation(() => queueMicrotask(() => worker.onmessage?.(new MessageEvent('message', { data: true }))));
  vi.stubGlobal('Worker', class {
    constructor() { worker = this as unknown as Worker; }
    terminate = terminate;
    postMessage = scan;
  });
});

afterEach(() => vi.unstubAllGlobals());
const signal = () => new AbortController().signal;

it('reads back the actual JPEG file after encoding with the requested quality without scanning it', async () => {
  const file = await createExportFile(design, key, signal());
  expect(encode).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.72);
  expect(decode).toHaveBeenCalledExactlyOnceWith(validJpeg);
  expect(draw).toHaveBeenCalledTimes(1);
  expect(underpaint).toHaveBeenCalledExactlyOnceWith('destination-over', defaultJpegMatte, 0, 0, size, size);
  expect(scan).not.toHaveBeenCalled();
  expect(terminate).not.toHaveBeenCalled();
  expect(close).toHaveBeenCalledTimes(1);
  expect(revoke).toHaveBeenCalledTimes(1);
  expect(file.blob).toBe(validJpeg);
  expect(requireCurrentFile(file, { ...key })).toBe(validJpeg);
  expect(requireCurrentFile(file, { ...key, spec: { ...spec, onlyQr: false, matte: '#ffffff' } })).toBe(validJpeg);
  expect(() => requireCurrentFile(file, { ...key, spec: { ...spec, quality: 0.4 } })).toThrow('stale');
  await expect(createExportFile(design, { ...key, artwork: { ...design.artwork } }, signal())).rejects.toThrow('stale');
});

it('rejects wrong actual format and decoded dimensions before delivery', async () => {
  inspectImage.mockResolvedValueOnce({ format: 'png', width: size, height: size, orientation: 1 });
  await expect(createExportFile(design, key, signal())).rejects.toThrow('deliveryFailed');
  expect(scan).not.toHaveBeenCalled();
  decode.mockResolvedValueOnce({ ...bitmap, height: size - 1 });
  await expect(createExportFile(design, key, signal())).rejects.toThrow('deliveryFailed');
  expect(close).toHaveBeenCalledTimes(1);
});

it('keeps the preview verdict independent of exporting SVG, PNG and JPEG', async () => {
  scan.mockImplementation(() => queueMicrotask(() => worker.onmessage?.(new MessageEvent('message', { data: false }))));
  const svg = serializeArtwork(design.artwork, size);
  await expect(verifyPreview(design, artworkBlob(svg), size, signal())).rejects.toThrow('scanFailed');
  expect(underpaint).toHaveBeenCalledExactlyOnceWith('destination-over', defaultJpegMatte, 0, 0, size, size);
  underpaint.mockClear();
  expect(scan).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ expected: design.payload }), expect.any(Array));
  expect(terminate).toHaveBeenCalledTimes(1);

  const validPng = new Blob(['fake PNG'], { type: 'image/png' });
  encode.mockImplementationOnce(callback => callback(validPng));
  inspectImage.mockResolvedValueOnce({ format: 'png', width: size, height: size, orientation: 1 });
  const png = await createExportFile(design, { ...key, spec: { format: 'png', size } }, signal());
  expect(underpaint).not.toHaveBeenCalled();
  const jpeg = await createExportFile(design, key, signal());
  const vector = await createExportFile(design, { ...key, spec: { format: 'svg', size } }, signal());
  expect(png.blob).toBe(validPng);
  expect(jpeg.blob).toBe(validJpeg);
  expect(await vector.blob.text()).toBe(svg);
  expect(scan).toHaveBeenCalledTimes(1);
});

it('omits the canvas background for SVG and PNG and fills only behind JPEG with the chosen matte', async () => {
  const svgKey = { ...key, spec: { format: 'svg', size, onlyQr: true } } as const;
  const svgFile = await createExportFile(design, svgKey, signal());
  const svg = await svgFile.blob.text();
  const fullSizeRect = `<rect width="${size}" height="${size}"`;
  expect(serializeArtwork(design.artwork, size)).toContain(fullSizeRect);
  expect(svg).not.toContain(fullSizeRect);
  expect(svg).toContain('<path ');
  expect(() => requireCurrentFile(svgFile, { ...svgKey, spec: { ...svgKey.spec, onlyQr: false } })).toThrow('stale');
  objectUrl.mockClear();

  const png = new Blob(['fake PNG'], { type: 'image/png' });
  encode.mockImplementationOnce(callback => callback(png));
  inspectImage.mockResolvedValueOnce({ format: 'png', width: size, height: size, orientation: 1 });
  const pngFile = await createExportFile(design, { ...key, spec: { format: 'png', size, onlyQr: true } }, signal());
  expect(pngFile.blob).toBe(png);
  expect(await (objectUrl.mock.calls[0][0] as Blob).text()).toBe(svg);
  expect(underpaint).not.toHaveBeenCalled();
  objectUrl.mockClear();

  const jpegKey = { ...key, spec: { ...spec, onlyQr: true, matte: '#AABBCC' } } as const;
  const jpegFile = await createExportFile(design, jpegKey, signal());
  expect(jpegFile.blob).toBe(validJpeg);
  expect(await (objectUrl.mock.calls[0][0] as Blob).text()).toBe(svg);
  expect(underpaint).toHaveBeenCalledExactlyOnceWith('destination-over', '#AABBCC', 0, 0, size, size);
  expect(draw.mock.invocationCallOrder.at(-1)).toBeLessThan(underpaint.mock.invocationCallOrder[0]);
  expect(underpaint.mock.invocationCallOrder[0]).toBeLessThan(encode.mock.invocationCallOrder.at(-1)!);
  expect(() => requireCurrentFile(jpegFile, { ...jpegKey, spec: { ...jpegKey.spec, matte: '#001122' } })).toThrow('stale');
  await expect(createExportFile(design, { ...jpegKey, spec: { ...jpegKey.spec, matte: '#abc' } }, signal()))
    .rejects.toThrow('deliveryFailed');
});

it('cancels a file while the browser is producing the actual encoded bytes', async () => {
  const controller = new AbortController();
  encode.mockImplementationOnce(callback => {
    controller.abort();
    callback(validJpeg);
  });
  await expect(createExportFile(design, key, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  expect(decode).not.toHaveBeenCalled();
  expect(revoke).toHaveBeenCalledTimes(1);
});

it('terminates in-flight workers and releases temporary resources on cancel', async () => {
  const controller = new AbortController();
  scan.mockImplementation(() => controller.abort());
  const svg = artworkBlob(serializeArtwork(design.artwork, size));
  await expect(verifyPreview(design, svg, size, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  expect(terminate).toHaveBeenCalledTimes(1);
  expect(revoke).toHaveBeenCalledTimes(1);
  expect(decode).not.toHaveBeenCalled();
});

it('validates the exact self-contained SVG file and rejects XML with external or executable constructs', async () => {
  const svg = serializeArtwork(design.artwork, size);
  const file = await createExportFile(design, { ...key, spec: { format: 'svg', size } }, signal());
  expect(await file.blob.text()).toBe(svg);
  expect(encode).not.toHaveBeenCalled();
  expect(scan).not.toHaveBeenCalled();
  const tampered = svg.replace('<rect ', '<rect onclick="x" ');
  const withRemote = svg.replace('<path ', '<path style="fill:url(https://example.com/a)" ');
  await expect(verifySvgStructure(artworkBlob(tampered), svg, size)).rejects.toThrow('deliveryFailed');
  await expect(verifySvgStructure(artworkBlob(tampered), tampered, size)).rejects.toThrow('deliveryFailed');
  await expect(verifySvgStructure(artworkBlob(withRemote), withRemote, size)).rejects.toThrow('deliveryFailed');
  await expect(verifySvgStructure(artworkBlob(svg), svg, size + 1)).rejects.toThrow('deliveryFailed');
});

it('exports a dense QR code at the exact requested size in SVG and PNG', async () => {
  const recipe = createStandardRecipe('Dense symbol');
  const design = buildQrDesign({ ...recipe, encoding: { ...recipe.encoding, version: 40 } });
  const size = 128;
  const pixels = { width: size, height: size };
  const svg = serializeArtwork(design.artwork, size);
  expect(svg).toContain('width="128" height="128" viewBox="0 0 370 370"');
  expect(svg).toContain('<rect width="370" height="370"');
  await expect(verifySvgStructure(artworkBlob(svg), svg, size)).resolves.toBeUndefined();
  const outside = svg.replace('viewBox="0 0 370 370"', 'viewBox="0 0 127 127"');
  await expect(verifySvgStructure(artworkBlob(outside), outside, size)).rejects.toThrow('deliveryFailed');
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(size);
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(size);
  const pngBlob = new Blob(['fake printed PNG'], { type: 'image/png' });
  inspectImage.mockResolvedValueOnce({ format: 'png', orientation: 1, ...pixels });
  decode.mockResolvedValueOnce({ ...pixels, close });
  encode.mockImplementationOnce(function (this: HTMLCanvasElement, callback) {
    expect(this.width).toBe(size);
    expect(this.height).toBe(size);
    callback(pngBlob);
  });
  const svgFile = await createExportFile(design, { artwork: design.artwork, spec: { format: 'svg', size } }, signal());
  const pngFile = await createExportFile(design, { artwork: design.artwork, spec: { format: 'png', size } }, signal());
  expect(await svgFile.blob.text()).toBe(svg);
  expect(pngFile.blob).toBe(pngBlob);
  expect(scan).not.toHaveBeenCalled();
});

it('validates gradient and clip definitions as local closed references', async () => {
  const recipe = createStyleSample('h1');
  if (recipe.body.engine !== 'module') throw new Error('Expected module geometry');
  const radial = { kind: 'radial', space: 'symbol', from: '#0B2D97', to: '#9A3412', x: 0.5, y: 0.5, radius: 0.72 } as const;
  const { artwork } = buildQrDesign({
    ...recipe,
    body: { ...recipe.body, size: { kind: 'fixed', value: 1 } },
    appearance: { ...recipe.appearance, body: radial, opacity: 0.738123456 },
  });
  const svg = serializeArtwork(artwork, size);
  expect(svg).toContain('gradientUnits="userSpaceOnUse"');
  expect(svg).toContain('clip-path="url(#body-clip)"');
  await expect(verifySvgStructure(artworkBlob(svg), svg, size)).resolves.toBeUndefined();
  const variants = [
    svg.replace('id="body-paint"', 'id="nobody"'),
    svg.replace('id="body-clip"', 'id="body-paint"'),
    svg.replace('r="', 'r="NaN'),
    svg.replace('<radialGradient ', '<radialGradient href="#body-paint" '),
    svg.replace('url(#body-paint)', 'url(https://example.test/img)'),
    svg.replace('<polygon ', '<polygon style="opacity:1" '),
    svg.replace('<polygon ', '<polygon onload="x" '),
    svg.replace('<path d=', '<path d="M0 0h5v5h-3z" data-extra='),
    svg.replace('</defs>', '<script/>\u0000</defs>'),
  ];
  for (const text of variants) {
    expect(text).not.toBe(svg);
    await expect(verifySvgStructure(artworkBlob(text), text, size)).rejects.toThrow('deliveryFailed');
  }
});

it('uses the same circles with different coordinate systems for Primitive and Symbol gradients', async () => {
  const recipe = createStyleSample('g1');
  const body = recipe.appearance.body;
  if (body.kind !== 'linear') throw new Error('G1 requires a linear gradient');
  const symbol = serializeArtwork(buildQrDesign({
    ...recipe, appearance: { ...recipe.appearance, body: { ...body, space: 'symbol' } },
  }).artwork, size);
  const primitive = serializeArtwork(buildQrDesign({
    ...recipe, appearance: { ...recipe.appearance, body: { ...body, space: 'primitive' } },
  }).artwork, size);
  expect(symbol).toContain('gradientUnits="userSpaceOnUse"');
  expect(primitive).toContain('gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="1"');
  expect(symbol.match(/<circle .*?\/>/g)).toStrictEqual(primitive.match(/<circle .*?\/>/g));
  await expect(verifySvgStructure(artworkBlob(symbol), symbol, size)).resolves.toBeUndefined();
  await expect(verifySvgStructure(artworkBlob(primitive), primitive, size)).resolves.toBeUndefined();
});

it('reuses timestamp naming and handles successive and rolled-back clock values', () => {
  const name = createQrNamer();
  const time = new Date(2026, 10, 29, 13, 56, 1, 7);
  expect(name('png', time)).toBe('qr-20261129-135601-007.png');
  expect(name('jpeg', time)).toBe('qr-20261129-135601-007-2.jpg');
  expect(name('svg', new Date(+time - 1))).toBe('qr-20261129-135601-007-3.svg');
});

it.each(['a2', 'sp1', 'c2'] as const)('validates the shared SVG file for the %s engine', async style => {
  const recipe = createStyleSample(style);
  const artwork = buildQrDesign(recipe).artwork;
  const svg = serializeArtwork(artwork, 257);
  await expect(verifySvgStructure(artworkBlob(svg), svg, 257)).resolves.toBeUndefined();
  const damage = style === 'c2'
    ? svg.replace('h0.88v0.88h-0.88', 'h9.88v0.88h-0.88')
    : svg.replace('stroke-linecap="round"', 'stroke-linecap="square"');
  expect(damage).not.toBe(svg);
  await expect(verifySvgStructure(artworkBlob(damage), damage, 257)).rejects.toThrow('deliveryFailed');
});

it('accepts the opacity of connected geometry and rejects invalid values', async () => {
  const recipe = createStyleSample('c1');
  const artwork = buildQrDesign({ ...recipe, appearance: { ...recipe.appearance, opacity: 0.35 } }).artwork;
  const svg = serializeArtwork(artwork, size);
  expect(svg).toMatch(/<path d="[^"]+" opacity="0.35"/);
  await expect(verifySvgStructure(artworkBlob(svg), svg, size)).resolves.toBeUndefined();
  const invalid = svg.replace('opacity="0.35"', 'opacity="1.4"');
  await expect(verifySvgStructure(artworkBlob(invalid), invalid, size)).rejects.toThrow('deliveryFailed');
});
