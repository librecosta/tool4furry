import type { Locale } from './locale';
import { badgeQrStyleIds } from '../tools/fursona-badge-workshop/badge-qr-styles';
import { qrStyleLabels } from '../tools/qr-code-generator/labels';
import { auditMessages, projectMessages, type TranslationOverrides } from './projection';
import { resources } from './resources';
import type { MessageProjection, MessageSource } from './translator';

type Scope = keyof typeof resources;
type ScopeResource = { en: MessageSource; translations: Readonly<Partial<Record<Locale, TranslationOverrides>>> };
const scopeResources: Readonly<Record<Scope, ScopeResource>> = resources;

const sharedScopes = {
  general: undefined,
  'ui-workbench': ['image-stitcher', 'image-object-remover', 'audio-video-to-text', 'pdf-to-images'],
  'pdf-pages': ['pdf-split', 'pdf-to-images'],
  'image-mask': ['image-object-remover', 'background-remover', 'telegram-sticker-maker'],
  'telegram-sticker-maker': ['discord-to-telegram-sticker'],
  image: ['pdf-to-images', 'telegram-sticker-maker', 'discord-to-telegram-sticker', 'image-compressor', 'images-to-pdf', 'palette-extractor', 'comic-page-organizer', 'background-remover',
    'svg-converter', 'fursona-badge-workshop', 'qr-code-generator', 'code-image-generator', 'image-stitcher', 'image-object-remover', 'image-converter', 'image-resize-crop', 'image-watermark', 'avatar-cropper'],
  'ui-creative-assets': ['background-remover', 'code-image-generator', 'fursona-badge-workshop', 'qr-code-generator', 'lab'],
  'ui-date-time': ['timestamp-converter', 'qr-code-generator', 'lab'],
} satisfies Partial<Record<Scope, readonly string[] | undefined>>;

const badgeQrMessages = [
  ...badgeQrStyleIds.map(id => qrStyleLabels[id]),
  'qr-code-generator.startColor', 'qr-code-generator.endColor',
] as const;

// Only the errors surfaced by the shared subtitle editor and serializer.
const captionMessages = [
  'subtitle-tools.cueIndexInvalidTimestampCheckHoursMinutes',
  'subtitle-tools.cueIndexEndTimeMustBeLater',
  'subtitle-tools.cueIndexSubtitleTextIsEmpty',
  'subtitle-tools.cueIndexTheTextContainsAnInvalid',
  'subtitle-tools.cueIndexAnotherTimingLineAppearsIn',
  'subtitle-tools.cueIndexWebvttCueTextCannotContain',
  'subtitle-tools.cueIndexWebvttInterpretsTheTimestampTag',
  'subtitle-tools.subtitleTextExceedsThe16MillionUtf',
  'subtitle-tools.theFileExceedsThe100000Cue',
  'subtitle-tools.theSubtitleFileExceedsThe32Mib',
  'subtitle-tools.thereAreNoSubtitlesToExport',
] as const satisfies readonly (keyof typeof resources['subtitle-tools']['en'])[];

export function projectToolMessages(tool: string, locale: Locale): MessageProjection {
  const scopes = [...Object.entries(sharedScopes).filter(([, consumers]) => !consumers || consumers.includes(tool)).map(([scope]) => scope), tool];
  const messages = Object.assign({}, ...scopes.flatMap(scope =>
    Object.hasOwn(resources, scope) ? [projectScope(scope as Scope, locale)] : [],
  )) as MessageProjection;
  if (tool === 'audio-video-to-text') {
    const subtitles = projectScope('subtitle-tools', locale);
    return { ...messages, ...Object.fromEntries(captionMessages.map(key => [key, subtitles[key]])) };
  }
  if (tool !== 'fursona-badge-workshop') return messages;
  const qrMessages = projectScope('qr-code-generator', locale);
  return { ...messages, ...Object.fromEntries(badgeQrMessages.map(key => [key, qrMessages[key]])) };
}

function projectScope(scope: Scope, locale: Locale): MessageProjection {
  const { en, translations } = scopeResources[scope];
  return projectMessages(en, translations[locale], locale).projection;
}

export function auditScopeMessages(scope: Scope, locale: Locale) {
  const { en, translations } = scopeResources[scope];
  return auditMessages(en, translations[locale], locale);
}
