import type { VideoSample } from 'mediabunny';
import { inspectImage } from '../image/inspect-image';
import { checkDimensions, imageBudget, ImageFailure } from '../image/types';
import { surface } from './alpha-effects';
import { inspectGif, isGif } from '../image/gif';
import { looksLikeVideo } from './gif';
import type { MediaSource } from './animation-spec';
import type { ImageSequence } from './animation-images';

type NativeDecoder = {
  tracks: { ready: Promise<void>; selectedTrack: { animated: boolean; frameCount: number; repetitionCount: number } | null };
  completed: Promise<void>;
  decode(options: { frameIndex: number }): Promise<{ image: VideoFrame; complete: boolean }>;
  close(): void;
};
type Decoder = {
  new(options: { type: string; data: ArrayBuffer; preferAnimation: boolean }): NativeDecoder;
  isTypeSupported(mime: string): Promise<boolean>;
};

export type FrameStep = 'previous' | 'next' | 'first' | 'last';
export type SourceFrame = { time: number; draw: (ctx: OffscreenCanvasRenderingContext2D, w: number, h: number) => void };
type FrameResult<T> = { time: number; value: T };
export type OpenMedia = {
  info: Omit<MediaSource, 'poster'>;
  opaque?: boolean;
  frames(start: number, end: number): AsyncGenerator<SourceFrame>;
  at<T>(times: number[], render: (frame: SourceFrame) => Promise<T>, step?: FrameStep): Promise<FrameResult<T>[]>;
  close(): void;
};

export async function readAnimation(file: Blob): Promise<OpenMedia | undefined> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (isGif(header)) {
    const gif = await inspectGif(file);
    return gif.animated ? openImage(file, 'gif') : undefined;
  }
  if (looksLikeVideo(bytes)) return openVideo(file);
  try {
    await inspectImage(file);
    return undefined;
  } catch (error) {
    if (!(error instanceof ImageFailure)) throw error;
    if (error.code === 'animated') {
      if (header.startsWith('RIFF')) return openImage(file, 'webp');
      if (header.slice(1, 4) === 'PNG') return openImage(file, 'apng');
    }
    throw error;
  }
}

async function openImage(file: Blob, format: 'gif' | 'apng' | 'webp'): Promise<OpenMedia> {
  const mime = 'image/' + (format === 'apng' ? 'png' : format);
  const builtin = (globalThis as typeof globalThis & { ImageDecoder?: Decoder }).ImageDecoder;
  const data = await file.arrayBuffer();
  let sequence: ImageSequence | undefined;
  if (builtin && await builtin.isTypeSupported(mime)) {
    try {
      sequence = await openNative(() => new builtin({ type: mime, data, preferAnimation: true }));
    } catch (error) {
      if (format === 'webp') throw error;
    }
  }
  if (!sequence) {
    if (format === 'webp') throw new Error('Animated WebP decoding is unavailable.');
    const { fallbackSequence } = await import('./animation-images');
    sequence = await fallbackSequence(data, format);
  }
  const { times, width, height, duration, loops, images, close } = sequence;
  const info = { width, height, duration, origin: 0, format, loops };
  async function* between(from: number, to: number) {
    for await (const { index, image } of images(from, to)) {
      yield { time: times[index], draw: (ctx, w, h) => ctx.drawImage(image, 0, 0, w, h) } satisfies SourceFrame;
    }
  }
  return {
    info,
    frames(start, end) { return between(frameIndex(times, start), Math.min(times.length, frameIndex(times, end - 1e-8) + 1)); },
    async at(requested, render, step) {
      const indexes = requested.map(time => step === 'first' ? 0 : step === 'last' ? times.length - 1
        : step === 'previous' ? Math.max(0, frameIndex(times, time) - 1)
        : step === 'next' ? Math.min(times.length - 1, frameIndex(times, time) + 1) : frameIndex(times, time));
      const values = [];
      let next = 0;
      for await (const frame of between(indexes[0], indexes.at(-1)! + 1)) {
        if (times[indexes[next]] !== frame.time) continue;
        const value = await render(frame);
        do { values.push({ time: frame.time, value }); }
        while (++next < indexes.length && times[indexes[next]] === frame.time);
      }
      return values;
    },
    close,
  };
}

export function frameIndex(times: number[], time: number) {
  let low = 0, high = times.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (times[mid] <= time + 1e-8) low = mid + 1;
    else high = mid;
  }
  return Math.max(0, low - 1);
}

async function openNative(create: () => NativeDecoder): Promise<ImageSequence> {
  let decoder = create();
  try {
    await decoder.tracks.ready;
    await decoder.completed;
    const track = decoder.tracks.selectedTrack;
    if (!track?.animated || !track.frameCount) throw new Error('The source has no animated track.');
    let width = 0, height = 0, duration = 0;
    const times: number[] = [];
    for (let i = 0; i < track.frameCount; i++) {
      const { image, complete } = await decoder.decode({ frameIndex: i });
      try {
        if (!complete || !image.duration) throw new Error('The source frame has no presentation duration.');
        width ||= image.displayWidth;
        height ||= image.displayHeight;
        times.push(image.timestamp / 1e6);
        duration = (image.timestamp + image.duration) / 1e6;
      } finally { image.close(); }
    }
    checkDimensions(width, height, imageBudget);
    return {
      width, height, duration, times, loops: track.repetitionCount,
      async *images(from, to) {
        for (let index = from; index < to; index++) {
          let { image } = await decoder.decode({ frameIndex: index });
          // Some decoders cache closed VideoFrames when seeking to a previously sampled index.
          if (!image.displayWidth) {
            decoder.close();
            decoder = create();
            await decoder.tracks.ready;
            ({ image } = await decoder.decode({ frameIndex: index }));
          }
          try { yield { index, image }; } finally { image.close(); }
        }
      },
      close: () => decoder.close(),
    };
  } catch (error) {
    decoder.close();
    throw error;
  }
}

async function openVideo(blob: Blob): Promise<OpenMedia> {
  const { BlobSource, Input, MP4, QTFF, WEBM, VideoSampleSink } = await import('mediabunny');
  const input = new Input({ source: new BlobSource(blob), formats: [MP4, QTFF, WEBM] });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !await track.canDecode()) throw new Error('The video track cannot be decoded.');
    const [width, height, first, end, resolution, alpha] = await Promise.all([
      track.getDisplayWidth(), track.getDisplayHeight(), track.getFirstTimestampOrNull(),
      track.computeDuration(), track.getTimeResolution(), track.canBeTransparent(),
    ]);
    const origin = first ?? 0;
    const duration = end - origin;
    if (!(duration > 0) || !width || !height) throw new Error('The video has no presentation range.');
    const sink = new VideoSampleSink(track);
    const source = (sample: VideoSample): SourceFrame => ({
      time: sample.timestamp - origin,
      draw: (ctx, w, h) => sample.draw(ctx, 0, 0, w, h),
    });
    return {
      info: { width, height, duration, origin, format: 'video' },
      opaque: !alpha,
      async *frames(start, end) {
        for await (const sample of sink.samples(origin + start, origin + end)) {
          try { yield source(sample); } finally { sample.close(); }
        }
      },
      async at<T>(requested: number[], render: (frame: SourceFrame) => Promise<T>, step?: FrameStep) {
        const times = requested.map(time => step === 'first' ? origin : step === 'last' ? Infinity
          : origin + Math.min(Math.max(time, 0), duration));
        if (step === 'previous') {
          const current = await sink.getSample(times[0]);
          if (current) {
            times[0] = Math.max(origin, current.timestamp - .5 / resolution);
            current.close();
          }
        }
        const values: FrameResult<T>[] = [];
        if (step === 'next') {
          for await (const sample of sink.samples(times[0])) {
            try {
              if (sample.timestamp <= times[0] + .1 / resolution) continue;
              const frame = source(sample);
              return [{ time: frame.time, value: await render(frame) }];
            } finally { sample.close(); }
          }
        }
        for await (const sample of sink.samplesAtTimestamps(times)) {
          if (!sample) throw new Error('The source frame could not be decoded.');
          try {
            const frame = source(sample);
            const prior = values.at(-1);
            values.push(prior?.time === frame.time ? prior : { time: frame.time, value: await render(frame) });
          } finally { sample.close(); }
        }
        return values;
      },
      close: () => input.dispose(),
    };
  } catch (error) {
    input.dispose();
    throw error;
  }
}

export async function still(frame: SourceFrame, size: { width: number; height: number }, edge: number) {
  const scale = Math.min(1, edge / Math.max(size.width, size.height));
  const ctx = surface(Math.max(1, Math.round(size.width * scale)), Math.max(1, Math.round(size.height * scale)));
  try {
    frame.draw(ctx, ctx.canvas.width, ctx.canvas.height);
    return await ctx.canvas.convertToBlob({ type: 'image/png' });
  } finally { ctx.canvas.width = ctx.canvas.height = 0; }
}
