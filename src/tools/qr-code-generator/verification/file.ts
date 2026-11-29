import { inspectImage } from '../../image/inspect-image';
import { mime } from '../../image/types';
import type { ExportSpec } from '../delivery/spec';
import type { Payload } from '../matrix/creative-matrix';
import { maxSvgBytes, qrMaxPixels, QrOutputError } from '../rendering/artwork';
import { verifyPixels } from './scan';

const svgMime = 'image/svg+xml';
const svgNamespace = 'http://www.w3.org/2000/svg';
const imageLimits = {
  bytes: qrMaxPixels ** 2 * 5 + 1024 ** 2,
  edge: qrMaxPixels,
  pixels: qrMaxPixels ** 2,
  totalBytes: qrMaxPixels ** 2 * 5 + 1024 ** 2,
  files: 1,
};

async function withCanvas<T>(size: number, use: (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) => Promise<T>) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new QrOutputError('deliveryFailed');
    return await use(canvas, context);
  } finally {
    canvas.width = canvas.height = 0;
  }
}

async function withSvgImage<T>(blob: Blob, size: number, signal: AbortSignal, use: (image: HTMLImageElement) => Promise<T>) {
  signal.throwIfAborted();
  const url = URL.createObjectURL(blob);
  const image = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      const abort = () => finish(signal.reason);
      const finish = (error?: unknown) => {
        signal.removeEventListener('abort', abort);
        image.onload = image.onerror = null;
        if (error) reject(error);
        else resolve();
      };
      signal.addEventListener('abort', abort, { once: true });
      image.onload = () => finish();
      image.onerror = () => finish(new QrOutputError('deliveryFailed'));
      image.src = url;
    });
    signal.throwIfAborted();
    if (image.naturalWidth !== size || image.naturalHeight !== size) throw new QrOutputError('deliveryFailed');
    return await use(image);
  } finally {
    URL.revokeObjectURL(url);
    image.removeAttribute('src');
  }
}

export function withSvgCanvas<T>(blob: Blob, size: number, signal: AbortSignal,
  use: (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) => Promise<T>) {
  return withSvgImage(blob, size, signal, image => withCanvas(size, (canvas, context) => {
    context.drawImage(image, 0, 0, size, size);
    return use(canvas, context);
  }));
}

export async function verifySvgStructure(blob: Blob, expectedSvg: string, size: number) {
  if (blob.type !== svgMime || blob.size > maxSvgBytes || blob.size !== expectedSvg.length) {
    throw new QrOutputError('deliveryFailed');
  }
  const source = await blob.text();
  // Only the exact, closed serializer output reaches the image loader.
  if (source !== expectedSvg) throw new QrOutputError('deliveryFailed');
  const xml = new DOMParser().parseFromString(source, svgMime);
  const root = xml.documentElement;
  const [background, paths] = root.children;
  const allows = (element: Element | undefined, name: string, attributes: readonly string[]) =>
    element?.namespaceURI === svgNamespace && element.localName === name &&
    element.attributes.length === attributes.length && attributes.every(attribute => element.hasAttribute(attribute));
  const isSolid = (element: Element) => /^#[0-9a-f]{6}$/i.test(element.getAttribute('fill') ?? '');
  const dimension = String(size);
  if (xml.childNodes.length !== 1 || !allows(root, 'svg', ['xmlns', 'width', 'height', 'viewBox']) ||
      root.getAttribute('width') !== dimension || root.getAttribute('height') !== dimension ||
      root.getAttribute('viewBox') !== `0 0 ${size} ${size}` || root.childNodes.length !== 2 ||
      !allows(background, 'rect', ['width', 'height', 'fill']) || background.childNodes.length !== 0 ||
      background.getAttribute('width') !== dimension || background.getAttribute('height') !== dimension || !isSolid(background) ||
      !allows(paths, 'g', ['shape-rendering']) || paths.getAttribute('shape-rendering') !== 'crispEdges' ||
      paths.childNodes.length !== paths.children.length || Array.from(paths.children).some(path =>
        !allows(path, 'path', ['fill', 'd']) || path.childNodes.length !== 0 || !isSolid(path))) {
    throw new QrOutputError('deliveryFailed');
  }
}

async function rasterFilePixels(blob: Blob, format: 'png' | 'jpeg', size: number, signal: AbortSignal) {
  if (blob.type !== mime[format]) throw new QrOutputError('deliveryFailed');
  try {
    const info = await inspectImage(blob, imageLimits.bytes, imageLimits);
    if (info.format !== format || info.width !== size || info.height !== size || info.orientation !== 1) {
      throw new QrOutputError('deliveryFailed');
    }
    signal.throwIfAborted();
    const bitmap = await createImageBitmap(blob);
    try {
      signal.throwIfAborted();
      if (bitmap.width !== size || bitmap.height !== size) throw new QrOutputError('deliveryFailed');
      return await withCanvas(size, async (_, context) => {
        context.drawImage(bitmap, 0, 0);
        return context.getImageData(0, 0, size, size);
      });
    } finally {
      bitmap.close();
    }
  } catch {
    signal.throwIfAborted();
    throw new QrOutputError('deliveryFailed');
  }
}

export async function verifyActualFile(blob: Blob, spec: ExportSpec, expectedSvg: string, expected: Payload, signal: AbortSignal) {
  signal.throwIfAborted();
  const { size, format } = spec;
  if (format === 'svg') {
    await verifySvgStructure(blob, expectedSvg, size);
    const pixels = await withSvgCanvas(blob, size, signal, async (_, context) => context.getImageData(0, 0, size, size));
    await verifyPixels(pixels, expected, signal);
  } else {
    const pixels = await rasterFilePixels(blob, format, size, signal);
    await verifyPixels(pixels, expected, signal);
  }
}
