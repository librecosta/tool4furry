import { describe, expect, it } from 'vitest';
import { newEventIdentity, serializeEvent, type EventContent } from '../src/tools/qr-code-generator/content/event';

const example: EventContent = {
  kind: 'event',
  title: 'Creative Workshop',
  startDate: '2026-10-22',
  startTime: '23:45',
  endDate: '2026-10-23',
  endTime: '01:15:07',
  allDay: false,
  timeZone: 'UTC',
  location: '',
  description: '',
  uid: 'sample-qr-event',
  stamp: '2026-09-08T06:07:08.900Z',
};

function event(patch: Partial<EventContent> = {}) {
  return serializeEvent({ ...example, ...patch });
}

describe('iCalendar QR content', () => {
  it('wraps a UTC event crossing midnight in VCALENDAR, with deterministic second-precision identity', () => {
    expect(event()).toBe([
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tool4Furry//QR Code Generator//EN', 'BEGIN:VEVENT',
      'UID:sample-qr-event', 'DTSTAMP:20260908T060708Z', 'DTSTART:20261022T234500Z', 'DTEND:20261023T011507Z',
      'SUMMARY:Creative Workshop', 'END:VEVENT', 'END:VCALENDAR', '',
    ].join('\r\n'));
    const identity = newEventIdentity();
    expect(identity.uid).toMatch(/^[0-9a-f]{32}$/);
    expect(identity.stamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const first = event(identity).match(/^(?:UID|DTSTAMP):.*$/gm);
    expect(first).toEqual(event({ ...identity, title: 'Updated calendar draft' }).match(/^(?:UID|DTSTAMP):.*$/gm));
    expect(newEventIdentity().uid).not.toBe(identity.uid);
  });

  it('converts a named IANA zone or the browser local zone to UTC', () => {
    const shanghai = event({ timeZone: 'Asia/Shanghai' });
    expect(shanghai).toContain('DTSTART:20261022T154500Z\r\nDTEND:20261022T171507Z');
    expect(shanghai).not.toContain('TZID=');
    expect(event({ timeZone: 'local' })).toBe(event({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }));
  });

  it('uses the offset applicable to each endpoint across a DST transition', () => {
    expect(event({
      timeZone: 'America/New_York', startDate: '2026-03-08', startTime: '01:30', endDate: '2026-03-08', endTime: '03:30',
    })).toContain('DTSTART:20260308T063000Z\r\nDTEND:20260308T073000Z');
    expect(event({
      timeZone: 'America/New_York', startDate: '2026-11-01', startTime: '00:30', endDate: '2026-11-01', endTime: '02:30',
    })).toContain('DTSTART:20261101T043000Z\r\nDTEND:20261101T073000Z');
  });

  it.each([
    ['America/New_York', '2026-03-08', '02:30', 'nonexistent'],
    ['America/New_York', '2026-11-01', '01:30', 'ambiguous'],
    ['Australia/Lord_Howe', '2026-04-05', '01:45', 'ambiguous'],
    ['Pacific/Apia', '2011-12-30', '12:00', 'nonexistent'],
  ])('rejects %s %s %s when there is no unique corresponding instant', (timeZone, day, time, code) => {
    const value = { timeZone, startDate: day, startTime: time };
    expect(() => event(value)).toThrow(expect.objectContaining({ code, field: 'startTime' }));
  });

  it('emits exclusive all-day end dates as DATE values without any zone conversion', () => {
    const allDay = { allDay: true, startTime: '', endTime: '', timeZone: 'Pacific/Kiritimati' };
    expect(event(allDay)).toContain('DTSTART;VALUE=DATE:20261022\r\nDTEND;VALUE=DATE:20261023');
    expect(() => event({ ...allDay, endDate: example.startDate })).toThrow(expect.objectContaining({ code: 'range', field: 'endDate' }));
  });

  it('validates required fields, calendar bounds, and chronological ordering', () => {
    const cases = [
      [{ title: '  ' }, 'required', 'title'],
      [{ startDate: '' }, 'required', 'startDate'],
      [{ startDate: '2026-02-29' }, 'format', 'startDate'],
      [{ startTime: '23:59:60' }, 'format', 'startTime'],
      [{ endTime: '24:00' }, 'format', 'endTime'],
      [{ timeZone: '' }, 'required', 'timeZone'],
      [{ timeZone: 'America/Invalid' }, 'format', 'timeZone'],
      [{ timeZone: '+08:00' }, 'format', 'timeZone'],
      [{ startDate: example.endDate, startTime: example.endTime }, 'range', 'endTime'],
      [{ endDate: '2026-10-21' }, 'range', 'endDate'],
    ] as const;
    for (const [patch, code, field] of cases) {
      expect(() => event(patch)).toThrow(expect.objectContaining({ code, field }));
    }
  });

  it('folds UTF-8 lines without splitting characters or injecting calendar properties', () => {
    const title = '工作坊, session; one\\two';
    const location = 'Studio; Third Floor';
    const description = '🎨中文'.repeat(30) + '\r\nEND:VEVENT\rUID:injected\nAnd more';
    const raw = event({ title, location, description });
    expect(raw.split('\r\n').every(line => new TextEncoder().encode(line).length <= 75)).toBe(true);
    expect(raw).toContain('\r\n ');
    const unfolded = raw.replace(/\r\n /g, '');
    expect(unfolded).toContain('SUMMARY:工作坊\\, session\\; one\\\\two\r\n');
    expect(unfolded).toContain('LOCATION:Studio\\; Third Floor\r\n');
    expect(unfolded).toContain('DESCRIPTION:' + '🎨中文'.repeat(30) + '\\nEND:VEVENT\\nUID:injected\\nAnd more\r\n');
    expect(() => event({ description: 'bad\uD800' })).toThrow(expect.objectContaining({ code: 'unicode', field: 'description' }));
    expect(() => event({ uid: 'id\r\nUID:injected' })).toThrow(expect.objectContaining({ code: 'format', field: 'uid' }));
    expect(() => event({ stamp: '2025-02-29T06:07:08Z' })).toThrow(expect.objectContaining({ code: 'format', field: 'stamp' }));
  });
});
