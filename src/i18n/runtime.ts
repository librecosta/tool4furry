import { createTranslator, type MessageArgs, type MessageKey, type MessageProjection, type MessageValue, type Translate as TypedTranslator } from './translator';
import { locales, type Locale } from './locale-registry';
import type { Source } from './resource-types';

export type Translate = TypedTranslator<Source>;
export type UiMessageKey = MessageKey<Source>;
export type UiMessageArgs<Key extends UiMessageKey> = MessageArgs<Source, Key>;
export type PlainMessageKey = { [Key in UiMessageKey]: UiMessageArgs<Key> extends [] ? Key : never }[UiMessageKey];
export type UiMessage = { key: UiMessageKey; params?: Readonly<Record<string, MessageValue>> };

const installed = new Map<Locale, MessageProjection>();
const translators = new Map<Locale, Translate>();
const missing = new Set<string>();

export function installMessages(locale: Locale, projection: MessageProjection): void {
  const previous = installed.get(locale);
  installed.set(locale, previous ? { ...previous, ...projection } : projection);
  translators.delete(locale);
}

export function translator(locale: Locale): Translate {
  const existing = translators.get(locale);
  if (existing) return existing;
  const result = createTranslator<Source>(locales[locale].intlLocale, installed.get(locale) ?? {}, {
    onMissing: import.meta.env.DEV ? (key) => {
      const id = `${locale}:${key}`;
      if (missing.has(id)) return;
      missing.add(id);
      console.warn('Missing projected UI message', id);
    } : undefined,
  });
  translators.set(locale, result);
  return result;
}

export function translate<Key extends UiMessageKey>(locale: Locale, key: Key, ...args: UiMessageArgs<Key>): string {
  return translator(locale)(key, ...args);
}

export function formatMessage(locale: Locale, { key, params }: UiMessage): string {
  return (translator(locale) as (key: UiMessageKey, params: UiMessage['params']) => string)(key, params);
}
