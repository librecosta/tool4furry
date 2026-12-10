import type { Locale } from './locale';
import { auditMessages, projectMessages, type TranslationOverrides } from './projection';
import { resources } from './resources';
import type { MessageProjection, MessageSource } from './translator';

type Scope = keyof typeof resources;
type ScopeResource = { en: MessageSource; translations: Readonly<Partial<Record<Locale, TranslationOverrides>>> };
const scopeResources: Readonly<Record<Scope, ScopeResource>> = resources;

const sharedScopes = {
  general: undefined,
  'image-mask': ['background-remover', 'telegram-sticker-maker'],
  'telegram-sticker-maker': ['discord-to-telegram-sticker'],
  image: ['image-converter', 'image-resize-crop', 'image-watermark', 'avatar-cropper'],
  'ui-creative-assets': ['background-remover', 'code-image-generator', 'fursona-badge-workshop', 'qr-code-generator', 'lab'],
  'ui-date-time': ['timestamp-converter', 'qr-code-generator', 'lab'],
} satisfies Partial<Record<Scope, readonly string[] | undefined>>;

export function projectToolMessages(tool: string, locale: Locale): MessageProjection {
  const scopes = [...Object.entries(sharedScopes).filter(([, consumers]) => !consumers || consumers.includes(tool)).map(([scope]) => scope), tool];
  return Object.assign({}, ...scopes.flatMap(scope =>
    Object.hasOwn(resources, scope) ? [projectScope(scope as Scope, locale)] : [],
  ));
}

function projectScope(scope: Scope, locale: Locale): MessageProjection {
  const { en, translations } = scopeResources[scope];
  return projectMessages(en, translations[locale], locale).projection;
}

export function auditScopeMessages(scope: Scope, locale: Locale) {
  const { en, translations } = scopeResources[scope];
  return auditMessages(en, translations[locale], locale);
}

export function projectAllMessages(locale: Locale): MessageProjection {
  return Object.assign({}, ...Object.keys(resources).map(scope => projectScope(scope as Scope, locale)));
}
