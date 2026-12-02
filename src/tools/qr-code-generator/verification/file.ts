import { inspectImage } from '../../image/inspect-image';
import { mime } from '../../image/types';
import { qrPhotoMaxEdge, qrPhotoMaxZoom } from '../background';
import type { ExportSpec } from '../delivery/spec';
import type { Payload } from '../matrix/creative-matrix';
import { maxArtworkSvgBytes, maxHalftoneSvgBytes, maxSvgBytes, qrMaxPixels, QrOutputError, readEmbeddedPhoto } from '../rendering/artwork';
import { bodyClipId, bodyPaintId, bodyPatternId, finderMaskId, finderPaintId, type HexColor } from '../rendering/paint';
import { verifyPixels } from './scan';

const svgMime = 'image/svg+xml';
const svgNamespace = 'http://www.w3.org/2000/svg';
const maxHalftoneSide = 177 * 3;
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

async function withSvgImage<T>(blob: Blob, size: number, signal: AbortSignal, use: (image: HTMLImageElement) => T | Promise<T>) {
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

export function placeCanvasMatte(context: CanvasRenderingContext2D, size: number, color: HexColor) {
  context.save();
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = color;
  context.fillRect(0, 0, size, size);
  context.restore();
}

function allows(element: Element | undefined, name: string, attributes: readonly string[], empty = false): element is Element {
  return element?.namespaceURI === svgNamespace && element.localName === name &&
    element.attributes.length === attributes.length && attributes.every(attribute => element.hasAttribute(attribute)) &&
    element.childNodes.length === (empty ? 0 : element.children.length);
}

const valueOf = (element: Element, attribute: string) => element.getAttribute(attribute) ?? '';
const solid = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
const decimal = /^(?:0|[1-9]\d{0,3})(?:\.\d{1,6})?$/;
const numberIn = (value: string, limit: number, minimum = 0) =>
  decimal.test(value) && Number(value) >= minimum && Number(value) <= limit;
const attributesIn = (element: Element, names: readonly string[], limit: number, minimum = 0) =>
  names.every(name => numberIn(valueOf(element, name), limit, minimum));

function runPath(path: Element, size: number) {
  const data = valueOf(path, 'd');
  const run = /M(\d{1,4}) (\d{1,4})h(\d{1,4})v(\d{1,4})h-(\d{1,4})z/y;
  let end = 0;
  for (let match = run.exec(data); match; match = run.exec(data)) {
    const [x, y, width, height, back] = match.slice(1).map(Number);
    if (width < 1 || height < 1 || back !== width || x + width > size || y + height > size) return false;
    end = run.lastIndex;
  }
  return end > 0 && end === data.length;
}

function checkGradient(element: Element, size: number) {
  const linear = element.localName === 'linearGradient';
  const coords = linear ? ['x1', 'y1', 'x2', 'y2'] : ['cx', 'cy'];
  const units = valueOf(element, 'gradientUnits');
  const limit = units === 'objectBoundingBox' ? 1 : size;
  const checkRadius = linear || numberIn(valueOf(element, 'r'), limit * 1.5, 0.000001);
  const finder = /^finder-paint-[012]$/.test(valueOf(element, 'id'));
  return (units === 'objectBoundingBox' || units === 'userSpaceOnUse') &&
    allows(element, linear ? 'linearGradient' : 'radialGradient', ['id', 'gradientUnits', ...coords, ...(linear ? [] : ['r'])]) &&
    (!finder || units === 'userSpaceOnUse') && coords.every(name => {
      const value = valueOf(element, name);
      return numberIn(finder && value.startsWith('-') ? value.slice(1) : value, limit);
    }) && checkRadius &&
    element.children.length === 2 && Array.from(element.children).every((stop, index) =>
      allows(stop, 'stop', ['offset', 'stop-color'], true) && valueOf(stop, 'offset') === String(index) &&
      solid(valueOf(stop, 'stop-color')));
}

const coord = '\\d{1,4}(?:\\.\\d{1,3})?';
const pair = coord + ' ' + coord;
const curve = '(?:Q' + pair + ' ' + pair + ')?';
const connected = new RegExp('^M' + pair + 'H' + coord + curve + 'V' + coord + curve +
  'H' + coord + curve + 'V' + coord + curve + 'Z$');
const capsuleArc = 'A' + pair + ' 0 0 0 ' + pair;
const capsule = new RegExp('^M' + pair + 'L' + pair + capsuleArc + 'L' + pair + capsuleArc + 'Z$');

function checkPrimitive(element: Element, size: number, extras: readonly string[] = [], finder = false) {
  if (element.localName === 'circle') {
    return allows(element, 'circle', ['cx', 'cy', 'r', ...extras], true) && attributesIn(element, ['cx', 'cy'], size) &&
      attributesIn(element, ['r'], size, 0.001);
  }
  if (element.localName === 'rect') {
    const rounded = element.hasAttribute('rx');
    return allows(element, 'rect', ['x', 'y', 'width', 'height', ...(rounded ? ['rx'] : []), ...extras], true) &&
      attributesIn(element, ['x', 'y'], size) && attributesIn(element, ['width', 'height'], size, 0.001) &&
      (!rounded || numberIn(valueOf(element, 'rx'), Math.min(Number(valueOf(element, 'width')), Number(valueOf(element, 'height'))) / 2, 0.001));
  }
  if (element.localName === 'polygon') {
    const points = valueOf(element, 'points').split(' ');
    return allows(element, 'polygon', ['points', ...extras], true) && (points.length === 6 || (finder && points.length === 8)) && points.every(point => {
      const xy = point.split(',');
      return xy.length === 2 && xy.every(value => numberIn(value, size));
    });
  }
  const path = valueOf(element, 'd');
  return !finder && allows(element, 'path', ['d', ...extras], true) && path.length < 200 &&
    (connected.test(path) || capsule.test(path)) &&
    (path.match(/[\d.]+/g) ?? []).every(value => numberIn(value, size));
}

type Definitions = ReadonlyMap<string, Element>;

const url = (id: string) => 'url(#' + id + ')';
const uses = (value: string, defs: Definitions, id: string) => value === url(id) && defs.has(id);
const bodyFill = (value: string, defs: Definitions) => solid(value) || uses(value, defs, bodyPaintId);
const tiledBodyFill = (value: string, defs: Definitions) => bodyFill(value, defs) || uses(value, defs, bodyPatternId);

function checkPattern(pattern: Element, definitions: Definitions, size: number) {
  if (!allows(pattern, 'pattern', ['id', 'patternUnits', 'x', 'y', 'width', 'height']) ||
      valueOf(pattern, 'patternUnits') !== 'userSpaceOnUse' || pattern.children.length !== 1) return false;
  const start = valueOf(pattern, 'x');
  const edge = valueOf(pattern, 'width');
  const tile = pattern.children[0];
  return start === valueOf(pattern, 'y') && edge === valueOf(pattern, 'height') &&
    /^\d{1,4}$/.test(start) && /^\d{1,4}$/.test(edge) && +edge >= 1 && +start + +edge <= size &&
    allows(tile, 'rect', ['width', 'height', 'fill'], true) && valueOf(tile, 'width') === edge &&
    valueOf(tile, 'height') === edge && uses(valueOf(tile, 'fill'), definitions, bodyPaintId) &&
    valueOf(definitions.get(bodyPaintId)!, 'gradientUnits') === 'objectBoundingBox';
}

function checkDefinitions(defs: Element | undefined, size: number, halftone: boolean) {
  const definitions = new Map<string, Element>();
  if (!defs) return definitions;
  if (!allows(defs, 'defs', []) || defs.children.length < 1 || defs.children.length > 8) return null;
  for (const item of defs.children) {
    const id = valueOf(item, 'id');
    if (definitions.has(id)) return null;
    definitions.set(id, item);
    if (id === bodyPaintId || /^finder-paint-[012]$/.test(id)) {
      if (!checkGradient(item, halftone && id === bodyPaintId ? maxHalftoneSide : size)) return null;
    } else if (id === bodyClipId) {
      if (!allows(item, 'clipPath', ['id']) || item.children.length !== 1 ||
          !allows(item.children[0], 'path', ['d'], true) || !runPath(item.children[0], size)) return null;
    } else if (/^finder-mask-[012]$/.test(id)) {
      if (!checkFinderMask(item, size)) return null;
    } else if (id !== bodyPatternId) return null;
  }
  const pattern = definitions.get(bodyPatternId);
  return !pattern || checkPattern(pattern, definitions, size) ? definitions : null;
}

function checkCreative(body: Element, size: number, definitions: Definitions) {
  const clip = body.hasAttribute('clip-path');
  const fill = valueOf(body, 'fill');
  return allows(body, 'g', ['fill', 'opacity', ...(clip ? ['clip-path'] : [])]) && bodyFill(fill, definitions) &&
    (!clip || uses(valueOf(body, 'clip-path'), definitions, bodyClipId)) &&
    numberIn(valueOf(body, 'opacity'), 1, 0.05) && body.children.length <= 177 * 177 &&
    Array.from(body.children).every(element => checkBodyMark(element, size, definitions));
}

function checkBodyMark(element: Element, size: number, definitions: Definitions) {
  const extras: string[] = [];
  if (element.hasAttribute('opacity')) {
    if (!numberIn(valueOf(element, 'opacity'), 1, 0.000001)) return false;
    extras.push('opacity');
  }
  if (element.localName === 'line') {
    const coords = ['x1', 'y1', 'x2', 'y2'];
    return allows(element, 'line', [...coords, 'stroke', 'stroke-width', 'stroke-linecap', ...extras], true) &&
      attributesIn(element, coords, size) && bodyFill(valueOf(element, 'stroke'), definitions) &&
      numberIn(valueOf(element, 'stroke-width'), size, 0.001) && valueOf(element, 'stroke-linecap') === 'round';
  }
  if (element.hasAttribute('fill')) {
    if (!solid(valueOf(element, 'fill'))) return false;
    extras.push('fill');
  }
  return checkPrimitive(element, size, extras);
}

function checkHalftone(element: Element, size: number, definitions: Definitions) {
  if (!allows(element, 'g', ['fill', 'transform']) || !tiledBodyFill(valueOf(element, 'fill'), definitions) || element.children.length !== 2) return false;
  const match = /^translate\((\d{1,4}) (\d{1,4})\) scale\((\d{1,3}(?:\.\d{1,9})?)\)$/.exec(valueOf(element, 'transform'));
  if (!match || match[1] !== match[2] || +match[1] >= size / 2 || +match[3] < 0.66 || +match[3] > size / 3) return false;
  return [0.88, 1.02].every((width, index) => {
    const path = element.children[index];
    if (!allows(path, 'path', ['d'], true)) return false;
    const exact = String(width).replace('.', '\\.');
    const pattern = new RegExp('M(\\d{1,3}) (\\d{1,3})h' + exact + 'v' + exact + 'h-' + exact + 'z', 'y');
    const source = valueOf(path, 'd');
    let end = 0;
    let previous = -1;
    for (let run = pattern.exec(source); run; run = pattern.exec(source)) {
      const x = +run[1], y = +run[2];
      const center = x % 3 === 1 && y % 3 === 1;
      const order = y * maxHalftoneSide + x;
      if (x >= maxHalftoneSide || y >= maxHalftoneSide || (index === 1) !== center || order <= previous) return false;
      previous = order;
      end = pattern.lastIndex;
    }
    return end === source.length;
  });
}

function checkFinderMarks(container: Element, edge: number, ink: string, paper: string) {
  return container.children.length >= 1 && container.children.length <= 25 && Array.from(container.children).every(element => {
    const fill = element.getAttribute('fill');
    const pen = element.getAttribute('stroke');
    const dash = element.getAttribute('stroke-dasharray');
    const opacity = element.getAttribute('opacity');
    const extras: string[] = [];
    if (fill !== null) {
      if (fill !== paper && fill !== 'none') return false;
      extras.push('fill');
    }
    if (pen !== null) {
      if (pen !== ink || fill !== 'none' || !['rect', 'circle'].includes(element.localName) ||
          !numberIn(valueOf(element, 'stroke-width'), edge, 0.001)) return false;
      extras.push('stroke', 'stroke-width');
    } else if (fill === 'none') return false;
    if (dash !== null) {
      const lengths = dash.split(' ');
      if (!pen || element.localName !== 'circle' || lengths.length !== 2 ||
          !lengths.every(length => numberIn(length, edge, 0.001))) return false;
      extras.push('stroke-dasharray');
    }
    if (opacity !== null) {
      if (!pen || !numberIn(opacity, 1, 0.000001)) return false;
      extras.push('opacity');
    }
    return checkPrimitive(element, edge, extras, true);
  });
}

function checkFinderMask(mask: Element, size: number) {
  if (!allows(mask, 'mask', ['id', 'maskUnits', 'maskContentUnits', 'x', 'y', 'width', 'height']) ||
      valueOf(mask, 'maskUnits') !== 'userSpaceOnUse' || valueOf(mask, 'maskContentUnits') !== 'userSpaceOnUse' ||
      valueOf(mask, 'x') !== '0' || valueOf(mask, 'y') !== '0' || mask.children.length !== 1) return false;
  const edge = valueOf(mask, 'width');
  const stencil = mask.children[0];
  return edge === valueOf(mask, 'height') && /^\d{1,4}$/.test(edge) && +edge >= 14 && +edge <= size && +edge % 7 === 0 &&
    allows(stencil, 'g', ['fill']) && valueOf(stencil, 'fill') === '#ffffff' &&
    checkFinderMarks(stencil, +edge, '#ffffff', '#000000');
}

function checkFinderViewport(viewport: Element, size: number, ink: string, paper: string, definitions: Definitions, index: number) {
  const gradient = viewport.hasAttribute('fill');
  if (!allows(viewport, 'svg', ['x', 'y', 'width', 'height', 'overflow', ...(gradient ? ['fill'] : [])]) ||
      valueOf(viewport, 'overflow') !== 'hidden' ||
      !['x', 'y', 'width', 'height'].every(name => /^\d{1,4}$/.test(valueOf(viewport, name)))) return false;
  const localInk = gradient ? valueOf(viewport, 'fill') : ink;
  if (gradient && !uses(localInk, definitions, finderPaintId(index))) return false;
  const edge = valueOf(viewport, 'width');
  const x = Number(valueOf(viewport, 'x'));
  const y = Number(valueOf(viewport, 'y'));
  if (+edge < 14 || +edge % 7 !== 0 || edge !== valueOf(viewport, 'height') || x + +edge > size || y + +edge > size) return false;
  const first = viewport.children[0];
  if (!first?.hasAttribute('mask')) return checkFinderMarks(viewport, +edge, localInk, paper);
  const mask = definitions.get(finderMaskId(index));
  return !!mask && valueOf(mask, 'width') === edge && viewport.children.length === 1 &&
    allows(first, 'rect', ['x', 'y', 'width', 'height', 'mask'], true) &&
    valueOf(first, 'x') === '0' && valueOf(first, 'y') === '0' &&
    valueOf(first, 'width') === edge && valueOf(first, 'height') === edge &&
    uses(valueOf(first, 'mask'), definitions, finderMaskId(index));
}

function checkFinderLayer(layer: Element, size: number, paper: string, definitions: Definitions) {
  const ink = valueOf(layer, 'fill');
  if (!allows(layer, 'g', ['fill']) || !solid(ink) || layer.children.length !== 3) return false;
  const [topLeft, topRight, bottomLeft] = layer.children;
  const start = valueOf(topLeft, 'x');
  const far = valueOf(topRight, 'x');
  return start === valueOf(topLeft, 'y') && start === valueOf(topRight, 'y') &&
    start === valueOf(bottomLeft, 'x') && far === valueOf(bottomLeft, 'y') &&
    Number(far) >= Number(start) + Number(valueOf(topLeft, 'width')) &&
    Array.from(layer.children).every((viewport, index) => valueOf(viewport, 'width') === valueOf(topLeft, 'width') &&
      checkFinderViewport(viewport, size, ink, paper, definitions, index));
}

function checkPhoto(photo: Element, size: number) {
  if (!allows(photo, 'image', ['x', 'y', 'width', 'height', 'opacity', 'preserveAspectRatio', 'href'], true) ||
      valueOf(photo, 'preserveAspectRatio') !== 'none' || !numberIn(valueOf(photo, 'opacity'), 1, 0) ||
      !readEmbeddedPhoto(valueOf(photo, 'href'))) return false;
  const placement = ['x', 'y', 'width', 'height'].map(name => valueOf(photo, name));
  const bound = size * qrPhotoMaxEdge * qrPhotoMaxZoom;
  return placement.every((number, index) => /^-?(?:0|[1-9]\d{0,7})(?:\.\d{1,3})?$/.test(number) &&
    Math.abs(+number) <= bound && (index < 2 || +number > 0));
}

export async function verifySvgStructure(blob: Blob, expectedSvg: string, size: number) {
  if (blob.type !== svgMime || blob.size > maxArtworkSvgBytes || blob.size !== expectedSvg.length) {
    throw new QrOutputError('deliveryFailed');
  }
  const source = await blob.text();
  // Only the exact, closed serializer output reaches the image loader.
  if (source !== expectedSvg) throw new QrOutputError('deliveryFailed');
  const xml = new DOMParser().parseFromString(source, svgMime);
  const root = xml.documentElement;
  const children = Array.from(root.children);
  const background = children[0]?.localName === 'rect' ? children.shift() : undefined;
  const finders = children.at(-1)?.hasAttribute('fill') ? children.pop() : undefined;
  const layers = children.pop();
  const defs = children[0]?.localName === 'defs' ? children.shift() : undefined;
  const photo = children[0]?.localName === 'image' ? children.shift() : undefined;
  const body = children.shift();
  const dimension = String(size);
  const drawingSize = Number(/^0 0 ([1-9]\d{0,3}) \1$/.exec(valueOf(root, 'viewBox'))?.[1]);
  const drawingDimension = String(drawingSize);
  const halftone = body?.hasAttribute('transform') ?? false;
  const definitions = checkDefinitions(defs, drawingSize, halftone);
  const paper = background ? valueOf(background, 'fill') : '';
  if (xml.childNodes.length !== 1 || !allows(root, 'svg', ['xmlns', 'width', 'height', 'viewBox', ...(photo ? ['overflow'] : [])]) ||
      (photo && valueOf(root, 'overflow') !== 'hidden') ||
      root.getAttribute('width') !== dimension || root.getAttribute('height') !== dimension ||
      !(drawingSize >= size && drawingSize <= qrMaxPixels) || children.length !== 0 || !definitions ||
      (background && (!allows(background, 'rect', ['width', 'height', 'fill'], true) ||
        valueOf(background, 'width') !== drawingDimension || valueOf(background, 'height') !== drawingDimension || !solid(paper))) ||
      (photo && !checkPhoto(photo, drawingSize)) ||
      blob.size - (photo ? valueOf(photo, 'href').length : 0) > (halftone ? maxHalftoneSvgBytes : maxSvgBytes) + (photo ? 256 : 0) ||
      (body && !(halftone ? checkHalftone(body, drawingSize, definitions) : checkCreative(body, drawingSize, definitions))) ||
      (finders && !checkFinderLayer(finders, drawingSize, photo ? '' : paper, definitions)) ||
      !allows(layers, 'g', ['shape-rendering']) || layers.getAttribute('shape-rendering') !== 'crispEdges' ||
      layers.children.length > 5 || Array.from(layers.children).some(path =>
        !allows(path, 'path', ['fill', 'd'], true) || !tiledBodyFill(valueOf(path, 'fill'), definitions) || !runPath(path, drawingSize))) {
    throw new QrOutputError('deliveryFailed');
  }
}

async function withRasterImage<T>(blob: Blob, format: 'png' | 'jpeg', size: number, signal: AbortSignal,
  use: (bitmap: ImageBitmap) => T | Promise<T>) {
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
      return await use(bitmap);
    } finally {
      bitmap.close();
    }
  } catch {
    signal.throwIfAborted();
    throw new QrOutputError('deliveryFailed');
  }
}

export async function verifyFileFormat(blob: Blob, spec: ExportSpec, expectedSvg: string, signal: AbortSignal) {
  signal.throwIfAborted();
  const { size, format } = spec;
  if (format === 'svg') {
    await verifySvgStructure(blob, expectedSvg, size);
    await withSvgImage(blob, size, signal, () => {});
  } else {
    await withRasterImage(blob, format, size, signal, () => {});
  }
}

// Scan probes for research evidence use this separately from user downloads.
export async function verifyActualFile(blob: Blob, spec: ExportSpec, expectedSvg: string, expected: Payload, signal: AbortSignal) {
  signal.throwIfAborted();
  const { size, format } = spec;
  if (format === 'svg') {
    await verifySvgStructure(blob, expectedSvg, size);
    const pixels = await withSvgCanvas(blob, size, signal, async (_, context) => {
      placeCanvasMatte(context, size, '#ffffff');
      return context.getImageData(0, 0, size, size);
    });
    await verifyPixels(pixels, expected, signal);
  } else {
    const pixels = await withRasterImage(blob, format, size, signal, bitmap => withCanvas(size, async (_, context) => {
      context.drawImage(bitmap, 0, 0);
      if (format === 'png') placeCanvasMatte(context, size, '#ffffff');
      return context.getImageData(0, 0, size, size);
    }));
    await verifyPixels(pixels, expected, signal);
  }
}
