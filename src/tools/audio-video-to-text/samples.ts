export const rate = 16_000;

type Block = { source: number; size: number; data: Float32Array[] };

// Only stereo and known 5.1 (L, R, C, LFE, Ls, Rs) reach the mixer.
function mix(block: Block, i: number) {
  const planes = block.data;
  if (planes.length === 1) return planes[0][i];
  if (planes.length === 2) return (planes[0][i] + planes[1][i]) / 2;
  return (planes[0][i] + planes[1][i] + 2 * planes[2][i] + planes[4][i] + planes[5][i]) / 6;
}

// A normalized, windowed sinc for each fractional position. Retain filter
// history across decoder packets, including the lookahead for downsampling.
function filters(sourceRate: number, radius: number) {
  const cutoff = Math.min(1, rate / sourceRate) * 0.94;
  return Array.from({ length: 256 }, (_, phase) => {
    const taps = new Float32Array(2 * radius);
    let sum = 0;
    for (let i = 0; i < taps.length; i++) {
      const x = i - radius + 1 - phase / 256;
      const a = Math.PI * x * cutoff;
      sum += taps[i] = (a ? Math.sin(a) / a : 1) * (1 + Math.cos(Math.PI * x / radius));
    }
    for (let i = 0; i < taps.length; i++) taps[i] /= sum;
    return taps;
  });
}

export async function* resample(blocks: AsyncIterable<Block>, sourceRate: number) {
  const radius = sourceRate === rate ? 0 : Math.ceil(10 * Math.max(1, sourceRate / rate));
  const bank = radius ? filters(sourceRate, radius) : [];
  const ring = new Float32Array(2 * radius + 1);
  let input = 0, output = 0, filled = 0;
  let chunk = new Float32Array(rate);

  // Use absolute frame indices. No per-packet rounding of output lengths.
  function* feed(end: number, block?: Block, limit = Infinity) {
    for (; input < end; input++) {
      ring[input % ring.length] = block ? mix(block, input - block.source) : 0;
      while (output < limit) {
        const position = output * sourceRate;
        const frame = Math.floor(position / rate);
        if (frame + radius > input) break;
        let value = 0;
        if (radius) {
          const taps = bank[Math.floor(position % rate * 256 / rate)];
          const first = frame - radius + 1;
          for (let i = Math.max(0, -first); i < taps.length; i++)
            value += taps[i] * ring[(first + i) % ring.length];
        } else value = ring[0];
        chunk[filled++] = value;
        output++;
        if (filled === chunk.length) {
          yield chunk;
          filled = 0;
          chunk = new Float32Array(rate);
        }
      }
    }
  }

  let decoded = false;
  for await (const block of blocks) {
    decoded = true;
    // Insert silence for timestamp gaps and consume overlapping samples once.
    yield* feed(block.source);
    yield* feed(block.source + block.size, block);
  }
  if (!decoded) throw new Error('No decoded samples');
  yield* feed(input + radius, undefined, Math.round(input * rate / sourceRate));
  if (filled) yield chunk.subarray(0, filled);
}

const frame = 320;

export async function* speech(blocks: AsyncIterable<Float32Array>) {
  let start = 0, found = false;
  for await (const block of blocks) {
    if (!found) {
      const first = block.findIndex(value => value !== 0);
      if (first === -1) {
        start += block.length;
        continue;
      }
      // Full chunks are one second, hence aligned to 20 ms frames.
      const skip = Math.floor(first / frame) * frame;
      const offset = start + skip >= rate / 2 ? skip : 0;
      start += offset;
      found = true;
      yield { start, samples: block.subarray(offset) };
    } else yield { start, samples: block };
  }
}

// Search ±2 s around the target. Compare the middle 200 ms with both
// neighboring 900 ms intervals, charging 2 dB per second away from target.
function pause(samples: Float32Array, target: number) {
  const base = target - 3 * rate;
  const energy = new Float64Array(301);
  for (let j = 0; j < 300; j++) {
    let power = 0;
    for (let i = base + j * frame; i < base + (j + 1) * frame; i++) power += samples[i] ** 2;
    energy[j + 1] = energy[j] + power / frame;
  }
  let best = Infinity, cut = target;
  for (let j = 50; j <= 250; j++) {
    const center = (energy[j + 5] - energy[j - 5]) / 10;
    const side = Math.min(energy[j - 5] - energy[j - 50], energy[j + 50] - energy[j + 5]) / 45;
    const cost = 10 * Math.log10((center + 1e-14) / (side + 1e-14)) + 2 * Math.abs(j - 150) * frame / rate;
    if (cost < best) { best = cost; cut = base + j * frame; }
  }
  return cut;
}

export async function* windows(blocks: AsyncIterable<Float32Array>) {
  const buffer = new Float32Array(34 * rate);
  let used = 0, start = 0;
  for await (const block of blocks) {
    buffer.set(block, used);
    used += block.length;
    // Preserve at least 7 s around the target for a short final window.
    if (used >= 33 * rate) {
      const end = pause(buffer, 26 * rate);
      yield { start, samples: buffer.slice(0, end) };
      buffer.copyWithin(0, end, used);
      start += end;
      used -= end;
    }
  }
  if (used > 28 * rate) {
    const end = pause(buffer, used - 7 * rate);
    yield { start, samples: buffer.slice(0, end) };
    start += end;
    buffer.copyWithin(0, end, used);
    used -= end;
  }
  if (used) yield { start, samples: buffer.slice(0, used) };
}
