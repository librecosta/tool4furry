import type { EventContent } from './event';

export type { EventContent } from './event';

export type UrlContent = { kind: 'url'; value: string };
export type TextContent = { kind: 'text'; value: string };
export type WifiContent = { kind: 'wifi'; ssid: string; encryption: 'WPA' | 'WEP' | 'nopass'; password: string; hidden: boolean };
export type VCardContent = {
  kind: 'vcard';
  familyName: string;
  givenName: string;
  displayName: string;
  organization: string;
  jobTitle: string;
  phone: string;
  mobile: string;
  email: string;
  website: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  note: string;
};
export type EmailContent = { kind: 'email'; recipient: string; subject: string; body: string };
export type PhoneContent = { kind: 'phone'; number: string };
export type SmsContent = { kind: 'sms'; number: string; body: string };
export type LocationContent = { kind: 'location'; latitude: string; longitude: string };

export type QrContent = UrlContent | TextContent | WifiContent | VCardContent | EmailContent | PhoneContent | SmsContent | LocationContent | EventContent;
export type QrContentKind = QrContent['kind'];
export type QrContentOf<Kind extends QrContentKind> = Extract<QrContent, { kind: Kind }>;
