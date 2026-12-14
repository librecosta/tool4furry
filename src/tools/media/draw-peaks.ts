import type { Peaks } from './pcm';

export function drawPeaks(ctx: CanvasRenderingContext2D, duration: number, overview: Peaks,
  width: number, dpr: number, left = 0, detail?: Peaks) {
  const canvas = ctx.canvas;
  if (!width || !dpr) return;
  const center = canvas.height / 2;
  const stride = Math.max(2, Math.round(dpr * 3));
  const scale = duration / width;
  ctx.beginPath();
  ctx.lineWidth = Math.max(1, dpr);
  ctx.strokeStyle = getComputedStyle(canvas).color;
  for (let x = 0; x < canvas.width; x += stride) {
    const from = (left + x / dpr) * scale;
    const to = (left + (x + stride) / dpr) * scale;
    const peaks = detail && from >= detail.from && to <= detail.to ? detail : overview;
    const bins = peaks.max.length / (peaks.to - peaks.from);
    const first = Math.max(0, Math.min(peaks.max.length - 1, Math.floor((from - peaks.from) * bins)));
    const last = Math.min(peaks.max.length, Math.max(first + 1, Math.ceil((to - peaks.from) * bins)));
    let min = 0, max = 0;
    for (let index = first; index < last; index++) {
      min = Math.min(min, peaks.min[index]);
      max = Math.max(max, peaks.max[index]);
    }
    ctx.moveTo(x + 0.5, center - Math.max(max * center * 0.9, 0.6));
    ctx.lineTo(x + 0.5, center - Math.min(min * center * 0.9, -0.6));
  }
  ctx.stroke();
}
