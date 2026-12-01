import { getDevCandidateLocales, type Region } from './region';
import type { LocalePreview } from '../i18n/locale';

export function getPageLocalePreview(region: Region, dev: boolean, selected?: string): LocalePreview | undefined {
  const candidates = getDevCandidateLocales(region);
  const joint = selected === 'all';
  const matching = candidates.filter(locale => locale === selected);
  if (selected !== undefined && !(joint ? candidates.length : matching.length))
    throw new Error(`Unsupported locale preview: ${region}/${selected}`);
  const locales = dev || joint ? candidates : matching;
  return locales.length ? { dev: true, locales, showOptions: dev || joint ? 'all' : 'current' } : undefined;
}
