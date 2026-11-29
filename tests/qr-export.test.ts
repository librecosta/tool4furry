import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { artworkBlob, createVerifiedFile, requireCurrentFile, verifyPreview } from '../src/tools/qr-code-generator/delivery/files';
import { createQrNamer, type FileKey } from '../src/tools/qr-code-generator/delivery/spec';
import { createStandardRecipe } from '../src/tools/qr-code-generator/recipe/creative';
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
const revoke = vi.fn();
const terminate = vi.fn();
const scan = vi.fn();
let worker: Worker;

beforeEach(() => {
  vi.clearAllMocks();
  inspectImage.mockResolvedValue({ format: 'jpeg', width: size, height: size, orientation: 1 });
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = () => 'blob:preview';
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

it('reads back the actual JPEG file after encoding with the requested quality', async () => {
  const file = await createVerifiedFile(design, key, signal());
  expect(encode).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.72);
  expect(decode).toHaveBeenCalledExactlyOnceWith(validJpeg);
  expect(draw).toHaveBeenCalledWith(bitmap, 0, 0);
  const [{ expected }] = scan.mock.calls[0];
  expect(expected).toEqual(design.payload);
  expect(terminate).toHaveBeenCalledTimes(1);
  expect(close).toHaveBeenCalledTimes(1);
  expect(revoke).toHaveBeenCalledTimes(1);
  expect(file.blob).toBe(validJpeg);
  expect(requireCurrentFile(file, { ...key })).toBe(validJpeg);
  expect(() => requireCurrentFile(file, { ...key, spec: { ...spec, quality: 0.4 } })).toThrow('stale');
  await expect(createVerifiedFile(design, { ...key, artwork: { ...design.artwork } }, signal())).rejects.toThrow('stale');
});

it('rejects wrong actual format and decoded dimensions before delivery', async () => {
  inspectImage.mockResolvedValueOnce({ format: 'png', width: size, height: size, orientation: 1 });
  await expect(createVerifiedFile(design, key, signal())).rejects.toThrow('deliveryFailed');
  expect(scan).not.toHaveBeenCalled();
  decode.mockResolvedValueOnce({ ...bitmap, height: size - 1 });
  await expect(createVerifiedFile(design, key, signal())).rejects.toThrow('deliveryFailed');
  expect(close).toHaveBeenCalledTimes(1);
});

it('rejects failed scans without producing a replacement file', async () => {
  scan.mockImplementation(() => queueMicrotask(() => worker.onmessage?.(new MessageEvent('message', { data: false }))));
  await expect(createVerifiedFile(design, key, signal())).rejects.toThrow('scanFailed');
  expect(encode).toHaveBeenCalledTimes(1);
  expect(terminate).toHaveBeenCalledTimes(1);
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
  const file = await createVerifiedFile(design, { ...key, spec: { format: 'svg', size } }, signal());
  expect(await file.blob.text()).toBe(svg);
  expect(encode).not.toHaveBeenCalled();
  expect(scan).toHaveBeenCalledTimes(1);
  const tampered = svg.replace('<rect ', '<rect onclick="x" ');
  const withRemote = svg.replace('<path ', '<path style="fill:url(https://example.com/a)" ');
  await expect(verifySvgStructure(artworkBlob(tampered), svg, size)).rejects.toThrow('deliveryFailed');
  await expect(verifySvgStructure(artworkBlob(tampered), tampered, size)).rejects.toThrow('deliveryFailed');
  await expect(verifySvgStructure(artworkBlob(withRemote), withRemote, size)).rejects.toThrow('deliveryFailed');
  await expect(verifySvgStructure(artworkBlob(svg), svg, size + 1)).rejects.toThrow('deliveryFailed');
});

it('reuses timestamp naming and handles successive and rolled-back clock values', () => {
  const name = createQrNamer();
  const time = new Date(2026, 10, 29, 13, 56, 1, 7);
  expect(name('png', time)).toBe('qr-20261129-135601-007.png');
  expect(name('jpeg', time)).toBe('qr-20261129-135601-007-2.jpg');
  expect(name('svg', new Date(+time - 1))).toBe('qr-20261129-135601-007-3.svg');
});
