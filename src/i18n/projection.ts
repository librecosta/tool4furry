import {
  messageParamName, tokenizeMessage,
  type Message, type MessageProjection, type MessageSource,
} from './translator';

export type IntentionalEnglish = Readonly<{ english: true; reason: string }>;
export type TranslationOverrides = Readonly<Record<string, Message | IntentionalEnglish>>;

export function intentionalEnglish(reason: string): IntentionalEnglish {
  return { english: true, reason };
}

export function defineTranslations<const Source extends MessageSource>(
  _source: Source,
  entries: Readonly<Partial<Record<keyof NoInfer<Source>, Message | IntentionalEnglish>>>,
): Readonly<Partial<Record<keyof Source, Message | IntentionalEnglish>>> {
  return entries;
}

export type MessageStatus = 'translated' | 'intentionalEnglish' | 'fallback' | 'missingSource';

export type MessageDiagnostic = Readonly<{
  key: string;
  code: 'missingSource' | 'empty' | 'interpolation' | 'plural' | 'intentionalEnglish';
  locale: string;
}>;

interface AuditResult {
  readonly projection: MessageProjection;
  readonly counts: Readonly<Record<MessageStatus, number>>;
  readonly statuses: Readonly<Record<string, MessageStatus>>;
  readonly fallbackKeys: readonly string[];
  readonly diagnostics: readonly MessageDiagnostic[];
}

interface MessageContract {
  readonly params: ReadonlySet<string>;
  readonly selector?: string;
}

function isIntentionalEnglish(value: Message | IntentionalEnglish): value is IntentionalEnglish {
  return typeof value === 'object' && value !== null && Object.hasOwn(value, 'english');
}

function inspectMessage(
  value: unknown,
  categories: ReadonlySet<string>,
  report: (code: MessageDiagnostic['code']) => void,
): MessageContract | undefined {
  const params = new Set<string>();
  function inspectText(template: unknown) {
    if (typeof template !== 'string' || !template.trim()) {
      report('empty');
      return;
    }
    try {
      for (const token of tokenizeMessage(template)) {
        if (typeof token !== 'string') params.add(token.param);
      }
    } catch {
      report('interpolation');
    }
  }

  if (typeof value === 'string') {
    inspectText(value);
    return { params };
  }
  if (typeof value !== 'object' || value === null ||
      !('select' in value) || typeof value.select !== 'string' || !messageParamName.test(value.select) ||
      !('forms' in value) || typeof value.forms !== 'object' || value.forms === null ||
      !Object.hasOwn(value.forms, 'other') || Object.keys(value).some(key => key !== 'select' && key !== 'forms')) {
    report('plural');
    return;
  }
  for (const [category, template] of Object.entries(value.forms)) {
    if (!categories.has(category)) report('plural');
    inspectText(template);
  }
  params.add(value.select);
  return { params, selector: value.select };
}

function matchingParams(source: MessageContract, target: MessageContract): boolean {
  return source.selector === target.selector &&
    source.params.size === target.params.size &&
    [...source.params].every(name => target.params.has(name));
}

/** Expected keys come from call-site auditing. Their absence always fails the build. */
export function auditMessages(
  source: MessageSource,
  overrides: Readonly<Partial<TranslationOverrides>> | undefined,
  locale: string,
  expectedKeys: Iterable<string> = [],
): AuditResult {
  const diagnostics: MessageDiagnostic[] = [];
  const statuses: Record<string, MessageStatus> = Object.create(null);
  const projection: Record<string, MessageProjection[string]> = Object.create(null);
  const counts = { translated: 0, intentionalEnglish: 0, fallback: 0, missingSource: 0 };
  const fallbackKeys: string[] = [];
  const sourceLocale = 'en';
  const english = new Set<string>(new Intl.PluralRules(sourceLocale).resolvedOptions().pluralCategories);
  const target = new Set<string>(new Intl.PluralRules(locale).resolvedOptions().pluralCategories);
  const englishPage = new Intl.Locale(locale).language === sourceLocale;
  const keys = new Set([...Object.keys(source), ...Object.keys(overrides ?? {}), ...expectedKeys]);

  function status(key: string, value: MessageStatus) {
    statuses[key] = value;
    counts[value]++;
  }

  for (const key of keys) {
    const reportSource = (code: MessageDiagnostic['code']) => diagnostics.push({ key, code, locale: sourceLocale });
    if (!Object.hasOwn(source, key)) {
      reportSource('missingSource');
      status(key, 'missingSource');
      continue;
    }

    const diagnosticCount = diagnostics.length;
    const englishMessage = source[key];
    const contract = inspectMessage(englishMessage, english, reportSource);
    if (!contract || diagnostics.length !== diagnosticCount) {
      status(key, 'missingSource');
      continue;
    }

    const override = overrides && Object.hasOwn(overrides, key) ? overrides[key] : undefined;
    if (override === undefined) {
      if (englishPage) {
        projection[key] = { message: englishMessage };
        status(key, 'translated');
      } else {
        projection[key] = { message: englishMessage, locale: sourceLocale };
        status(key, 'fallback');
        fallbackKeys.push(key);
      }
      continue;
    }

    const reportTarget = (code: MessageDiagnostic['code']) => diagnostics.push({ key, code, locale });
    if (isIntentionalEnglish(override)) {
      if (override.english !== true || typeof override.reason !== 'string' || !override.reason.trim() ||
          Object.keys(override).some(property => property !== 'english' && property !== 'reason')) {
        reportTarget('intentionalEnglish');
        continue;
      }
      projection[key] = { message: englishMessage, locale: sourceLocale };
      status(key, 'intentionalEnglish');
    } else {
      const translated = inspectMessage(override, target, reportTarget);
      if (translated && !matchingParams(contract, translated)) reportTarget('interpolation');
      if (!translated || diagnostics.length !== diagnosticCount) continue;
      projection[key] = { message: override };
      status(key, 'translated');
    }
  }

  return { counts, statuses, fallbackKeys, projection, diagnostics };
}

export class MessageContractError extends Error {
  constructor(readonly diagnostics: readonly MessageDiagnostic[]) {
    super(diagnostics.map(({ locale, key, code }) => `${locale}/${key} (${code})`).join(', '));
    this.name = 'MessageContractError';
  }
}

export function projectMessages(
  source: MessageSource,
  overrides: Readonly<Partial<TranslationOverrides>> | undefined,
  locale: string,
  expectedKeys?: Iterable<string>,
): Omit<AuditResult, 'diagnostics'> {
  const { diagnostics, ...result } = auditMessages(source, overrides, locale, expectedKeys);
  if (diagnostics.length > 0) throw new MessageContractError(diagnostics);
  return result;
}
