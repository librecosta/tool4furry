import { BlobSource, BufferTarget, CanvasSource, EncodedPacketSink, Input, Output, VideoSampleSink, WEBM, WebMOutputFormat } from 'mediabunny';
import { alphaBounds } from './geometry';
import { surface } from './alpha-effects';
import { frameSchedule, videoBitrates, videoBudgets, type VideoOutput, type VideoSettings } from './animation-spec';
import { fitsStickerDimensions, type StickerTarget } from './spec';

function alphaFlags(pixels: ImageData) {
  let flags = 0;
  for (let i = 3; i < pixels.data.length && flags !== 7; i += 4) {
    const alpha = pixels.data[i];
    flags |= alpha < 8 ? 1 : alpha > 247 ? 4 : 2;
  }
  return flags;
}

function lostAlpha(source: ImageData, decoded: ImageData, expected: number) {
  if (!(expected & 3)) return false;
  const actual = alphaFlags(decoded);
  if (!(actual & 3)) return true;
  let clear = 0, clearLost = 0, partial = 0, partialLost = 0;
  for (let i = 3; i < source.data.length; i += 4) {
    const alpha = source.data[i];
    if (alpha < 8) {
      clear++;
      if (decoded.data[i] > 64) clearLost++;
    } else if (alpha >= 32 && alpha <= 224) {
      partial++;
      if (Math.abs(alpha - decoded.data[i]) >= 64) partialLost++;
    }
  }
  return (clear >= 8 && clearLost > clear * .75) || (partial >= 8 && partialLost > partial * .75);
}

export async function encodeVideo(
  frames: ImageData[], duration: number, settings: VideoSettings, goal: StickerTarget,
  progress: (phase: 'encoding' | 'validating') => void,
): Promise<VideoOutput> {
  const { fps, bitrate } = settings;
  const schedule = frameSchedule(duration, fps);
  const { width, height } = frames[0];
  const ctx = surface(width, height);
  const byteBudget = videoBudgets[goal];
  let best: Blob | undefined;
  try {
    progress('encoding');
    for (const rate of videoBitrates(goal, duration, bitrate)) {
      const target = new BufferTarget();
      const output = new Output({ format: new WebMOutputFormat(), target });
      const source = new CanvasSource(ctx.canvas, {
        codec: 'vp9', bitrate: rate, alpha: 'keep', keyFrameInterval: 2, latencyMode: 'quality',
      });
      output.addVideoTrack(source, Math.abs(schedule.length / fps - duration) < 1e-7 ? { frameRate: fps } : {});
      try {
        await output.start();
        for (const [index, stamp] of schedule.entries()) {
          ctx.putImageData(frames[index], 0, 0);
          await source.add(stamp.time, stamp.duration);
        }
        source.close();
        await output.finalize();
      } catch (error) {
        await output.cancel().catch(() => {});
        throw error;
      }
      const candidate = new Blob([target.buffer!], { type: 'video/webm' });
      if (!best || candidate.size < best.size) best = candidate;
      if (candidate.size <= byteBudget) break;
    }
    progress('validating');
    const blob = best!;
    const input = new Input({ source: new BlobSource(blob), formats: [WEBM] });
    try {
      const track = await input.getPrimaryVideoTrack();
      if (!track) throw new Error('WebM encoding returned no video track.');
      const [actualWidth, actualHeight, codec, audio, tracks, length] = await Promise.all([
        track.getCodedWidth(), track.getCodedHeight(), track.getCodec(), input.getAudioTracks(),
        input.getVideoTracks(), track.computeDuration(),
      ]);
      if (codec !== 'vp9' || audio.length || tracks.length !== 1 || actualWidth !== width || actualHeight !== height ||
        !fitsStickerDimensions(goal, { width, height }) || length > 3 + 1e-7 || Math.abs(length - duration) > .002) {
        throw new Error('The encoded WebM does not match the requested video track.');
      }
      let index = 0;
      for await (const packet of new EncodedPacketSink(track).packets()) {
        const frame = schedule[index++];
        if (!frame || Math.abs(packet.timestamp - frame.time) > .002) throw new Error('The encoded frame timestamps changed.');
      }
      if (index !== schedule.length) throw new Error('The encoded WebM is missing frames.');

      // Sample actual decoded pixel alpha, including the first useful transparent/partial frames.
      const flags = frames.map(alphaFlags);
      const checks = [...new Set([0, flags.findIndex(flag => !!(flag & 1)), flags.findIndex(flag => !!(flag & 2)), frames.length - 1])]
        .filter(i => i >= 0).sort((a, b) => a - b);
      let poster: Blob | undefined;
      let missingAlpha = false;
      index = 0;
      for await (const sample of new VideoSampleSink(track).samplesAtTimestamps(checks.map(i => schedule[i].time + .002))) {
        if (!sample) throw new Error('The encoded WebM cannot be decoded.');
        try {
          ctx.clearRect(0, 0, width, height);
          sample.draw(ctx, 0, 0, width, height);
          const actual = ctx.getImageData(0, 0, width, height);
          const checked = checks[index++];
          missingAlpha ||= lostAlpha(frames[checked], actual, flags[checked]);
          if (!poster && alphaBounds(actual, 1)) poster = await ctx.canvas.convertToBlob({ type: 'image/png' });
        } finally { sample.close(); }
      }
      if (!poster) {
        const visible = frames.findIndex(frame => !!alphaBounds(frame, 1));
        if (visible < 0) throw new Error('The animation has no visible foreground.');
        const sample = await new VideoSampleSink(track).getSample(schedule[visible].time + .002);
        if (!sample) throw new Error('The encoded WebM cannot be decoded.');
        try {
          ctx.clearRect(0, 0, width, height);
          sample.draw(ctx, 0, 0, width, height);
          poster = await ctx.canvas.convertToBlob({ type: 'image/png' });
        } finally { sample.close(); }
      }
      const status = missingAlpha ? 'missing-transparency' : blob.size > byteBudget ? 'over-budget' : 'ready';
      // The packet checks above verify the cadence. The final frame can have a different duration.
      return { format: 'webm', status, blob, poster, width, height, duration: length, fps,
        bytes: blob.size, byteBudget };
    } finally { input.dispose(); }
  } finally { ctx.canvas.width = ctx.canvas.height = 0; }
}
