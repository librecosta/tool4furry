import { getRegion, type Region } from './region';
import { type Locale, type LocalePreview } from '../i18n/locale';

// Candidates with complete page routes. Diagnostic routes remain available for all targets.
export const pageCandidateLocales = ['zh-Hant', 'ja', 'ko', 'es', 'pt-BR', 'de', 'fr'] as const satisfies readonly Locale[];

export function getPageLocalePreview(region: Region, dev: boolean, selected?: string): LocalePreview | undefined {
  const supported = getRegion(region).devCandidateLocales;
  const candidates = pageCandidateLocales.filter(locale => supported.includes(locale));
  const joint = selected === 'all';
  if ((joint && region !== 'global') || (selected !== undefined && !joint && !candidates.some(locale => locale === selected)))
    throw new Error(`Unsupported locale preview: ${region}/${selected}`);
  const locales = dev || joint ? candidates : candidates.filter(locale => locale === selected);
  return locales.length ? { dev: true, locales, showOptions: dev || joint ? 'all' : 'current' } : undefined;
}
