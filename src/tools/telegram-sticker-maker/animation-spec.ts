import type { StickerTarget } from './spec';

export const videoBudgets = { sticker: 256_000, emoji: 64_000, icon: 32_000 } as const;
export const videoRates = [12, 15, 24, 30] as const;
export type VideoRate = typeof videoRates[number];
export type TimeRange = { start: number; end: number };
export type VideoSettings = { fps: VideoRate; speed: number; bitrate: number | null };
export type MediaSource = { width: number; height: number; duration: number; origin: number; poster: Blob;
  format: 'gif' | 'apng' | 'webp' | 'video'; loops?: number };
export type VideoOutput = {
  format: 'webm'; status: 'ready' | 'over-budget' | 'missing-transparency'; blob: Blob; poster: Blob;
  width: number; height: number; duration: number; fps: number; bytes: number; byteBudget: number;
};

export function selectedRange(duration: number, range?: TimeRange): TimeRange {
  return range ?? { start: 0, end: duration };
}

export function outputDuration(range: TimeRange, speed: number) {
  return (range.end - range.start) / speed;
}

export function frameSchedule(duration: number, fps: VideoRate) {
  if (duration > 3 + 1e-8 || duration < 1 / fps - 1e-8) return [];
  // Extend the last frame to the exact end without raising the clip's average FPS.
  const count = Math.floor(duration * fps + 1e-7);
  return Array.from({ length: count }, (_, index) => ({
    time: index / fps, duration: index === count - 1 ? duration - index / fps : 1 / fps,
  }));
}

export function videoBitrates(target: StickerTarget, duration: number, manual: number | null) {
  if (manual !== null) return [manual * 1000];
  const nominal = Math.floor(videoBudgets[target] * 8 * .88 / duration);
  const initial = Math.min(2_000_000, Math.max(80_000, Math.round(nominal * 1.1)));
  const retry = Math.min(nominal, Math.floor(initial * .9));
  return [...new Set([initial, retry, Math.floor(retry * .62), Math.floor(retry * .36)])];
}

export function canEncodeRange(range: TimeRange, settings: VideoSettings, sourceDuration: number) {
  const duration = outputDuration(range, settings.speed);
  if (range.start < 0 || range.end > sourceDuration + 1e-8 || !Number.isFinite(duration)) return 'rangeShort';
  if (duration > 3 + 1e-8) return 'rangeLong';
  if (duration < 1 / settings.fps - 1e-8) return 'rangeShort';
}
