import type { effectExtents } from './geometry';
import type { StickerComposition } from './spec';

export function dilateAlpha(alpha: Uint8ClampedArray, width: number, height: number, radius: number) {
  const output = new Uint8ClampedArray(alpha.length);
  const horizontal = new Uint8ClampedArray(alpha.length);
  const deque = new Int32Array(width);
  let previousSpan = -1;
  // Each disk row is a horizontal max window. Rows with the same span share
  // a pass, and the deque evaluates each window in amortized constant time.
  for (let dy = 0; dy <= Math.min(radius, height - 1); dy++) {
    const span = Math.floor(Math.sqrt(radius ** 2 - dy ** 2));
    if (span !== previousSpan && span > 0) {
      for (let row = 0; row < alpha.length; row += width) {
        let head = 0, tail = 0, next = 0;
        for (let x = 0; x < width; x++) {
          while (next < width && next <= x + span) {
            while (tail > head && alpha[row + deque[tail - 1]] <= alpha[row + next]) tail--;
            deque[tail++] = next++;
          }
          while (deque[head] < x - span) head++;
          horizontal[row + x] = alpha[row + deque[head]];
        }
      }
    }
    previousSpan = span;
    const rowMax = span ? horizontal : alpha;
    const offset = dy * width;
    for (let i = 0; i < alpha.length - offset; i++) {
      const opposite = i + offset;
      output[i] = Math.max(output[i], rowMax[opposite]);
      output[opposite] = Math.max(output[opposite], rowMax[i]);
    }
  }
  return output;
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
  { stroke, cast, blur, dx, dy }: ReturnType<typeof effectExtents>,
) {
  const { width, height } = foreground.canvas;
  const pixels = foreground.getImageData(0, 0, width, height);
  if (!cast && !stroke) return pixels;
  const alpha = Uint8ClampedArray.from({ length: width * height }, (_, i) => pixels.data[4 * i + 3]);
  const expanded = stroke ? dilateAlpha(alpha, width, height, stroke) : alpha;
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
    const shifted = new Uint8ClampedArray(expanded.length);
    for (let y = Math.max(0, -dy); y < Math.min(height, height - dy); y++) {
      const x = Math.max(0, -dx);
      const first = y * width + x;
      const last = y * width + Math.min(width, width - dx);
      shifted.set(expanded.subarray(first, last), first + dy * width + dx);
    }
    add(blurAlpha(shifted, width, height, blur), settings.shadow.color, settings.shadow.opacity);
  }
  if (stroke) {
    // Source-over with the foreground recovers the dilated coverage exactly before rounding.
    const behind = Uint8ClampedArray.from(expanded, (value, i) =>
      alpha[i] === 255 ? 0 : 255 * (value - alpha[i]) / (255 - alpha[i]));
    add(behind, settings.outline.color);
  }
  output.drawImage(foreground.canvas, 0, 0);
  return output.getImageData(0, 0, width, height);
}
