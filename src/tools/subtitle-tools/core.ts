import { fail, MiB } from '../general/bounds';

export const subtitleLimits = { bytes: 32 * MiB, text: 16_000_000, cues: 100_000 };
const maxTime = 3_599_999_999; // 999:59:59.999, also accepted by the importer.
const maxOffset = 86_400_000;
const brokenText = /[\u0000\uD800-\uDFFF]/u;
const blankLine = /^[ \t]*$/;
const inlineTimestamp = /<((?:\d{2,}:)?\d{2}:\d{2}\.\d{3})>/g;
const timingLine = /^(\S+)[ \t]+-->[ \t]+(\S+)(?:[ \t]+(.*))?$/;
const consecutiveTiming = /^\s*(?:\d{2,}:)?\d{2}:\d{2}[.,]\d{3}[ \t]+-->[ \t]+(?:\d{2,}:)?\d{2}:\d{2}[.,]\d{3}(?:[ \t]|$)/;

export type SubtitleFormat = 'srt' | 'vtt';
export type Cue = {
  uiId: number;
  id: string;
  start: number;
  end: number;
  text: string;
  settings: string;
};
export type SubtitleDocument = {
  format: SubtitleFormat;
  cues: readonly Cue[];
  header: string;
};
export type ShiftDirection = 'earlier' | 'later';

export function parseTime(value: string, vtt: boolean, index?: number) {
  const parts = value.match(
    vtt ? /^(?:(\d{2,}):)?(\d{2}):(\d{2})\.(\d{3})$/ : /^(\d{2,}):(\d{2}):(\d{2}),(\d{3})$/,
  );
  if (parts) {
    const [, hours = '0', minutes, seconds, millis] = parts;
    const h = Number(hours), m = Number(minutes), s = Number(seconds);
    if (h <= 999 && m <= 59 && s <= 59) return ((h * 60 + m) * 60 + s) * 1000 + Number(millis);
  }
  return index === undefined ? fail("subtitle-tools.invalidTimestampCheckHoursMinutesSecondsAnd") : fail("subtitle-tools.cueIndexInvalidTimestampCheckHoursMinutes", { index });
}

export function formatTime(ms: number, vtt = true) {
  const pad = (value: number, width = 2) => String(value).padStart(width, '0');
  return pad(Math.floor(ms / 3600000)) + ':' + pad(Math.floor(ms / 60000) % 60) + ':' +
    pad(Math.floor(ms / 1000) % 60) + (vtt ? '.' : ',') + pad(ms % 1000, 3);
}

export function checkTextSize(length: number) {
  if (length > subtitleLimits.text)
    fail("subtitle-tools.subtitleTextExceedsThe16MillionUtf");
}

function validateDuration(start: number, end: number, index: number) {
  if (end <= start) fail("subtitle-tools.cueIndexEndTimeMustBeLater", { index: index });
}

function validateBody(text: string, index: number) {
  if (!text.trim()) fail("subtitle-tools.cueIndexSubtitleTextIsEmpty", { index: index });
  const lines = text.split('\n');
  if (brokenText.test(text) || lines.some(line => blankLine.test(line)))
    fail("subtitle-tools.cueIndexTheTextContainsAnInvalid", { index: index });
  if (lines.some(line => consecutiveTiming.test(line)))
    fail("subtitle-tools.cueIndexAnotherTimingLineAppearsIn", { index: index });
}

function validateVttBody(text: string, index: number, start: number, end: number) {
  if (text.includes('-->'))
    fail("subtitle-tools.cueIndexWebvttCueTextCannotContain", { index: index });
  let previous = start;
  for (const [, timestamp] of text.matchAll(inlineTimestamp)) {
    const time = parseTime(timestamp, true, index);
    if (time <= previous || time >= end)
      fail("subtitle-tools.cueIndexInlineWebvttTimestampsMustIncrease", { index: index });
    previous = time;
  }
}

export function parseSubtitles(input: string): SubtitleDocument {
  checkTextSize(input.length);
  const normalized = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (!normalized.trim()) fail("subtitle-tools.enterAtLeastOneSubtitleCue");
  if (brokenText.test(normalized)) fail("subtitle-tools.subtitlesContainANullByteOrInvalid");
  const lines = normalized.split('\n');
  let cursor = 0;
  while (cursor < lines.length && blankLine.test(lines[cursor])) cursor++;
  if (cursor === lines.length) fail("subtitle-tools.enterAtLeastOneSubtitleCue");
  const vtt = /^WEBVTT(?:[ \t]|$)/.test(lines[cursor]);
  const header = vtt ? lines[cursor++] : '';
  if (vtt && (header.includes('-->') || !blankLine.test(lines[cursor] ?? '')))
    fail("subtitle-tools.invalidWebvttHeaderOrUnsupportedHeaderMetadata");

  const cues: Cue[] = [];
  const vttIds = new Set<string>();
  while (cursor < lines.length) {
    const first = lines[cursor++];
    if (blankLine.test(first)) continue;
    if (vtt && /^(NOTE|STYLE|REGION)(?:[ \t]|$)/.test(first)) {
      const block = first.split(/[ \t]/, 1)[0];
      const line = cursor;
      fail("subtitle-tools.lineWebvttBlocksAreUnsupported", { line, block });
    }
    const index = cues.length + 1;
    if (index > subtitleLimits.cues)
      fail("subtitle-tools.theFileExceedsThe100000Cue");

    const hasId = !first.includes('-->');
    const id = hasId ? first : '';
    const timing = (hasId ? lines[cursor++] : first)?.trim().match(timingLine);
    if (!timing || (!vtt && id && !/^\d+$/.test(id.trim())))
      fail("subtitle-tools.cueIndexMissingAValidTimingLine", { index: index });
    const settings = timing[3] ?? '';
    if (settings && (!vtt || !settings.split(/[ \t]+/).every(value => /^[^:\s]+:\S+$/.test(value)) || settings.includes('-->')))
      fail("subtitle-tools.cueIndexTheTimingLineContainsInvalid", { index: index });
    const start = parseTime(timing[1], vtt, index), end = parseTime(timing[2], vtt, index);
    validateDuration(start, end, index);
    const textStart = cursor;
    while (cursor < lines.length && !blankLine.test(lines[cursor])) cursor++;
    const text = lines.slice(textStart, cursor).join('\n');
    validateBody(text, index);
    if (vtt) {
      validateVttBody(text, index, start, end);
      if (start < (cues.at(-1)?.start ?? 0))
        fail("subtitle-tools.cueIndexAWebvttStartTimeCannot", { index: index });
      if (id && vttIds.has(id)) fail("subtitle-tools.cueIndexDuplicateWebvttCueIdentifier", { index: index });
      if (id) vttIds.add(id);
    }
    cues.push({ uiId: index, id, start, end, text, settings });
  }
  if (!cues.length) fail("subtitle-tools.theFileContainsNoSubtitleCues");
  return { format: vtt ? 'vtt' : 'srt', cues, header };
}

export async function readSubtitleFile(file: File) {
  if (!/\.(srt|vtt)$/i.test(file.name))
    fail("subtitle-tools.chooseAnSrtOrVttFile");
  if (file.size > subtitleLimits.bytes)
    fail("subtitle-tools.theSubtitleFileExceedsThe32Mib");
  const bytes = await file.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return fail("subtitle-tools.invalidSubtitleEncodingSaveTheFileAs");
  }
}

export function offsetMilliseconds(value: string, direction: ShiftDirection) {
  const parts = value.trim().match(/^(\d+)(?:[.,](\d{1,3}))?$/);
  if (parts) {
    const millis = Number(parts[1]) * 1000 + Number((parts[2] ?? '').padEnd(3, '0'));
    if (millis <= maxOffset) return direction === 'earlier' && millis ? -millis : millis;
  }
  return fail("subtitle-tools.enter0To86400SecondsWith");
}

export function editCue(cue: Cue, index: number, startText: string, endText: string, body: string, source: SubtitleFormat): Cue {
  checkTextSize(body.length);
  const start = parseTime(startText.trim().replace(',', '.'), true, index);
  const end = parseTime(endText.trim().replace(',', '.'), true, index);
  validateDuration(start, end, index);
  const text = body.replace(/\r\n?/g, '\n');
  validateBody(text, index);
  if (source === 'vtt') validateVttBody(text, index, start, end);
  return { ...cue, start, end, text };
}

/** Scan once per cue collection. Format and offset changes reuse these bounds. */
export function inspectCues(document: SubtitleDocument) {
  let first = 0, last = 0, unordered = 0, arrow = 0, timedText = 0, textUnits = 0;
  let sequenceUnits = 0, sourceIdUnits = 0, settingsUnits = 0;
  const losses = new Set<'settings' | 'ids' | 'header' | 'timedText'>();
  if (document.header.trim() !== '' && document.header.trim() !== 'WEBVTT') losses.add('header');
  document.cues.forEach((cue, i) => {
    if (cue.start < document.cues[first].start) first = i;
    if (cue.end > document.cues[last].end) last = i;
    if (!unordered && i > 0 && cue.start < document.cues[i - 1].start) unordered = i + 1;
    if (!arrow && cue.text.includes('-->')) arrow = i + 1;
    if (!timedText && !cue.text.matchAll(inlineTimestamp).next().done) timedText = i + 1;
    if (cue.settings) losses.add('settings');
    if (document.format === 'vtt' && cue.id) losses.add('ids');
    textUnits += cue.text.length;
    sequenceUnits += String(i + 1).length + 1;
    if (cue.id) sourceIdUnits += cue.id.length + 1;
    if (cue.settings) settingsUnits += cue.settings.length + 1;
  });
  if (timedText && document.format === 'vtt') losses.add('timedText');
  return { first, last, unordered, arrow, timedText, textUnits, sequenceUnits, sourceIdUnits, settingsUnits, losses };
}

export function validateShift(document: SubtitleDocument, facts: ReturnType<typeof inspectCues>, offset: number) {
  if (!document.cues.length) fail("subtitle-tools.thereAreNoSubtitlesToExport");
  if (!Number.isSafeInteger(offset) || Math.abs(offset) > maxOffset)
    fail("subtitle-tools.theOverallTimeAdjustmentIsOutOf");
  if (document.cues[facts.first].start + offset < 0)
    fail("subtitle-tools.cueIndexTheAdjustedStartTimeIs", { index: facts.first + 1 });
  if (document.cues[facts.last].end + offset > maxTime)
    fail("subtitle-tools.cueIndexTheAdjustedEndTimeExceeds", { index: facts.last + 1 });
  if (offset && facts.timedText && document.format === 'vtt')
    fail("subtitle-tools.cueIndexOverallShiftingIsUnavailableWith", { index: facts.timedText });
}

export function validateExport(document: SubtitleDocument, facts: ReturnType<typeof inspectCues>, format: SubtitleFormat, offset: number, sourceView = false) {
  validateShift(document, facts, offset);
  const count = document.cues.length;
  const timingLineUnits = '00:00:00.000 --> 00:00:00.000\n'.length;
  let outputUnits = facts.textUnits + (timingLineUnits + 2) * count - 1;
  if (format === 'vtt') {
    if (facts.unordered) fail("subtitle-tools.cueIndexWebvttRequiresNondecreasingStartTimes", { index: facts.unordered });
    if (facts.arrow) fail("subtitle-tools.cueIndexWebvttCueTextCannotContain", { index: facts.arrow });
    if (document.format === 'srt' && facts.timedText)
      fail("subtitle-tools.cueIndexWebvttInterpretsTheTimestampTag", { index: facts.timedText });
    outputUnits += (document.header || 'WEBVTT').length + 2;
    if (document.format === 'vtt') outputUnits += facts.sourceIdUnits + facts.settingsUnits;
  } else {
    outputUnits += sourceView ? facts.sourceIdUnits : facts.sequenceUnits;
  }
  // Three-digit hours add at most one unit per timecode. Scan only near the processing limit.
  if (outputUnits + 2 * count > subtitleLimits.text) {
    checkTextSize(outputUnits);
    const threeDigitHours = 100 * 3600000;
    for (const cue of document.cues) {
      if (cue.start + offset >= threeDigitHours) outputUnits++;
      if (cue.end + offset >= threeDigitHours) outputUnits++;
    }
    checkTextSize(outputUnits);
  }
}

/** Serialize the current snapshot; the working cues are never shifted or resequenced in place. */
export function serializeSubtitles(
  document: SubtitleDocument,
  format: SubtitleFormat = document.format,
  offset = 0,
  facts = inspectCues(document),
  sourceView = false,
) {
  validateExport(document, facts, format, offset, sourceView);
  const vtt = format === 'vtt';
  const blocks = document.cues.map((cue, index) => {
    const id = vtt ? (document.format === 'vtt' ? cue.id : '') : (sourceView ? cue.id : String(index + 1));
    return (id ? id + '\n' : '') + formatTime(cue.start + offset, vtt) + ' --> ' + formatTime(cue.end + offset, vtt) +
      (vtt && cue.settings ? ' ' + cue.settings : '') + '\n' + cue.text;
  });
  return (vtt ? (document.header || 'WEBVTT') + '\n\n' : '') + blocks.join('\n\n') + '\n';
}

export function convertSubtitles(input: string, format: SubtitleFormat, offset: string) {
  const document = parseSubtitles(input);
  const facts = inspectCues(document);
  const milliseconds = /^-?\d+$/.test(offset) ? Number(offset) : NaN;
  const text = serializeSubtitles(document, format, milliseconds, facts);
  return {
    cues: document.cues.map(cue => ({ ...cue, start: cue.start + milliseconds, end: cue.end + milliseconds })),
    layoutDropped: format === 'srt' && facts.losses.has('settings'),
    text,
  };
}
