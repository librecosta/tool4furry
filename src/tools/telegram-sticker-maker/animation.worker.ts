import { assertCrop, fullCrop, type CropRect } from '../image-resize-crop/geometry';
import { surface } from './alpha-effects';
import { readAnimation, still, type FrameStep, type OpenMedia, type SourceFrame } from './animation-media';
import { frameSchedule, outputDuration, type MediaSource, type TimeRange, type VideoOutput, type VideoSettings } from './animation-spec';
import { encodedSampleTime, frameSampleTime } from './animation-time';
import { alphaBounds } from './geometry';
import { stickerProjection, unionBounds } from './render';
import { type StickerComposition, type StickerTarget } from './spec';

type Input = { key: string; file: Blob };
type AnimationEdit = { range: TimeRange; target: StickerTarget; composition: StickerComposition };
export type AnimationRequest = Input & (
  { kind: 'inspect' } |
  { kind: 'poster'; times: number[]; step?: FrameStep; thumb?: boolean; edit?: AnimationEdit; pair?: { key: string; blob: Blob; time: number } } |
  ({ kind: 'encode'; video: VideoSettings } & AnimationEdit)
);
export type AnimationPreview = { time: number; image: Blob; composed?: Blob; pair?: { image: Blob; time: number }; width?: number; height?: number };
export type AnimationResponse =
  | { kind: 'inspect'; source?: MediaSource }
  | { kind: 'poster'; frames: AnimationPreview[] }
  | { kind: 'encode'; output: VideoOutput }
  | { kind: 'error'; message: string; issue?: 'foreground' }
  | { kind: 'progress'; phase: 'decoding' | 'composing' | 'encoding' | 'validating' };

let active: { key: string; media?: OpenMedia } | undefined;
let paired: { key: string; media: OpenMedia } | undefined;
let cachedBounds: { key: string; region: CropRect } | undefined;

async function open({ key, file }: Input) {
  if (active?.key === key) return active.media;
  active?.media?.close();
  paired?.media.close();
  paired = undefined;
  active = undefined;
  cachedBounds = undefined;
  const media = await readAnimation(file);
  active = { key, media };
  return media;
}

const foregroundError = () => new Error('foreground');
async function findRegion(media: OpenMedia, range: TimeRange, composition: StickerComposition) {
  const crop = composition.crop ?? fullCrop(media.info);
  assertCrop(crop, media.info);
  if (!composition.autoTrim || media.opaque) return crop;
  const key = JSON.stringify([range, crop, composition.alphaThreshold]);
  if (cachedBounds?.key === key) return cachedBounds.region;
  const ctx = surface(media.info.width, media.info.height);
  let bounds: CropRect | undefined;
  try {
    for await (const frame of media.frames(range.start, range.end)) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      frame.draw(ctx, ctx.canvas.width, ctx.canvas.height);
      bounds = unionBounds(bounds, alphaBounds(ctx.getImageData(crop.x, crop.y, crop.width, crop.height), composition.alphaThreshold));
      if (bounds?.width === crop.width && bounds.height === crop.height) break;
    }
  } finally { ctx.canvas.width = ctx.canvas.height = 0; }
  if (!bounds) throw foregroundError();
  const region = { ...bounds, x: bounds.x + crop.x, y: bounds.y + crop.y };
  cachedBounds = { key, region };
  return region;
}

function paintedFrame(media: OpenMedia, region: CropRect, target: StickerTarget, settings: StickerComposition) {
  const source = surface(media.info.width, media.info.height);
  // Use even coded dimensions for VP9 encoders that require aligned chroma planes.
  const projection = stickerProjection(region, target, settings, 2);
  return {
    render(frame: SourceFrame) {
      source.clearRect(0, 0, source.canvas.width, source.canvas.height);
      frame.draw(source, source.canvas.width, source.canvas.height);
      return projection.render(source.canvas);
    },
    close() {
      projection.close();
      source.canvas.width = source.canvas.height = 0;
    },
  };
}

const send = (message: AnimationResponse) => self.postMessage(message);
self.onmessage = async ({ data }: MessageEvent<AnimationRequest>) => {
  try {
    const media = await open(data);
    if (data.kind === 'inspect') {
      const poster = media && (await media.at([0], frame => still(frame, media.info, 640)))[0].value;
      send({ kind: 'inspect', source: media && poster ? { ...media.info, poster } : undefined });
      return;
    }
    if (!media) throw new Error('A dynamic source is required.');
    if (data.kind === 'poster') {
      const { edit } = data;
      const painter = edit && paintedFrame(media, await findRegion(media, edit.range, edit.composition), edit.target, edit.composition);
      try {
        const frames = await media.at(data.times, async frame => {
          const image = await still(frame, media.info, data.thumb ? 144 : 960);
          if (!painter) return { image };
          const pixels = painter.render(frame);
          const ctx = surface(pixels.width, pixels.height);
          try {
            ctx.putImageData(pixels, 0, 0);
            return { image, composed: await ctx.canvas.convertToBlob({ type: 'image/png' }),
              width: pixels.width, height: pixels.height };
          } finally { ctx.canvas.width = ctx.canvas.height = 0; }
        }, data.step);
        let pair: AnimationPreview['pair'];
        if (data.pair) {
          const { key, blob, time } = data.pair;
          if (paired?.key !== key) {
            paired?.media.close();
            paired = undefined;
            const encoded = await readAnimation(blob);
            if (!encoded) throw new Error('The encoded preview is unavailable.');
            paired = { key, media: encoded };
          }
          // WebM stores rounded presentation stamps. The encoded frame readback uses the same tolerance.
          const { media: encoded } = paired;
          const [frame] = await encoded.at([encodedSampleTime(time)], frame => still(frame, encoded.info, 512));
          pair = { image: frame.value, time: frame.time };
        }
        send({ kind: 'poster', frames: frames.map(({ time, value }) => ({ time, ...value, pair })) });
      } finally { painter?.close(); }
      return;
    }
    const { range, composition, target, video } = data;
    const duration = outputDuration(range, video.speed);
    const schedule = frameSchedule(duration, video.fps);
    if (!schedule.length) throw new Error('The selected duration cannot be encoded.');
    send({ kind: 'progress', phase: 'composing' });
    const region = await findRegion(media, range, composition);
    const painter = paintedFrame(media, region, target, composition);
    try {
      const frames = await media.at(schedule.map(frame => frameSampleTime(range.start + frame.time * video.speed)),
        async frame => painter.render(frame));
      const { encodeVideo } = await import('./animation-encode');
      const output = await encodeVideo(frames.map(frame => frame.value), duration, video, target,
        phase => send({ kind: 'progress', phase }));
      send({ kind: 'encode', output });
    } finally { painter.close(); }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    send({ kind: 'error', message, issue: message === 'foreground' ? 'foreground' : undefined });
  }
};
