import { frameSchedule, outputDuration, type TimeRange, type VideoSettings } from './animation-spec';

export const clampTime = (value: number, range: TimeRange) => Math.min(range.end, Math.max(range.start, value));
export const toOutputTime = (sourceTime: number, range: TimeRange, speed: number) =>
  (clampTime(sourceTime, range) - range.start) / speed;
export const toSourceTime = (outputTime: number, range: TimeRange, speed: number) =>
  clampTime(range.start + outputTime * speed, range);

export const frameSampleTime = (sourceTime: number) => sourceTime + 1e-8;
export const encodedSampleTime = (outputTime: number) => outputTime + .002;

/** Use the same sample schedule for the original and the decoded WebM frame. */
export function compareSample(sourceTime: number, range: TimeRange, { fps, speed }: VideoSettings) {
  const schedule = frameSchedule(outputDuration(range, speed), fps);
  const index = Math.min(schedule.length - 1, Math.floor(toOutputTime(sourceTime, range, speed) * fps + 1e-7));
  const stamp = schedule[index]?.time ?? 0;
  return { source: frameSampleTime(range.start + stamp * speed), output: stamp };
}

export function beforeEnd(time: number, range: TimeRange) {
  // The endpoint is a boundary. Seek slightly inside it to keep the last included frame.
  return Math.min(clampTime(time, range), range.end - Math.min(1e-6, (range.end - range.start) / 2));
}

export const seconds = (time: number) => Math.max(0, time).toFixed(3).replace(/\.?0+$/, '');
