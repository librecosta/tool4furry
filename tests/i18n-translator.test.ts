import { describe, expect, it, vi } from 'vitest';
import { auditMessages, defineTranslations, intentionalEnglish, projectMessages } from '../src/i18n/projection';
import { createTranslator, defineMessages, plural, type MessageProjection } from '../src/i18n/translator';

const source = defineMessages({
  'export.download': 'Download',
  'example.info': '{subject} is {{structured}}. {value} · {subject}',
  'selection.count': plural('count', { one: 'One file', other: '{count} files' }),
  'file.type': 'SVG',
  'engine.name': 'WebGPU',
});

describe('message projection and translation', () => {
  it('formats named arguments in translation order, preserves literals and never interprets parameter values', () => {
    const zh = defineTranslations(source, {
      'export.download': '下载',
      'example.info': '{value} · {subject} · {{示例}} · {subject}',
      'file.type': 'SVG',
      'engine.name': intentionalEnglish('WebGPU is a protocol name.'),
    });
    const result = projectMessages(source, zh, 'zh-Hans');
    expect(result.counts).toEqual({ translated: 3, intentionalEnglish: 1, fallback: 1, missingSource: 0 });
    expect(result.fallbackKeys).toEqual(['selection.count']);
    expect(result.statuses['file.type']).toBe('translated');

    const shipped = JSON.parse(JSON.stringify(result.projection)) as MessageProjection;
    const t = createTranslator<typeof source>('zh-Hans', shipped);
    expect(t('example.info', { subject: '<text>{name}</text>', value: 0 }))
      .toBe('0 · <text>{name}</text> · {示例} · <text>{name}</text>');
    expect(t('engine.name')).toBe('WebGPU');
    expect(t('selection.count', { count: 1 })).toBe('One file');

    const en = createTranslator<typeof source>('en', projectMessages(source, undefined, 'en').projection);
    expect(en('example.info', { subject: 'JSON', value: false })).toBe('JSON is {structured}. false · JSON');
  });

  it('uses runtime cardinal rules for translated forms and English rules for fallback', () => {
    const ja = { 'selection.count': plural('count', { other: '{count} 件' }) };
    const translated = createTranslator<typeof source>('ja', projectMessages(source, ja, 'ja').projection);
    const fallback = createTranslator<typeof source>('ja', projectMessages(source, undefined, 'ja').projection);
    for (const count of [0, 1, 2, 1.5]) {
      expect(translated('selection.count', { count })).toBe(`${count} 件`);
    }
    expect(fallback('selection.count', { count: 1 })).toBe('One file');
    expect(fallback('selection.count', { count: 1.5 })).toBe('1.5 files');
  });

  it.each([
    ['es', 'other'], ['pt-BR', 'one'], ['de', 'other'], ['fr', 'one'],
  ])('uses the Intl cardinal choice for %s and leaves parameter formatting explicit', (locale, zeroForm) => {
    const target = { 'selection.count': plural('count', { one: 'one {count}', other: 'other {count}' }) };
    const t = createTranslator<typeof source>(locale, projectMessages(source, target, locale).projection);
    const fallback = createTranslator<typeof source>(locale, projectMessages(source, undefined, locale).projection);
    expect(t('selection.count', { count: 0 })).toBe(zeroForm + ' 0');
    expect(t('selection.count', { count: 1 })).toBe('one 1');
    expect(t('selection.count', { count: 2 })).toBe('other 2');
    expect(t('selection.count', { count: 1.5 })).toBe(locale === 'fr' || locale === 'pt-BR' ? 'one 1.5' : 'other 1.5');
    expect(t('selection.count', { count: 1000000 })).toBe('other 1000000');
    expect(t('selection.count', { count: -2 })).toBe('other -2');
    expect(fallback('selection.count', { count: 0 })).toBe('0 files');
    expect(fallback('selection.count', { count: 1 })).toBe('One file');
    expect(new Intl.NumberFormat(locale).format(1.5)).toBe('1,5');
    const timestamp = new Intl.DateTimeFormat(locale, {
      timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric',
    }).format(new Date('2026-12-01T00:00:00Z'));
    expect(timestamp).toMatch(/diciembre|dezembro|Dezember|décembre/);
  });

  it.each([
    ['ru-RU', ['many', 'one', 'few', 'many', 'other', 'one', 'few', 'many', 'few']],
    ['pl-PL', ['many', 'one', 'few', 'many', 'other', 'many', 'few', 'many', 'few']],
  ] as const)('uses the full cardinal set for %s, including negative and fractional values', (locale, expected) => {
    const target = { 'selection.count': plural('count', {
      one: 'one {count}', few: 'few {count}', many: 'many {count}', other: 'other {count}',
    }) };
    const t = createTranslator<typeof source>(locale, projectMessages(source, target, locale).projection);
    const counts = [0, 1, 2, 5, 1.5, 21, 22, 1_000_000, -2];
    expect(counts.map(count => t('selection.count', { count }))).toEqual(
      counts.map((count, index) => `${expected[index]} ${count}`),
    );
    const fallback = createTranslator<typeof source>(locale, projectMessages(source, undefined, locale).projection);
    expect(fallback('selection.count', { count: 21 })).toBe('21 files');
    expect(new Intl.NumberFormat(locale).format(1.5)).toBe('1,5');
  });

  it('reports missing English coverage independently of invalid translations', () => {
    const result = auditMessages(
      { ...source, 'empty.source': ' ', 'invalid.source': '{wrong placeholder}' },
      { 'export.download': ' ', 'example.info': '{subject} {missing}', unknown: 'Extra' },
      'fr',
      ['consumer.missing'],
    );
    expect(result.counts.missingSource).toBe(4);
    expect(result.diagnostics).toContainEqual({ locale: 'en', key: 'consumer.missing', code: 'missingSource' });
    expect(result.diagnostics).toContainEqual({ locale: 'fr', key: 'example.info', code: 'interpolation' });
    expect(result.diagnostics).toContainEqual({ locale: 'fr', key: 'export.download', code: 'empty' });
    expect(result.statuses['example.info']).toBeUndefined();
    expect(result.projection['example.info']).toBeUndefined();
  });

  it('rejects empty translations, malformed braces, invalid plural branches and missing reasons', () => {
    expect(() => projectMessages(source, { 'export.download': '  ' }, 'zh')).toThrow('zh/export.download (empty)');
    expect(() => projectMessages(source, { 'export.download': 'Invalid }' }, 'zh'))
      .toThrow('zh/export.download (interpolation)');
    expect(() => projectMessages(source, { 'selection.count': plural('count', { one: 'Not valid', other: '{count}' }) }, 'ja'))
      .toThrow('ja/selection.count (plural)');
    expect(() => projectMessages(source, { 'file.type': intentionalEnglish(' ') }, 'zh'))
      .toThrow('zh/file.type (intentionalEnglish)');
  });

  it('keeps unexpected runtime misses safe and diagnostic keys deduplicated', () => {
    const onMissing = vi.fn();
    const t = createTranslator<typeof source>('en', {}, { onMissing, unavailable: 'Content unavailable' });
    expect(t('file.type')).toBe('Content unavailable');
    expect(t('file.type')).toBe('Content unavailable');
    expect(onMissing).toHaveBeenCalledExactlyOnceWith('file.type');
  });

  it('derives each key and its parameters from the English source', () => {
    const t = createTranslator<typeof source>('en', projectMessages(source, undefined, 'en').projection);
    // @ts-expect-error unknown message key
    t('export.unknown');
    // @ts-expect-error a message with no parameters rejects extra arguments
    t('export.download', { count: 2 });
    // @ts-expect-error a plural selector must be a number
    t('selection.count', { count: '2' });
    // @ts-expect-error every required named parameter must be provided
    t('example.info', { value: 2 });
    // @ts-expect-error misspelled translation key
    defineTranslations(source, { 'engine.names': 'WebGPU' });
  });
});
