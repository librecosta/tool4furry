import type { InputAudioTrack } from 'mediabunny';

// Track duration APIs report the end timestamp on the container timeline.
export async function audioTiming(track: InputAudioTrack, metadataFirst = false) {
  const first = await track.getFirstTimestampOrNull();
  if (first === null) return;
  const origin = Math.max(0, first);
  const estimate = metadataFirst ? await track.getDurationFromMetadata() : null;
  const end = estimate !== null && Number.isFinite(estimate) && estimate > origin
    ? estimate : await track.computeDuration();
  if (Number.isFinite(end) && end > origin) return { origin, end, duration: end - origin };
}
