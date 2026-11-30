import type { Locale } from './locale-registry';

/** Localized structured data has an English baseline and optional additional variants. */
export type Localized<Value> = { readonly en: Value } & Readonly<Partial<Record<Locale, Value>>>;

export function getLocalized<Value>(values: Localized<Value>, locale: Locale): Value {
  return values[locale] ?? values.en;
}
