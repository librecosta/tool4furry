import { translate } from '../../../i18n/runtime';
import {
  CalendarBlankIcon, EnvelopeSimpleIcon, IdentificationCardIcon, LinkSimpleIcon, MapPinIcon,
  PhoneIcon, TextTIcon, ChatTextIcon, WifiHighIcon, type Icon,
} from '@phosphor-icons/react';
import type { Locale } from '../../../i18n/locale';
import type { QrLabelKey } from '../labels';
import { newEventIdentity } from './event';
import type { QrContent, QrContentKind, QrContentOf } from './types';
import type { QrContentError } from './validate';

export type { QrContentKind } from './types';
type Definition<K extends QrContentKind> = {
  title: QrLabelKey;
  icon: Icon;
  create: () => QrContentOf<K>;
};

export const qrContentRegistry: { [K in QrContentKind]: Definition<K> } = {
  url: {
    title: "qr-code-generator.url", icon: LinkSimpleIcon,
    create: () => ({ kind: 'url', value: 'https://example.com' }),
  },
  text: {
    title: "qr-code-generator.text", icon: TextTIcon,
    create: () => ({ kind: 'text', value: 'Hello, world!' }),
  },
  wifi: {
    title: "qr-code-generator.wiFi", icon: WifiHighIcon,
    create: () => ({ kind: 'wifi', ssid: 'LibreCosta-Guest', encryption: 'WPA', password: 'example123', hidden: false }),
  },
  vcard: {
    title: "qr-code-generator.vcard", icon: IdentificationCardIcon,
    create: () => ({
      kind: 'vcard', familyName: 'Morgan', givenName: 'Alex', displayName: '',
      organization: 'LibreCosta', jobTitle: 'Developer', phone: '+12025550123', mobile: '',
      email: 'hello@example.com', website: 'https://librecosta.com', street: '',
      city: '', region: '', postalCode: '', country: '', note: '',
    }),
  },
  email: {
    title: "qr-code-generator.email", icon: EnvelopeSimpleIcon,
    create: () => ({ kind: 'email', recipient: 'hello@example.com', subject: 'Hello', body: 'Welcome' }),
  },
  phone: {
    title: "qr-code-generator.phone", icon: PhoneIcon,
    create: () => ({ kind: 'phone', number: '+12025550123' }),
  },
  sms: {
    title: "qr-code-generator.sms", icon: ChatTextIcon,
    create: () => ({ kind: 'sms', number: '+12025550123', body: 'Hello there' }),
  },
  location: {
    title: "qr-code-generator.location", icon: MapPinIcon,
    create: () => ({ kind: 'location', latitude: '30.5728', longitude: '104.0668' }),
  },
  event: {
    title: "qr-code-generator.event", icon: CalendarBlankIcon,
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
        ? translate(locale, "qr-code-generator.wiFiContent") : content.value;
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
  return summary.trim().replace(/\s+/g, ' ').slice(0, 120) || translate(locale, qrContentRegistry[content.kind].title);
}

export const qrContentFields: Readonly<Record<string, QrLabelKey>> = {
  value: "qr-code-generator.content",
  url: "qr-code-generator.url",
  ssid: "qr-code-generator.networkNameSsid",
  password: "qr-code-generator.password",
  familyName: "qr-code-generator.familyName",
  givenName: "qr-code-generator.givenName",
  displayName: "qr-code-generator.displayName",
  organization: "qr-code-generator.organization",
  jobTitle: "qr-code-generator.jobTitle",
  phone: "qr-code-generator.phone",
  mobile: "qr-code-generator.mobile",
  email: "qr-code-generator.email",
  website: "qr-code-generator.website",
  street: "qr-code-generator.streetAddress",
  city: "qr-code-generator.city",
  region: "qr-code-generator.stateProvince",
  postalCode: "qr-code-generator.postalCode",
  country: "qr-code-generator.countryRegion",
  note: "qr-code-generator.note",
  recipient: "qr-code-generator.recipient",
  subject: "qr-code-generator.subject",
  body: "qr-code-generator.message",
  number: "qr-code-generator.phoneNumber",
  latitude: "qr-code-generator.latitude",
  longitude: "qr-code-generator.longitude",
  title: "qr-code-generator.eventName",
  startDate: "qr-code-generator.startDate",
  startTime: "qr-code-generator.startTime",
  endDate: "qr-code-generator.endDate",
  endTime: "qr-code-generator.endTime",
  timeZone: "qr-code-generator.timeZone",
  location: "qr-code-generator.eventLocation",
  description: "qr-code-generator.description",
};

export function qrContentErrorLabel(error: QrContentError, locale: Locale): string {
  const field = translate(locale, qrContentFields[error.field] ?? qrContentFields.value);
  switch (error.code) {
    case 'required': return translate(locale, "qr-code-generator.enterField", { field: field.toLocaleLowerCase(locale) });
    case 'unicode': return translate(locale, "qr-code-generator.theContentContainsInvalidUnicode");
    case 'limit': return translate(locale, "qr-code-generator.encodedContentExceeds2000Utf16");
    case 'ambiguous': return translate(locale, "qr-code-generator.fieldOccursTwiceInThisTimeZone", { field });
    case 'nonexistent': return translate(locale, "qr-code-generator.fieldDoesNotExistInThisTime", { field });
    case 'range':
      if (error.field === 'ssid') return translate(locale, "qr-code-generator.theSsidMustBeAtMost32");
      if (error.field === 'password') return translate(locale, "qr-code-generator.thePasswordLengthIsInvalidForThe");
      if (error.field === 'latitude') return translate(locale, "qr-code-generator.latitudeMustBeBetween90And90");
      if (error.field === 'longitude') return translate(locale, "qr-code-generator.longitudeMustBeBetween180And180");
      if (error.field === 'endDate' || error.field === 'endTime') {
        return translate(locale, "qr-code-generator.theEventMustEndAfterItStarts");
      }
      return translate(locale, "qr-code-generator.fieldIsOutOfRange", { field });
    case 'format':
      if (error.field === 'url' || error.field === 'website') return translate(locale, "qr-code-generator.enterACompleteHttpOrHttpsUrl");
      if (error.field === 'number') return translate(locale, "qr-code-generator.enterAnInternationalNumberWithItsCountry");
      return translate(locale, "qr-code-generator.enterAValidField", { field: field.toLocaleLowerCase(locale) });
  }
}
