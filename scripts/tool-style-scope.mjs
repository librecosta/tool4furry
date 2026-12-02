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
  ImagesToPdf: ['images-to-pdf'],
  ZipManager: ['zip-manager'],
  BatchFileRenamer: ['batch-file-renamer'],
  FileTaskList: ['exif-metadata', 'file-hash', 'image-compressor', 'image-converter', 'image-resize-crop'],
  FileHash: ['file-hash'],
  TextCleaner: ['text-cleaner'],
  TextDiff: ['text-diff'],
  JsonFormatter: ['json-formatter'],
  SubtitleTools: ['subtitle-tools'],
  UrlBase64: ['url-base64'],
  TimestampConverter: ['timestamp-converter'],
  ColorContrast: ['color-contrast'],
  AudioTrimmer: ['audio-trimmer'],
  MarkdownEditor: ['markdown-editor'],
  VideoFrameExtractor: ['video-frame-extractor'],
  CsvJsonConverter: ['csv-json-converter'],
  CodeImageGenerator: ['code-image-generator'],
  SvgConverter: ['svg-converter'],
  RegexTester: ['regex-tester'],
  UuidGenerator: ['uuid-generator'],
  QrStudio: ['qr-code-generator'],
  SegmentedControl: [
    'audio-trimmer', 'batch-file-renamer', 'code-image-generator', 'comic-page-organizer',
    'csv-json-converter', 'image-compressor', 'image-converter', 'image-resize-crop',
    'image-watermark', 'json-formatter', 'qr-code-generator', 'regex-tester', 'subtitle-tools',
    'svg-converter', 'text-cleaner', 'text-diff', 'timestamp-converter', 'url-base64',
    'uuid-generator', 'video-frame-extractor', 'zip-manager',
  ],
  TimePickerField: ['timestamp-converter', 'qr-code-generator'],
  CreativeAssetPicker: [], // Vite loads this stylesheet when a consumer opens the picker.
  // Shared color-picker CSS follows the consumers of src/ui/color-picker/.
  'react-colorful': ['color-contrast', 'image-watermark', 'palette-extractor', 'qr-code-generator'],
  TextEditor: ['json-formatter', 'subtitle-tools', 'text-cleaner', 'text-diff', 'url-base64', 'csv-json-converter', 'code-image-generator', 'svg-converter', 'regex-tester'],
  TextWorkbench: ['json-formatter', 'text-cleaner', 'text-diff', 'url-base64', 'csv-json-converter'],
};

export function scopedToolStyleStem(path) {
  const stem = /^\/?_astro\/([\w.-]+)\.[\w-]+\.css$/.exec(path)?.[1];
  return Object.hasOwn(toolStyleOwners, stem) ? stem : undefined;
}
