import { readFile, readdir } from 'node:fs/promises';

// Astro collects CSS for all implementations of the dynamic tool route.
// Only list extracted styles whose consumers are known. Unlisted styles keep
// their original Astro links and every stylesheet stays in Vite's lazy graph.
export const toolStyleOwners = {
  'image-workbench': ['image-converter', 'image-compressor', 'image-resize-crop', 'image-watermark', 'comic-page-organizer'],
  ImageConverter: ['image-converter'],
  ImageCompressor: ['image-compressor'],
  ComicPageOrganizer: ['comic-page-organizer'],
  ImageWatermark: ['image-watermark'],
  ExifMetadata: ['exif-metadata'],
  PaletteExtractor: ['palette-extractor'],
  ImageResizeCrop: ['image-resize-crop'],
  PdfMerge: ['pdf-merge'],
  PdfSplit: ['pdf-split'],
  PdfPages: ['pdf-split', 'pdf-to-images'],
  PdfToImages: ['pdf-to-images'],
  ImagesToPdf: ['images-to-pdf'],
  ZipManager: ['zip-manager'],
  BatchFileRenamer: ['batch-file-renamer'],
  FileTaskList: ['exif-metadata', 'file-hash', 'image-compressor', 'image-converter', 'image-resize-crop', 'video-to-audio'],
  FileHash: ['file-hash'],
  TextCleaner: ['text-cleaner'],
  TextDiff: ['text-diff'],
  JsonFormatter: ['json-formatter'],
  SubtitleTools: ['subtitle-tools'],
  UrlBase64: ['url-base64'],
  TimestampConverter: ['timestamp-converter'],
  ColorContrast: ['color-contrast'],
  AudioVideoToText: ['audio-video-to-text'],
  VideoToAudio: ['video-to-audio'],
  AudioTrimmer: ['audio-trimmer'],
  MarkdownEditor: ['markdown-editor'],
  VideoFrameExtractor: ['video-frame-extractor'],
  CsvJsonConverter: ['csv-json-converter'],
  CodeImageGenerator: ['code-image-generator'],
  SvgConverter: ['svg-converter'],
  ImageStitcher: ['image-stitcher'],
  ImageObjectRemover: ['image-object-remover'],
  BackgroundRemover: ['background-remover'],
  TelegramStickerMaker: ['telegram-sticker-maker', 'discord-to-telegram-sticker'],
  TelegramPublishingGuide: ['telegram-sticker-maker', 'discord-to-telegram-sticker'],
  DiscordToTelegramSticker: ['discord-to-telegram-sticker'],
  AvatarCropper: ['avatar-cropper'],
  FursonaColorAdvisor: ['fursona-color-advisor'],
  RegexTester: ['regex-tester'],
  UuidGenerator: ['uuid-generator'],
  QrStudio: ['qr-code-generator'],
  SegmentedControl: [
    'audio-trimmer', 'avatar-cropper', 'background-remover', 'batch-file-renamer', 'code-image-generator', 'comic-page-organizer',
    'csv-json-converter', 'discord-to-telegram-sticker', 'fursona-color-advisor', 'image-compressor', 'image-converter', 'image-resize-crop',
    'image-object-remover', 'image-stitcher', 'image-watermark', 'json-formatter', 'pdf-to-images', 'qr-code-generator', 'regex-tester', 'subtitle-tools',
    'svg-converter', 'telegram-sticker-maker', 'text-cleaner', 'text-diff', 'timestamp-converter', 'url-base64',
    'uuid-generator', 'video-frame-extractor', 'video-to-audio', 'zip-manager',
  ],
  TimePickerField: ['timestamp-converter', 'qr-code-generator'],
  CreativeAssetPicker: [], // Vite loads this stylesheet when a consumer opens the picker.
  // Shared color-picker CSS follows the consumers of src/ui/color-picker/.
  'react-colorful': ['avatar-cropper', 'background-remover', 'color-contrast', 'fursona-color-advisor', 'image-watermark', 'palette-extractor', 'qr-code-generator', 'telegram-sticker-maker'],
  CropEditor: ['background-remover', 'image-resize-crop', 'telegram-sticker-maker'],
  TextEditor: ['json-formatter', 'subtitle-tools', 'text-cleaner', 'text-diff', 'url-base64', 'csv-json-converter', 'code-image-generator', 'svg-converter', 'regex-tester'],
  TextWorkbench: ['json-formatter', 'text-cleaner', 'text-diff', 'url-base64', 'csv-json-converter'],
};

// Vite names extracted CSS after the owning chunk. Adding a consumer can
// split a stylesheet or rename it after its shared import instead.
const alternateStyleNames = {
  animation: ['TelegramStickerMaker', '_quickWorkspace_'],
  controls: ['UuidGenerator', '--uuid-accent-soft:'],
  Preview: ['SvgConverter', 'compareHandle'],
  HexColorPicker: ['react-colorful', '[data-palette-color-picker]'],
  crop: ['CropEditor', '@keyframes t4f-crop-marching-ants'],
};

export async function scopedToolStyles(dir) {
  const assets = new URL('_astro/', dir);
  return classifyToolStyles(await readdir(assets), file => readFile(new URL(file, assets), 'utf8'));
}

export async function classifyToolStyles(files, readCSS) {
  const names = files.flatMap(file => {
    const match = /^([\w.-]+)\.[\w-]+\.css$/.exec(file);
    return match ? [[file, match[1]]] : [];
  });
  const entries = await Promise.all(names.map(async ([file, stem]) => {
    const href = '/_astro/' + file;
    if (Object.hasOwn(toolStyleOwners, stem)) return [href, stem];
    const alias = alternateStyleNames[stem];
    if (alias && (await readCSS(file)).includes(alias[1])) {
      return [href, alias[0]];
    }
  }));
  return new Map(entries.filter(Boolean));
}
