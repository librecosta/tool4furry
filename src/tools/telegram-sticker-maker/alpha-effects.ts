import type { effectExtents } from './geometry';
import type { StickerComposition } from './spec';

// Choose a contour per connected component so deliberately translucent details
// can have a solid stroke even when the same image also has opaque parts.
function outlineSeeds(alpha: Uint8ClampedArray, width: number, height: number) {
  let peak = 0;
  for (const value of alpha) peak = Math.max(peak, value);
  const floor = Math.min(8, Math.max(1, Math.ceil(peak / 2)));
  const stride = width + 2;
  // A clear border lets diagonal pixels connect without wrapping across rows.
  const seeds = new Uint8Array(stride * (height + 2));
  const opacity = new Uint8Array(seeds.length);
  const sampleRadius = width >= 256 || height >= 256 ? 3 : 2;
  for (let y = 0; y < height; y++) {
    const row = (y + 1) * stride + 1;
    for (let x = 0; x < width; x++) {
      const value = alpha[y * width + x];
      opacity[row + x] = value;
      if (value >= floor) seeds[row + x] = 1;
    }
  }

  const queue = new Int32Array(alpha.length);
  const adjacent = [-stride - 1, -stride, -stride + 1, -1, 1, stride - 1, stride, stride + 1];
  for (let start = stride + 1; start < seeds.length - stride; start++) {
    if (seeds[start] !== 1) continue;
    let size = 1, componentPeak = opacity[start];
    seeds[start] = 2;
    queue[0] = start;
    for (let next = 0; next < size; next++) {
      const index = queue[next];
      if (componentPeak < 255) componentPeak = Math.max(componentPeak, opacity[index]);
      for (const offset of adjacent) {
        const neighbor = index + offset;
        if (seeds[neighbor] !== 1) continue;
        seeds[neighbor] = 2;
        queue[size++] = neighbor;
      }
    }
    const threshold = Math.min(128, Math.ceil(componentPeak / 2));
    for (let i = 0; i < size; i++) {
      const index = queue[i];
      const value = opacity[index];
      if (value >= threshold || isFaintRidge(index, value)) seeds[index] = 3;
    }
  }
  return seeds;

  // A translucent detail can touch an opaque subject. Keep local ridges and
  // plateaus, while rejecting broad soft slopes and isolated low-alpha peaks.
  function isFaintRidge(index: number, value: number) {
    if (value < 32) return false;
    const x = index % stride;
    const y = Math.floor(index / stride);
    const limit = value * 8 / 7;
    let support = 0;
    for (let row = Math.max(1, y - sampleRadius); row <= Math.min(height, y + sampleRadius); row++) {
      for (let col = Math.max(1, x - sampleRadius); col <= Math.min(width, x + sampleRadius); col++) {
        const neighbor = opacity[row * stride + col];
        if (neighbor > limit) return false;
        if (neighbor >= value * 7 / 8) support++;
      }
    }
    return support >= 4;
  }
}

export function outlineCoverage(alpha: Uint8ClampedArray, width: number, height: number, radius: number) {
  const seeds = outlineSeeds(alpha, width, height);
  const stride = width + 2;
  const outer = radius + 1;
  const fullDistance = radius ** 2;
  const outerDistance = outer ** 2;
  const horizontal = new Int32Array(alpha.length);
  const coverage = new Uint8ClampedArray(alpha.length);

  // First measure horizontal squared distance to the nearest seed on each row.
  for (let y = 0; y < height; y++) {
    const row = y * width;
    const seedRow = (y + 1) * stride + 1;
    let distance = outer;
    for (let x = 0; x < width; x++) {
      distance = seeds[seedRow + x] === 3 ? 0 : Math.min(distance + 1, outer);
      horizontal[row + x] = distance ** 2;
    }
    distance = outer;
    for (let x = width - 1; x >= 0; x--) {
      distance = seeds[seedRow + x] === 3 ? 0 : Math.min(distance + 1, outer);
      horizontal[row + x] = Math.min(horizontal[row + x], distance ** 2);
    }
  }

  // In each column, keep the lower envelope of row distances plus (y - row)².
  // Its breakpoints identify the nearest contour pixel in linear time.
  const rows = new Int32Array(height);
  const breaks = new Float64Array(height);
  for (let x = 0; x < width; x++) {
    let last = -1;
    for (let y = 0; y < height; y++) {
      const distance = horizontal[y * width + x];
      if (distance >= outerDistance) continue;
      let start = -Infinity;
      while (last >= 0) {
        const previous = rows[last];
        start = (distance - horizontal[previous * width + x]) / (2 * (y - previous)) + (y + previous) / 2;
        if (start > breaks[last]) break;
        last--;
      }
      rows[++last] = y;
      breaks[last] = last === 0 ? -Infinity : start;
    }
    if (last < 0) continue;
    let nearest = 0;
    for (let y = 0; y < height; y++) {
      const index = y * width + x;
      if (horizontal[index] === 0) {
        coverage[index] = alpha[index];
        continue;
      }
      while (nearest < last && breaks[nearest + 1] < y) nearest++;
      const row = rows[nearest];
      const squared = horizontal[row * width + x] + (y - row) ** 2;
      // Keep an opaque band and antialias only the outermost pixel.
      if (squared <= fullDistance) coverage[index] = 255;
      else if (squared < outerDistance) coverage[index] = 255 * (outer - Math.sqrt(squared));
    }
  }
  return coverage;
}

// Three separable box passes give a soft shadow with finite support.
export function blurAlpha(alpha: Uint8ClampedArray, width: number, height: number, radius: number) {
  let source = alpha;
  for (let pass = 0; pass < 3 && radius > 0; pass++) {
    for (const horizontal of [true, false]) {
      const output = new Uint8ClampedArray(alpha.length);
      const length = horizontal ? width : height;
      const lines = horizontal ? height : width;
      const stride = horizontal ? 1 : width;
      const step = horizontal ? width : 1;
      for (let line = 0; line < lines; line++) {
        const start = line * step;
        let sum = 0;
        for (let i = 0; i < Math.min(radius, length); i++) sum += source[start + i * stride];
        for (let i = 0; i < length; i++) {
          if (i + radius < length) sum += source[start + (i + radius) * stride];
          if (i > radius) sum -= source[start + (i - radius - 1) * stride];
          output[start + i * stride] = sum / (radius * 2 + 1);
        }
      }
      source = output;
    }
  }
  return source;
}

export function surface(width: number, height: number) {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D is unavailable.');
  return context;
}

export function applyEffects(
  foreground: OffscreenCanvasRenderingContext2D, settings: StickerComposition,
  { stroke, cast, blur, dy }: ReturnType<typeof effectExtents>,
) {
  const { width, height } = foreground.canvas;
  const pixels = foreground.getImageData(0, 0, width, height);
  if (!cast && !stroke) return pixels;
  const alpha = new Uint8ClampedArray(width * height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = pixels.data[4 * i + 3];
  const coverage = stroke ? outlineCoverage(alpha, width, height, stroke) : alpha;
  const output = surface(width, height);
  const layer = surface(width, height);
  const sample = layer.createImageData(width, height);

  function add(mask: Uint8ClampedArray, color: string, opacity = 1) {
    for (let i = 0; i < mask.length; i++) sample.data[4 * i + 3] = mask[i];
    layer.putImageData(sample, 0, 0);
    layer.globalCompositeOperation = 'source-in';
    layer.fillStyle = color;
    layer.fillRect(0, 0, width, height);
    output.globalAlpha = opacity;
    output.drawImage(layer.canvas, 0, 0);
    output.globalAlpha = 1;
  }

  if (cast) {
    const shifted = new Uint8ClampedArray(coverage.length);
    const offset = dy * width;
    shifted.set(coverage.subarray(0, coverage.length - offset), offset);
    add(blurAlpha(shifted, width, height, blur), '#000000', settings.shadow.opacity);
  }
  if (stroke) {
    const behind = new Uint8ClampedArray(coverage.length);
    let clipped = false;
    for (let i = 0; i < coverage.length; i++) {
      const value = coverage[i];
      const original = alpha[i];
      // Clip only the soft fringe outside the stroke. Inside it the source
      // keeps its contribution, with enough color behind it to fill the band.
      if (original > value) {
        pixels.data[4 * i + 3] = value;
        clipped = true;
      } else if (original < value) {
        behind[i] = 255 * (value - original) / (255 - original);
      }
    }
    if (clipped) foreground.putImageData(pixels, 0, 0);
    add(behind, settings.outline.color);
  }
  output.drawImage(foreground.canvas, 0, 0);
  return output.getImageData(0, 0, width, height);
}
