import { parseRegion, regions } from './region';
import { getPageLocalePreview } from './locale-preview';
export const region = parseRegion(import.meta.env.SITE_REGION);
export const regionConfig = regions[region];
export const siteLocalePreview = getPageLocalePreview(region, import.meta.env.DEV, import.meta.env.T4F_LOCALE_PREVIEW || undefined);
