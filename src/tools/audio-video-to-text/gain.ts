// A 250 ms control frame uses two neighbours on each side. Keep one
// extra future frame to interpolate through the next control point.
const size = 4000;
type Frame = { data: Float32Array; energy: number; peak: number };

function level(frames: Frame[], center: number) {
  let energy = 0, count = 0, peak = 0;
  for (const frame of frames.slice(Math.max(0, center - 2), center + 3)) {
    energy += frame.energy;
    count += frame.data.length;
    peak = Math.max(peak, frame.peak);
  }
  // Raise toward −24 dBFS, limited to +42 dB and 0.96 peak. Never attenuate.
  return Math.max(1, Math.min(10 ** 2.1, 0.96 / peak, 10 ** -1.2 / Math.sqrt(energy / count)));
}

export async function* enhanceSpeech(blocks: AsyncIterable<Float32Array>) {
  const frames: Frame[] = [];
  let pending = 0;
  function add(data: Float32Array) {
    let energy = 0, peak = 0;
    for (const value of data) {
      energy += value * value;
      peak = Math.max(peak, Math.abs(value));
    }
    frames.push({ data, energy, peak });
  }
  function emit() {
    const gain = level(frames, pending);
    const next = pending + 1 < frames.length ? level(frames, pending + 1) : gain;
    const delta = (next - gain) / size;
    const { data } = frames[pending];
    for (let i = 0; i < data.length; i++) data[i] *= gain + i * delta;
    if (pending < 2) pending++;
    else frames.shift();
    return data;
  }

  let buffer = new Float32Array(size), used = 0;
  for await (const block of blocks) {
    for (let i = 0; i < block.length;) {
      const count = Math.min(block.length - i, size - used);
      buffer.set(block.subarray(i, i + count), used);
      used += count;
      i += count;
      if (used === size) {
        add(buffer);
        if (frames.length - pending === 4) yield emit();
        buffer = new Float32Array(size);
        used = 0;
      }
    }
  }
  if (used) add(buffer.subarray(0, used));
  while (pending < frames.length) yield emit();
}
