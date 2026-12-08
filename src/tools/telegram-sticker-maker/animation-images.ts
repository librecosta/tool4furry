import { surface } from './alpha-effects';

export type ImageSequence = {
  width: number; height: number; loops: number; times: number[]; duration: number;
  images(from: number, to: number): AsyncGenerator<{ index: number; image: CanvasImageSource }>;
  close(): void;
};

export async function fallbackSequence(data: ArrayBuffer, format: 'gif' | 'apng'): Promise<ImageSequence> {
  if (format === 'gif') {
    const { parseGIF, decompressFrame } = await import('gifuct-js');
    const gif = parseGIF(data);
    const { width, height } = gif.lsd;
    const items = gif.frames.filter(frame => 'image' in frame);
    const times: number[] = [];
    let duration = 0;
    for (const frame of items) {
      times.push(duration);
      duration += Math.max(20, (frame.gce?.delay || 10) * 10) / 1000;
    }
    const extension = gif.frames.find(frame => 'application' in frame && frame.application.id === 'NETSCAPE2.0');
    const blocks = extension && 'application' in extension ? extension.application.blocks : undefined;
    const count = blocks?.length === 3 ? blocks[1] + 256 * blocks[2] : undefined;
    return {
      width, height, times, duration, loops: count === 0 ? Infinity : count ?? 0,
      async *images(from, to) {
        const ctx = surface(width, height);
        const transparent = items.some(frame => frame.gce?.extras.transparentColorGiven);
        const background = gif.gct?.[gif.lsd.backgroundColorIndex];
        const clear = (x: number, y: number, w: number, h: number) => {
          ctx.clearRect(x, y, w, h);
          if (!transparent && background) {
            ctx.fillStyle = 'rgb(' + background.join(' ') + ')';
            ctx.fillRect(x, y, w, h);
          }
        };
        const patch = surface(1, 1);
        try {
          clear(0, 0, width, height);
          for (let index = 0; index < to; index++) {
            const frame = decompressFrame(items[index], gif.gct, true);
            const { left, top, width: w, height: h } = frame.dims;
            const saved = frame.disposalType === 3 ? ctx.getImageData(left, top, w, h) : undefined;
            patch.canvas.width = w;
            patch.canvas.height = h;
            const image = patch.createImageData(w, h);
            image.data.set(frame.patch);
            patch.putImageData(image, 0, 0);
            ctx.drawImage(patch.canvas, left, top);
            if (index >= from) yield { index, image: ctx.canvas };
            if (frame.disposalType === 2) clear(left, top, w, h);
            if (saved) ctx.putImageData(saved, left, top);
          }
        } finally {
          ctx.canvas.width = ctx.canvas.height = patch.canvas.width = patch.canvas.height = 0;
        }
      },
      close() {},
    };
  }
  const { default: exported } = await import('apng-js');
  const parse = typeof exported === 'function' ? exported : (exported as { default: typeof exported }).default;
  const apng = parse(data);
  if (apng instanceof Error) throw apng;
  const times: number[] = [];
  let duration = 0;
  for (const frame of apng.frames) {
    times.push(duration);
    duration += frame.delay / 1000;
  }
  return {
    width: apng.width, height: apng.height, times, duration, loops: apng.numPlays === 0 ? Infinity : apng.numPlays - 1,
    async *images(from, to) {
      const ctx = surface(apng.width, apng.height);
      try {
        for (let index = 0; index < to; index++) {
          const frame = apng.frames[index];
          const { left, top, width, height } = frame;
          const saved = frame.disposeOp === 2 ? ctx.getImageData(left, top, width, height) : undefined;
          if (frame.blendOp === 0) ctx.clearRect(left, top, width, height);
          const image = await createImageBitmap(frame.imageData!);
          try { ctx.drawImage(image, left, top); } finally { image.close(); }
          if (index >= from) yield { index, image: ctx.canvas };
          if (frame.disposeOp === 1) ctx.clearRect(left, top, width, height);
          if (saved) ctx.putImageData(saved, left, top);
        }
      } finally { ctx.canvas.width = ctx.canvas.height = 0; }
    },
    close() {},
  };
}
