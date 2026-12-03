import type { Dimensions, Model, Probability } from './protocol';

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const mean = [0.485, 0.456, 0.406];
const std = [0.229, 0.224, 0.225];

export function normalizeInput(rgba: Uint8ClampedArray, model: Model) {
  let maximum = 255;
  if (model === 'u2netp') {
    maximum = 1e-6;
    for (let i = 0; i < rgba.length; i += 4) {
      maximum = Math.max(maximum, rgba[i], rgba[i + 1], rgba[i + 2]);
    }
  }
  const plane = rgba.length / 4;
  const data = new Float32Array(3 * plane);
  for (let channel = 0; channel < 3; channel++) {
    for (let pixel = 0; pixel < plane; pixel++) {
      data[channel * plane + pixel] = (rgba[4 * pixel + channel] / maximum - mean[channel]) / std[channel];
    }
  }
  return data;
}

export function modelProbability(scores: Float32Array, size: number, model: Model): Probability {
  if (scores.length !== size * size) throw new Error('Unexpected model score count.');
  const values = new Float32Array(scores.length);
  for (let i = 0; i < scores.length; i++) {
    const score = scores[i];
    if (!Number.isFinite(score)) throw new Error('Model scores contain non-finite values.');
    values[i] = model === 'birefnet' ? 1 / (1 + Math.exp(-score)) : clamp01(score);
  }
  return { width: size, height: size, values };
}

function axis(target: number, size: number) {
  const indices = new Int32Array(target);
  const fractions = new Float32Array(target);
  for (let i = 0; i < target; i++) {
    // Invert the model's stretch using pixel centers, clamping at the image edges.
    const at = Math.min(size - 1, Math.max(0, (i + 0.5) * size / target - 0.5));
    indices[i] = Math.floor(at);
    fractions[i] = at - indices[i];
  }
  return { indices, fractions };
}

// Keep the original model grid intact for later editing. Only the PNG uses source alpha.
export function applyInitialMask(
  rgba: Uint8ClampedArray, { width, height }: Dimensions, grid: Probability, model: Model,
) {
  const mask = new Uint8ClampedArray(width * height);
  const columns = axis(width, grid.width);
  const rows = axis(height, grid.height);
  const quick = model === 'u2netp';
  for (let y = 0; y < height; y++) {
    const y0 = rows.indices[y];
    const row0 = y0 * grid.width;
    const row1 = Math.min(y0 + 1, grid.height - 1) * grid.width;
    const dy = rows.fractions[y];
    for (let x = 0; x < width; x++) {
      const x0 = columns.indices[x];
      const x1 = Math.min(x0 + 1, grid.width - 1);
      const dx = columns.fractions[x];
      const top = grid.values[row0 + x0] * (1 - dx) + grid.values[row0 + x1] * dx;
      const bottom = grid.values[row1 + x0] * (1 - dx) + grid.values[row1 + x1] * dx;
      const probability = top * (1 - dy) + bottom * dy;
      const alpha = quick ? clamp01((probability - 0.05) / (0.85 - 0.05)) : probability;
      const index = y * width + x;
      mask[index] = Math.round(255 * alpha);
      rgba[index * 4 + 3] *= alpha;
    }
  }
  return mask;
}
