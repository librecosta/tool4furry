import { region, siteLocalePreview } from './site';
import { getLanguageMenu } from '../site/language';

export function pageLanguageLink(pathname: string) {
  return getLanguageMenu(pathname, region, undefined, import.meta.env.DEV, siteLocalePreview);
}
