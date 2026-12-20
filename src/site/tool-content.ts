import { generalToolboxContent } from './general-toolbox-content';
import { getCatalogEntries } from './catalog';
import { defaultLocale, publishedLocales, type Locale } from '../i18n/locale';
import { getLocalized } from '../i18n/localized';
import { regionIds, type Region } from '../config/region';
import type { ToolDefinition } from '../tools/types';
import { getAvailableTools, getPublishedTools, tools } from '../tools/registry';
import { imageConverterContent } from './image-converter-content';
import { backgroundRemoverContent } from './background-remover-content';
import { imageResizeCropContent } from './image-resize-crop-content';
import { paletteExtractorContent } from './palette-extractor-content';
import { imageCompressorContent, comicPageOrganizerContent, imageWatermarkContent, exifMetadataContent } from './image-basics-content';
import { localizedToolSeo } from './localized/tool-seo';
import { imageStitcherContent } from './localized/image-stitcher-seo';
import { imageObjectRemoverContent } from './localized/image-object-remover-seo';
import { pdfToImagesContent } from './localized/pdf-to-images-seo';
import { audioVideoToTextContent } from './localized/audio-video-to-text-seo';
import { avatarCropperContent } from './localized/avatar-cropper-seo';
import { discordStickerContent } from './localized/discord-sticker-seo';
import { fursonaBadgeWorkshopContent } from './localized/fursona-badge-workshop-seo';
import { fursonaColorAdvisorContent } from './localized/fursona-color-advisor-seo';
import { telegramStickerContent } from './localized/telegram-sticker-seo';
import { videoToAudioContent } from './localized/video-to-audio-seo';

// Astro/build only. Never import this content module from React or the registry.
export type ToolPageContent = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  headings?: Partial<Record<'steps' | 'limitations' | 'faq', string>>;
  features?: readonly string[];
  steps?: readonly string[];
  limitations?: readonly string[];
  faq?: readonly { question: string; answer: string }[];
};
export type ToolContentMap = Readonly<
  Record<string, Partial<Record<Locale, ToolPageContent>>>
>;
const sourceContents: ToolContentMap = {
  ...generalToolboxContent,
  'pdf-to-images': pdfToImagesContent,
  'image-stitcher': imageStitcherContent,
  'image-object-remover': imageObjectRemoverContent,
  'background-remover': backgroundRemoverContent,
  'telegram-sticker-maker': telegramStickerContent,
  'discord-to-telegram-sticker': discordStickerContent,
  'avatar-cropper': avatarCropperContent,
  'fursona-color-advisor': fursonaColorAdvisorContent,
  'fursona-badge-workshop': fursonaBadgeWorkshopContent,
  'video-to-audio': videoToAudioContent,
  'audio-video-to-text': audioVideoToTextContent,
  'image-compressor': imageCompressorContent,
  'comic-page-organizer': comicPageOrganizerContent,
  'image-watermark': imageWatermarkContent,
  'exif-metadata': exifMetadataContent,
  'palette-extractor': paletteExtractorContent,
  'image-resize-crop': imageResizeCropContent,
  'image-converter': imageConverterContent,
};
const translations: ToolContentMap = localizedToolSeo;
export const toolPageContents: ToolContentMap = Object.fromEntries(
  Object.entries(sourceContents).map(([id, content]) => [id, { ...content, ...translations[id] }]),
);

export function getToolPageContent(
  tool: ToolDefinition,
  region: Region,
  contents = toolPageContents,
  dev = false,
  locale: Locale = defaultLocale(region),
) {
  if (!getAvailableTools(region, dev, [tool]).length)
    throw new Error(`Unpublished tool content: ${tool.id}/${region}/${locale}`);
  const content = Object.hasOwn(contents, tool.id)
    ? contents[tool.id]?.[locale]
    : undefined;
  if (!content && tool.status === 'draft') {
    const { title, description } = getLocalized(tool.copy, locale);
    return { title: title + ' | Tool4Furry', h1: title, intro: description, description };
  }
  if (
    !content ||
    ['title', 'description', 'h1', 'intro'].some(
      (key) => !content[key as keyof ToolPageContent]?.toString().trim(),
    )
  )
    throw new Error(`Missing tool content: ${tool.id}/${region}/${locale}`);
  if ((content.title.match(/Tool4Furry/g) ?? []).length !== 1)
    throw new Error(`Tool title needs one brand: ${tool.id}/${region}/${locale}`);
  for (const values of [content.features, content.steps, content.limitations]) {
    if (values?.some((value) => !value.trim()))
      throw new Error(`Empty tool guide item: ${tool.id}/${region}/${locale}`);
  }
  if (content.faq?.some((item) => !item.question.trim() || !item.answer.trim()))
    throw new Error(`Empty FAQ: ${tool.id}/${region}/${locale}`);
  return content;
}
export function assertPublishedContent(
  registry = tools,
  contents = toolPageContents,
) {
  for (const region of regionIds)
    for (const tool of getPublishedTools(region, registry))
      for (const locale of publishedLocales(region))
        getToolPageContent(tool, region, contents, false, locale);
}
const relatedToolPriority: Readonly<Record<string, readonly string[]>> = {
  'discord-to-telegram-sticker': ['telegram-sticker-maker'],
  'telegram-sticker-maker': ['discord-to-telegram-sticker'],
  'image-stitcher': ['image-resize-crop', 'image-converter', 'image-compressor'],
  'image-resize-crop': ['image-stitcher'],
  'image-object-remover': ['background-remover', 'image-converter', 'image-resize-crop'],
  'background-remover': ['image-object-remover'],
  'pdf-to-images': ['images-to-pdf', 'pdf-split', 'image-converter'],
  'avatar-cropper': ['image-resize-crop', 'background-remover'],
  'fursona-color-advisor': ['fursona-badge-workshop', 'palette-extractor', 'color-contrast'],
  'fursona-badge-workshop': ['fursona-color-advisor', 'background-remover', 'qr-code-generator'],
  'video-to-audio': ['audio-trimmer', 'video-frame-extractor', 'audio-video-to-text'],
  'audio-video-to-text': ['video-to-audio', 'subtitle-tools', 'audio-trimmer'],
};

export function getRelatedTools(
  tool: ToolDefinition,
  region: Region,
  registry = tools,
  dev = false,
) {
  const available = getAvailableTools(region, dev, registry).filter(entry => entry.id !== tool.id);
  const priority = relatedToolPriority[tool.id] ?? [];
  const preferred = priority.flatMap(id => available.filter(entry => entry.id === id));
  const related = available.filter(entry => entry.group === tool.group && !priority.includes(entry.id));
  return [...preferred, ...related].slice(0, 3);
}

/** Catalog presentation of the existing related selection; no catalog-only fixtures. */
export function getRelatedCatalogEntries(
  tool: ToolDefinition, region: Region, registry = tools, dev = false,
  locale: Locale = defaultLocale(region),
) {
  const entries = new Map(getCatalogEntries(region, registry, dev, locale).map(entry => [entry.id, entry]));
  return getRelatedTools(tool, region, registry, dev).flatMap(related => {
    const entry = entries.get(related.id);
    return entry ? [entry] : [];
  });
}
