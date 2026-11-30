import { qrInputLimit, readPayload } from '../matrix/creative-matrix';
import { serializeEvent } from './event';
import type { EmailContent, QrContent, VCardContent, WifiContent } from './types';
import { escapeText, foldContentLines, QrContentError, validateText, validateUnicode } from './validate';

const utf8 = new TextEncoder();

function singleLine(value: string, field: string) {
  validateUnicode(value, field);
  if (/[\u0000-\u001F\u007F]/.test(value)) throw new QrContentError('format', field);
  return value;
}

function requireNonBlank(value: string, field: string) {
  if (!/\S/u.test(value)) throw new QrContentError('required', field);
  return value;
}

function webUrl(value: string, field: string) {
  const original = requireNonBlank(singleLine(value, field), field);
  if (!/^https?:\/\/[^/?#]/i.test(original) || /[\s\\<>"^{}|`]|%(?![0-9a-f]{2})/iu.test(original)) {
    throw new QrContentError('format', field);
  }
  try {
    if (new URL(original).hostname) return original;
  } catch {
    // Use the same field error for every invalid URL.
  }
  throw new QrContentError('format', field);
}

function wifiEscape(value: string) {
  return value.replace(/[\\;,":]/g, '\\$&');
}

const hex = /^[0-9a-f]+$/i;
function serializeWifi({ ssid, encryption, password, hidden }: WifiContent) {
  if (encryption !== 'WPA' && encryption !== 'WEP' && encryption !== 'nopass') throw new QrContentError('format', 'encryption');
  if (typeof hidden !== 'boolean') throw new QrContentError('format', 'hidden');
  singleLine(ssid, 'ssid');
  if (!ssid) throw new QrContentError('required', 'ssid');
  if (utf8.encode(ssid).length > 32) throw new QrContentError('range', 'ssid');
  const name = hex.test(ssid) ? `"${ssid}"` : wifiEscape(ssid);
  let result = `WIFI:T:${encryption};S:${name};`;
  if (encryption !== 'nopass') {
    singleLine(password, 'password');
    if (!password) throw new QrContentError('required', 'password');
    const bytes = utf8.encode(password).length;
    const valid = encryption === 'WPA'
      ? (bytes >= 8 && bytes <= 63) || (bytes === 64 && hex.test(password))
      : [5, 13, 29].includes(bytes) || ([10, 26, 58].includes(bytes) && hex.test(password));
    if (!valid) throw new QrContentError('range', 'password');
    result += `P:${wifiEscape(password)};`;
  }
  return result + (hidden ? 'H:true;;' : ';');
}

function emailParts(value: string, field: string) {
  requireNonBlank(singleLine(value, field), field);
  const at = value.lastIndexOf('@');
  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  // Accept a single dot-atom or explicitly quoted local part. URI encoding follows validation.
  const atom = /^[0-9a-z!#$%&'*+\-/=?^_`{|}~.\u0080-\u{10FFFF}]+$/iu;
  const quotedLocal = /^"(?:[^"\\]|\\[\x20-\x7E])*"$/.test(local);
  if (at < 1 || !domain || /[\s@#%:/\\?&=\[\]]/u.test(domain) ||
      !(quotedLocal || (atom.test(local) && !/\s|^\.|\.\.|\.$/u.test(local)))) {
    throw new QrContentError('format', field);
  }
  let asciiDomain: string;
  try {
    asciiDomain = new URL('http://' + domain).hostname;
  } catch {
    throw new QrContentError('format', field);
  }
  if (asciiDomain.length > 253 ||
      !asciiDomain.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) {
    throw new QrContentError('format', field);
  }
  return { local, domain: asciiDomain };
}

function uriComponent(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, character => '%' + character.charCodeAt(0).toString(16).toUpperCase());
}

function serializeEmail({ recipient, subject, body }: EmailContent) {
  const { local, domain } = emailParts(recipient, 'recipient');
  singleLine(subject, 'subject');
  validateText(body, 'body');
  const parameters = [];
  if (subject) parameters.push('subject=' + uriComponent(subject));
  if (body) parameters.push('body=' + uriComponent(body.replace(/\r\n|\r|\n/g, '\r\n')));
  return `mailto:${uriComponent(local)}@${domain}${parameters.length ? '?' + parameters.join('&') : ''}`;
}

function phoneNumber(value: string, field = 'number', international = true) {
  requireNonBlank(singleLine(value, field), field);
  const compact = value.replace(/[ .()\-\u00A0\u202F]/g, '');
  const valid = international ? /^\+[1-9][0-9]{1,14}$/.test(compact) : /^(?:\+[1-9][0-9]{1,14}|[0-9]+)$/.test(compact);
  if (!valid) throw new QrContentError('format', field);
  return compact;
}

function serializeVCard(content: VCardContent) {
  const text = (field: Exclude<keyof VCardContent, 'kind'>) => escapeText(validateText(content[field], field));
  const fullName = /\S/u.test(content.displayName)
    ? text('displayName')
    : [content.givenName && text('givenName'), content.familyName && text('familyName')].filter(Boolean).join(' ');
  if (![content.displayName, content.givenName, content.familyName].some(value => /\S/u.test(value))) {
    throw new QrContentError('required', 'displayName');
  }
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${text('familyName')};${text('givenName')};;;`, `FN:${fullName}`];
  if (content.organization) lines.push(`ORG:${text('organization')}`);
  if (content.jobTitle) lines.push(`TITLE:${text('jobTitle')}`);
  if (content.phone) lines.push(`TEL;TYPE=WORK:${phoneNumber(content.phone, 'phone', false)}`);
  if (content.mobile) lines.push(`TEL;TYPE=CELL:${phoneNumber(content.mobile, 'mobile', false)}`);
  if (content.email) {
    emailParts(content.email, 'email');
    lines.push(`EMAIL:${text('email')}`);
  }
  if (content.website) lines.push(`URL:${webUrl(content.website, 'website')}`);
  const address = [text('street'), text('city'), text('region'), text('postalCode'), text('country')];
  if (address.some(Boolean)) lines.push(`ADR:;;${address.join(';')}`);
  if (content.note) lines.push(`NOTE:${text('note')}`);
  return foldContentLines([...lines, 'END:VCARD']);
}

function coordinate(value: string, field: 'latitude' | 'longitude', maximum: number) {
  requireNonBlank(singleLine(value, field), field);
  const match = /^([+-]?)(\d+)(\.\d+)?$/.exec(value.trim());
  if (!match) throw new QrContentError('format', field);
  const [, sign, integer, fraction = ''] = match;
  const whole = integer.replace(/^0+(?=\d)/, '');
  // Compare boundary fractions as digits so rounding cannot turn an out-of-range input into a valid one.
  if (Number(whole) > maximum || (Number(whole) === maximum && /[1-9]/.test(fraction))) {
    throw new QrContentError('range', field);
  }
  return (sign === '-' ? '-' : '') + whole + fraction;
}

function encodeFields(content: QrContent): string {
  switch (content.kind) {
    case 'url': return webUrl(content.value, 'url');
    case 'text': return requireNonBlank(validateUnicode(content.value, 'value'), 'value');
    case 'wifi': return serializeWifi(content);
    case 'vcard': return serializeVCard(content);
    case 'email': return serializeEmail(content);
    case 'phone': return 'tel:' + phoneNumber(content.number);
    case 'sms': {
      const number = phoneNumber(content.number);
      const body = validateText(content.body, 'body');
      return `sms:${number}${body ? '?body=' + uriComponent(body) : ''}`;
    }
    case 'location': return `geo:${coordinate(content.latitude, 'latitude', 90)},${coordinate(content.longitude, 'longitude', 180)}`;
    case 'event': return serializeEvent(content);
  }
}

export function serializeContent(content: QrContent): string {
  const value = encodeFields(content);
  if (value.length > qrInputLimit) throw new QrContentError('limit', 'content');
  return readPayload(value).text;
}
