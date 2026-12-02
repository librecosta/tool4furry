import { isDay } from '../../../ui/date-time/calendar';
import { escapeText, foldContentLines, QrContentError, validateText } from './validate';

export type EventContent = Readonly<{
  kind: 'event';
  title: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  allDay: boolean;
  timeZone: string;
  location: string;
  description: string;
  uid: string;
  stamp: string;
}>;

const hourMs = 3_600_000;

export function newEventIdentity(): Pick<EventContent, 'uid' | 'stamp'> {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const uid = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return { uid, stamp: new Date().toISOString() };
}

function checkDate(value: string, field: string) {
  if (value === '') throw new QrContentError('required', field);
  if (!isDay(value)) throw new QrContentError('format', field);
}

function readTime(value: string, field: string) {
  if (value === '') throw new QrContentError('required', field);
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59 || Number(match[3] ?? 0) > 59)
    throw new QrContentError('format', field);
  return match[3] === undefined ? value + ':00' : value;
}

function zoneFormatter(zone: string) {
  if (zone === '') throw new QrContentError('required', 'timeZone');
  // Intl can accept numeric UTC offsets too. The editor accepts named zones.
  if (!/^[A-Za-z][A-Za-z0-9_+/-]*$/.test(zone))
    throw new QrContentError('format', 'timeZone');
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: zone === 'local' ? undefined : zone,
      timeZoneName: 'longOffset',
    });
  } catch (error) {
    if (error instanceof RangeError) throw new QrContentError('format', 'timeZone');
    throw error;
  }
}

function offsetAt(formatter: Intl.DateTimeFormat, instant: number) {
  const name = formatter.formatToParts(instant).find(part => part.type === 'timeZoneName')?.value;
  if (name === 'GMT') return 0;
  const offset = /^GMT([+-])(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(name ?? '');
  if (!offset) throw new QrContentError('format', 'timeZone');
  const [, sign, hour, minute, second = '0'] = offset;
  return (sign === '-' ? -1 : 1) * (Number(hour) * hourMs + Number(minute) * 60_000 + Number(second) * 1000);
}

function instantForWallTime(day: string, time: string, field: string, formatter: Intl.DateTimeFormat | undefined) {
  const wall = Date.parse(`${day}T${readTime(time, field)}Z`);
  if (!formatter) return wall;

  // Sample both sides of a clock change, including fractional-hour and date-line changes.
  // Accept a candidate only if that offset is active at the resulting instant.
  const offsets = new Set<number>();
  for (let delta = -36; delta <= 36; delta += 6) offsets.add(offsetAt(formatter, wall + delta * hourMs));
  let resolved: number | undefined;
  for (const offset of offsets) {
    const candidate = wall - offset;
    if (offsetAt(formatter, candidate) !== offset) continue;
    if (resolved !== undefined) throw new QrContentError('ambiguous', field);
    resolved = candidate;
  }
  if (resolved === undefined) throw new QrContentError('nonexistent', field);
  return resolved;
}

function calendarUtc(instant: number, field: string) {
  const date = new Date(instant);
  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) throw new QrContentError('range', field);
  return date.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z';
}

function eventWindow(content: EventContent) {
  const { startDate, endDate, allDay, timeZone, startTime, endTime } = content;
  checkDate(startDate, 'startDate');
  checkDate(endDate, 'endDate');
  if (allDay) {
    if (endDate <= startDate) throw new QrContentError('range', 'endDate');
    return [
      'DTSTART;VALUE=DATE:' + startDate.replace(/-/g, ''),
      'DTEND;VALUE=DATE:' + endDate.replace(/-/g, ''),
    ];
  }
  const formatter = timeZone === 'UTC' ? undefined : zoneFormatter(timeZone);
  const start = instantForWallTime(startDate, startTime, 'startTime', formatter);
  const end = instantForWallTime(endDate, endTime, 'endTime', formatter);
  if (end <= start) throw new QrContentError('range', startDate === endDate ? 'endTime' : 'endDate');
  return [
    'DTSTART:' + calendarUtc(start, 'startTime'),
    'DTEND:' + calendarUtc(end, 'endTime'),
  ];
}

export function serializeEvent(content: EventContent): string {
  const title = validateText(content.title, 'title');
  if (!title.trim()) throw new QrContentError('required', 'title');
  const location = validateText(content.location, 'location');
  const description = validateText(content.description, 'description');
  const { uid, stamp } = content;
  if (!/^[A-Za-z0-9][A-Za-z0-9.@_-]{0,127}$/.test(uid)) throw new QrContentError('format', 'uid');
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})(?:\.\d{3})?Z$/.exec(stamp);
  if (!match || !isDay(match[1])) throw new QrContentError('format', 'stamp');
  const stampUtc = calendarUtc(Date.parse(`${match[1]}T${readTime(match[2], 'stamp')}Z`), 'stamp');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tool4Furry//QR Code Generator//EN',
    'BEGIN:VEVENT',
    'UID:' + uid,
    'DTSTAMP:' + stampUtc,
    ...eventWindow(content),
    'SUMMARY:' + escapeText(title),
  ];
  if (location) lines.push('LOCATION:' + escapeText(location));
  if (description) lines.push('DESCRIPTION:' + escapeText(description));
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return foldContentLines(lines);
}
