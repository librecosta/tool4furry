import { describe, expect, it } from 'vitest';
import { encodeText, qrInputLimit } from '../src/tools/qr-code-generator/matrix/creative-matrix';
import { serializeContent } from '../src/tools/qr-code-generator/content/serialize';
import type { QrContent, VCardContent, WifiContent } from '../src/tools/qr-code-generator/content/types';

const wifi: WifiContent = {
  kind: 'wifi', encryption: 'WPA', ssid: 'LibreCosta-Guest', password: 'example123', hidden: false,
};

const card: VCardContent = {
  kind: 'vcard', familyName: 'Morgan', givenName: 'Alex', displayName: '',
  organization: '', jobTitle: '', phone: '', mobile: '', email: '', website: '',
  street: '', city: '', region: '', postalCode: '', country: '', note: '',
};

function rejects(content: QrContent, code: string, field: string) {
  expect(() => serializeContent(content)).toThrow(expect.objectContaining({ name: 'QrContentError', code, field }));
}

describe('structured QR payloads', () => {
  it('validates an HTTP URL and retains its payload verbatim', () => {
    const value = 'HTTPS://ExAmPle.com/A/茶/../Case?q=%2f&foo=é#KeEp';
    expect(serializeContent({ kind: 'url', value })).toBe(value);
    for (const value of [' http://example.com', 'http:///example.com', 'https://example.com/%G2', 'https://e.test/a\nb',
      'mailto:hello@example.com', 'https://example.com\\wrong']) {
      rejects({ kind: 'url', value }, 'format', 'url');
    }
  });

  it('preserves literal text, combining characters and mixed endings', () => {
    const value = '  e\u0301雪🦊\rA\nB\r\n{"emoji":"🌿"}\n ';
    expect(serializeContent({ kind: 'text', value })).toBe(value);
    rejects({ kind: 'text', value: '  \r\n ' }, 'required', 'value');
    rejects({ kind: 'text', value: 'a\uD800' }, 'unicode', 'value');
  });

  it('serializes WPA, WEP and open networks with the documented delimiters', () => {
    expect(serializeContent(wifi)).toBe('WIFI:T:WPA;S:LibreCosta-Guest;P:example123;;');
    expect(serializeContent({ ...wifi, encryption: 'WEP', password: 'A1B2C3D4E5' }))
      .toBe('WIFI:T:WEP;S:LibreCosta-Guest;P:A1B2C3D4E5;;');
    expect(serializeContent({ ...wifi, encryption: 'nopass', hidden: true, password: 'unused' }))
      .toBe('WIFI:T:nopass;S:LibreCosta-Guest;H:true;;');
    expect(serializeContent({ ...wifi, ssid: 'ABCD', password: 'abc1'.repeat(16) }))
      .toBe('WIFI:T:WPA;S:"ABCD";P:' + 'abc1'.repeat(16) + ';;');
  });

  it('escapes all five Wi-Fi structural characters and keeps Unicode data', () => {
    expect(serializeContent({ ...wifi, ssid: '访客;"东:区",\\', password: ' 密码;T:"nopass",\\ ' }))
      .toBe('WIFI:T:WPA;S:访客\\;\\"东\\:区\\"\\,\\\\;P: 密码\\;T\\:\\"nopass\\"\\,\\\\ ;;');
    rejects({ ...wifi, ssid: '' }, 'required', 'ssid');
    rejects({ ...wifi, ssid: '访'.repeat(11) }, 'range', 'ssid');
    rejects({ ...wifi, password: 'short' }, 'range', 'password');
    rejects({ ...wifi, hidden: true, password: '' }, 'required', 'password');
    rejects({ ...wifi, password: 'goodpass\nT:nopass' }, 'format', 'password');
  });

  it('emits a vCard 3.0 with structured contact properties and no empty optional lines', () => {
    const value = serializeContent({
      ...card, familyName: '林', givenName: '小雨', organization: '远岸;开物', jobTitle: 'Developer',
      phone: '+1 (202) 555-0123', mobile: '+86 138 0000 0000', email: 'hello@example.com', website: 'https://example.com/a?x=1#Top',
      street: '朝阳,路 1 号', city: '北京', region: '北;京', postalCode: '100000', country: '中国',
      note: '第一行\r\nNOTE:保留为备注\\内容；\r最后一行\n字段',
    });
    expect(value.split('\r\n')).toEqual([
      'BEGIN:VCARD', 'VERSION:3.0', 'N:林;小雨;;;', 'FN:小雨 林', 'ORG:远岸\\;开物', 'TITLE:Developer',
      'TEL;TYPE=WORK:+12025550123', 'TEL;TYPE=CELL:+8613800000000', 'EMAIL:hello@example.com',
      'URL:https://example.com/a?x=1#Top', 'ADR:;;朝阳\\,路 1 号;北京;北\\;京;100000;中国',
      'NOTE:第一行\\nNOTE:保留为备注\\\\内容；\\n最后一行\\n字段', 'END:VCARD', '',
    ]);
    expect(serializeContent(card)).toBe('BEGIN:VCARD\r\nVERSION:3.0\r\nN:Morgan;Alex;;;\r\nFN:Alex Morgan\r\nEND:VCARD\r\n');
    expect(serializeContent({ ...card, displayName: 'Alex M.\r\nROLE:TXT' })).toContain('FN:Alex M.\\nROLE:TXT\r\n');
    rejects({ ...card, familyName: '', givenName: '' }, 'required', 'displayName');
    rejects({ ...card, email: 'x@example.com\r\nROLE:injected' }, 'format', 'email');
  });

  it('folds vCard lines without splitting UTF-8 characters', () => {
    const note = '四字🦊,'.repeat(30);
    const value = serializeContent({ ...card, note });
    const encoded = new TextEncoder();
    for (const line of value.split('\r\n')) expect(encoded.encode(line).length).toBeLessThanOrEqual(75);
    expect(value).toContain('\r\n ');
    expect(value.replace(/\r\n /g, '')).toContain('NOTE:' + note.replace(/,/g, '\\,') + '\r\nEND:VCARD');
  });

  it('produces an RFC 6068 URI with one escaped address and safe query components', () => {
    const sample: QrContent = { kind: 'email', recipient: 'a+tag%40@example.com', subject: '你好 &bcc=decoy', body: '问候\r甲\n乙\r\n🦊%#' };
    const actual = serializeContent(sample);
    expect(actual).toBe('mailto:a%2Btag%2540@example.com?subject=%E4%BD%A0%E5%A5%BD%20%26bcc%3Ddecoy&body=' +
      '%E9%97%AE%E5%80%99%0D%0A%E7%94%B2%0D%0A%E4%B9%99%0D%0A%F0%9F%A6%8A%25%23');
    expect(serializeContent({ ...sample, recipient: 'hello@example.com', subject: '', body: '' })).toBe('mailto:hello@example.com');
    expect(serializeContent({ ...sample, recipient: 'hello@例子.测试', subject: '', body: '' }))
      .toBe('mailto:hello@xn--fsqu00a.xn--0zwm56d');
    rejects({ ...sample, subject: 'Hello\r\nBcc:bad@example.com' }, 'format', 'subject');
    rejects({ ...sample, recipient: 'hello@example.com?bcc=bad@example.com' }, 'format', 'recipient');
  });

  it('normalizes international visual separators and escapes SMS body bytes', () => {
    expect(serializeContent({ kind: 'phone', number: '+1 (202) 555.0123' })).toBe('tel:+12025550123');
    expect(serializeContent({ kind: 'sms', number: '+1-202-555-0123', body: '您好? #&%\n第二行' }))
      .toBe('sms:+12025550123?body=%E6%82%A8%E5%A5%BD%3F%20%23%26%25%0A%E7%AC%AC%E4%BA%8C%E8%A1%8C');
    expect(serializeContent({ kind: 'sms', number: '+12025550123', body: '' })).toBe('sms:+12025550123');
    rejects({ kind: 'phone', number: '2025550123' }, 'format', 'number');
    rejects({ kind: 'sms', number: '+12025550123?body=unsafe', body: '' }, 'format', 'number');
  });

  it('accepts zero, negative and boundary coordinates without rounding', () => {
    expect(serializeContent({ kind: 'location', latitude: '0', longitude: '0' })).toBe('geo:0,0');
    expect(serializeContent({ kind: 'location', latitude: '-30.5728', longitude: '104.0668' })).toBe('geo:-30.5728,104.0668');
    expect(serializeContent({ kind: 'location', latitude: '-90.000', longitude: '+180' })).toBe('geo:-90.000,180');
    rejects({ kind: 'location', latitude: '', longitude: '0' }, 'required', 'latitude');
    for (const latitude of ['NaN', 'Infinity', '1e-3', '1,2']) rejects({ kind: 'location', latitude, longitude: '0' }, 'format', 'latitude');
    rejects({ kind: 'location', latitude: '90.00000000000000001', longitude: '0' }, 'range', 'latitude');
    rejects({ kind: 'location', latitude: '0', longitude: '-180.1' }, 'range', 'longitude');
  });

  it('applies the product limit after serializing and uses the same byte path as Text', () => {
    expect(serializeContent({ kind: 'text', value: 'x'.repeat(qrInputLimit) })).toHaveLength(qrInputLimit);
    rejects({ kind: 'text', value: 'x'.repeat(qrInputLimit + 1) }, 'limit', 'content');
    rejects({ kind: 'email', recipient: 'hello@example.com', subject: '', body: '雪'.repeat(230) }, 'limit', 'content');
    const serialized = serializeContent({ ...wifi, ssid: '北区', password: 'complex-pass' });
    const { matrix, payload } = encodeText(serialized, { ecc: 'M', version: 'auto', mask: 'auto' });
    expect(matrix.version).toBeGreaterThan(0);
    expect(payload.text).toBe(serialized);
    expect([...payload.bytes]).toEqual([...new TextEncoder().encode(serialized)]);
  });
});
