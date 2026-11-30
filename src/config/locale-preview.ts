import { getRegion, type Region } from './region';
import { type Locale, type LocalePreview } from '../i18n/locale';

// Candidates with complete page routes. Diagnostic routes remain available for all targets.
export const pageCandidateLocales = ['zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr'] as const satisfies readonly Locale[];

export function getPageLocalePreview(region: Region, dev: boolean, selected?: string): LocalePreview | undefined {
  const supported = getRegion(region).devCandidateLocales;
  if (selected !== undefined && !supported.some(locale => locale === selected && pageCandidateLocales.some(candidate => candidate === locale)))
    throw new Error(`Unsupported locale preview: ${region}/${selected}`);
  const locales = pageCandidateLocales.filter(locale => supported.includes(locale) && (dev || locale === selected));
  return locales.length ? { dev: true, locales, showOptions: true } : undefined;
}
