import {
  CalendarBlankIcon, EnvelopeSimpleIcon, IdentificationCardIcon, LinkSimpleIcon, MapPinIcon,
  PhoneIcon, TextTIcon, ChatTextIcon, WifiHighIcon, type Icon,
} from '@phosphor-icons/react';
import type { Locale } from '../../../i18n/locale';
import { tr } from '../../general/ui';
import { newEventIdentity } from './event';
import type { QrContent, QrContentKind, QrContentOf } from './types';
import type { QrContentError } from './validate';

export type { QrContentKind } from './types';
type Definition<K extends QrContentKind> = {
  zh: string;
  en: string;
  icon: Icon;
  create: () => QrContentOf<K>;
};

export const qrContentRegistry: { [K in QrContentKind]: Definition<K> } = {
  url: {
    zh: '网址', en: 'URL', icon: LinkSimpleIcon,
    create: () => ({ kind: 'url', value: 'https://example.com' }),
  },
  text: {
    zh: '文本', en: 'Text', icon: TextTIcon,
    create: () => ({ kind: 'text', value: 'Hello, world!' }),
  },
  wifi: {
    zh: 'Wi-Fi', en: 'Wi-Fi', icon: WifiHighIcon,
    create: () => ({ kind: 'wifi', ssid: 'LibreCosta-Guest', encryption: 'WPA', password: 'example123', hidden: false }),
  },
  vcard: {
    zh: '联系人', en: 'vCard', icon: IdentificationCardIcon,
    create: () => ({
      kind: 'vcard', familyName: 'Morgan', givenName: 'Alex', displayName: '',
      organization: 'LibreCosta', jobTitle: 'Developer', phone: '+12025550123', mobile: '',
      email: 'hello@example.com', website: 'https://librecosta.com', street: '',
      city: '', region: '', postalCode: '', country: '', note: '',
    }),
  },
  email: {
    zh: '电子邮件', en: 'Email', icon: EnvelopeSimpleIcon,
    create: () => ({ kind: 'email', recipient: 'hello@example.com', subject: 'Hello', body: 'Welcome' }),
  },
  phone: {
    zh: '电话', en: 'Phone', icon: PhoneIcon,
    create: () => ({ kind: 'phone', number: '+12025550123' }),
  },
  sms: {
    zh: '短信', en: 'SMS', icon: ChatTextIcon,
    create: () => ({ kind: 'sms', number: '+12025550123', body: 'Hello there' }),
  },
  location: {
    zh: '地理位置', en: 'Location', icon: MapPinIcon,
    create: () => ({ kind: 'location', latitude: '30.5728', longitude: '104.0668' }),
  },
  event: {
    zh: '日历活动', en: 'Event', icon: CalendarBlankIcon,
    create: () => ({
      kind: 'event', title: 'Creative Workshop', startDate: '2026-12-10', startTime: '10:00',
      endDate: '2026-12-10', endTime: '11:00', allDay: false, timeZone: 'UTC',
      location: '', description: '', ...newEventIdentity(),
    }),
  },
};

export const qrContentKinds = Object.keys(qrContentRegistry) as QrContentKind[];
export function createQrContent<K extends QrContentKind>(kind: K): QrContentOf<K> {
  const entry: Definition<K> = qrContentRegistry[kind];
  return entry.create();
}

export function summarizeQrContent(content: QrContent, locale: Locale): string {
  let summary: string;
  switch (content.kind) {
    case 'text':
      summary = /^\s*wifi:/i.test(content.value)
        ? tr(locale, '无线网络内容', 'Wi-Fi content') : content.value;
      break;
    case 'url': summary = content.value; break;
    case 'wifi': summary = content.ssid; break;
    case 'vcard': summary = content.displayName.trim() || [content.givenName, content.familyName].filter(Boolean).join(' '); break;
    case 'email': summary = content.recipient; break;
    case 'phone':
    case 'sms': summary = content.number; break;
    case 'location': summary = [content.latitude, content.longitude].filter(Boolean).join(', '); break;
    case 'event': summary = content.title; break;
  }
  return summary.trim().replace(/\s+/g, ' ').slice(0, 120) || qrContentRegistry[content.kind][locale];
}

export const qrContentFields: Record<string, readonly [zh: string, en: string]> = {
  value: ['内容', 'Content'],
  url: ['网址', 'URL'],
  ssid: ['网络名称（SSID）', 'Network name (SSID)'],
  password: ['密码', 'Password'],
  familyName: ['姓氏', 'Family name'],
  givenName: ['名字', 'Given name'],
  displayName: ['显示名称', 'Display name'],
  organization: ['组织', 'Organization'],
  jobTitle: ['职位', 'Job title'],
  phone: ['电话', 'Phone'],
  mobile: ['手机', 'Mobile'],
  email: ['电子邮件', 'Email'],
  website: ['网站', 'Website'],
  street: ['街道', 'Street address'],
  city: ['城市', 'City'],
  region: ['州 / 省', 'State / province'],
  postalCode: ['邮政编码', 'Postal code'],
  country: ['国家 / 地区', 'Country / region'],
  note: ['备注', 'Note'],
  recipient: ['收件人', 'Recipient'],
  subject: ['主题', 'Subject'],
  body: ['正文', 'Message'],
  number: ['电话号码', 'Phone number'],
  latitude: ['纬度', 'Latitude'],
  longitude: ['经度', 'Longitude'],
  title: ['活动名称', 'Event name'],
  startDate: ['开始日期', 'Start date'],
  startTime: ['开始时间', 'Start time'],
  endDate: ['结束日期', 'End date'],
  endTime: ['结束时间', 'End time'],
  timeZone: ['时区', 'Time zone'],
  location: ['活动地点', 'Event location'],
  description: ['活动说明', 'Description'],
};

export function qrContentErrorLabel(error: QrContentError, locale: Locale): string {
  const [zh, en] = qrContentFields[error.field] ?? ['内容', 'Content'];
  switch (error.code) {
    case 'required': return tr(locale, `请填写${zh}。`, `Enter ${en.toLowerCase()}.`);
    case 'unicode': return tr(locale, '内容包含无效的 Unicode 字符。', 'The content contains invalid Unicode.');
    case 'limit': return tr(locale, '编码内容超过 2,000 个 UTF-16 单元。', 'Encoded content exceeds 2,000 UTF-16 code units.');
    case 'ambiguous': return tr(locale, `${zh}在所选时区重复出现。请选择其他时间或时区。`,
      `${en} occurs twice in this time zone. Choose a different time or zone.`);
    case 'nonexistent': return tr(locale, `${zh}在所选时区不存在。请选择其他时间或时区。`,
      `${en} does not exist in this time zone. Choose a different time or zone.`);
    case 'range':
      if (error.field === 'ssid') return tr(locale, '网络名称（SSID）最多为 32 个 UTF-8 字节。', 'The SSID must be at most 32 UTF-8 bytes.');
      if (error.field === 'password') return tr(locale, '密码长度不符合所选加密方式。', 'The password length is invalid for the selected security type.');
      if (error.field === 'latitude') return tr(locale, '纬度应在 −90 到 90 之间。', 'Latitude must be between −90 and 90.');
      if (error.field === 'longitude') return tr(locale, '经度应在 −180 到 180 之间。', 'Longitude must be between −180 and 180.');
      if (error.field === 'endDate' || error.field === 'endTime') {
        return tr(locale, '结束时间必须晚于开始时间。', 'The event must end after it starts.');
      }
      return tr(locale, `${zh}超出允许范围。`, `${en} is out of range.`);
    case 'format':
      if (error.field === 'url' || error.field === 'website') return tr(locale, '请输入完整的 HTTP 或 HTTPS 网址。', 'Enter a complete HTTP or HTTPS URL.');
      if (error.field === 'number') return tr(locale, '请输入带有国家或地区区号的国际号码，例如 +12025550123。',
        'Enter an international number with its country code, for example +12025550123.');
      return tr(locale, `请输入有效的${zh}。`, `Enter a valid ${en.toLowerCase()}.`);
  }
}
