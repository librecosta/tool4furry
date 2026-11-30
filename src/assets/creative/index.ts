import type { Locale } from '../../i18n/locale';
import { translate, type UiMessageKey } from '../../i18n/runtime';
import catalog from './catalog.json';
export { creativeImageUrl } from './image-urls';

export const creativeCategories = ['landscapes', 'water', 'textures', 'abstract', 'gradients', 'architecture'] as const;

export type CreativeCategory = typeof creativeCategories[number];
type CreativeAssetId = UiMessageKey extends infer Key
  ? Key extends `ui-creative-assets.title.${infer Id}` ? Id : never : never;
export type CreativeAsset = Readonly<Omit<typeof catalog[number], 'id' | 'category' | 'recommendedUse'> & {
  id: CreativeAssetId;
  category: CreativeCategory;
  recommendedUse: 'outer' | 'both';
}>;

const assets = catalog as readonly CreativeAsset[];
const assetsById = new Map<string, CreativeAsset>(assets.map(asset => [asset.id, asset]));
const thumbs = import.meta.glob<string>('./thumbnails/*.webp', { eager: true, import: 'default', query: '?url&no-inline' });

export function listCreativeAssets(category?: CreativeCategory, target: 'canvas' | 'window' = 'canvas') {
  const matches = assets.filter(asset => !category || asset.category === category);
  // Keep catalog order within each group, including assets with no window recommendation.
  return target === 'window' ? matches.sort((a, b) =>
    Number(b.recommendedUse === 'both') - Number(a.recommendedUse === 'both')) : matches;
}

export function getCreativeAsset(id: string) {
  return assetsById.get(id);
}

export function getAssetTitle(asset: CreativeAsset, locale: Locale) {
  return translate(locale, `ui-creative-assets.title.${asset.id}`);
}

export function getAssetCategoryLabel(category: CreativeCategory, locale: Locale) {
  return translate(locale, `ui-creative-assets.category.${category}`);
}

export function creativeThumbnailUrl(asset: CreativeAsset) {
  return thumbs[`./${asset.thumbnail}`];
}
