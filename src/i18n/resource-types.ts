import type { en as audioTrimmer } from './resources/audio-trimmer';
import type { en as imageStitcher } from './resources/image-stitcher';
import type { en as imageObjectRemover } from './resources/image-object-remover';
import type { en as backgroundRemover } from './resources/background-remover';
import type { en as batchFileRenamer } from './resources/batch-file-renamer';
import type { en as codeImageGenerator } from './resources/code-image-generator';
import type { en as colorContrast } from './resources/color-contrast';
import type { en as avatarCropper } from './resources/avatar-cropper';
import type { en as discordToTelegramSticker } from './resources/discord-to-telegram-sticker';
import type { en as comicPageOrganizer } from './resources/comic-page-organizer';
import type { en as csvJsonConverter } from './resources/csv-json-converter';
import type { en as exifMetadata } from './resources/exif-metadata';
import type { en as fileHash } from './resources/file-hash';
import type { en as fursonaColorAdvisor } from './resources/fursona-color-advisor';
import type { en as fursonaBadgeWorkshop } from './resources/fursona-badge-workshop';
import type { en as general } from './resources/general';
import type { en as imageCompressor } from './resources/image-compressor';
import type { en as imageConverter } from './resources/image-converter';
import type { en as imageMask } from './resources/image-mask';
import type { en as imageResizeCrop } from './resources/image-resize-crop';
import type { en as imageWatermark } from './resources/image-watermark';
import type { en as image } from './resources/image';
import type { en as imagesToPdf } from './resources/images-to-pdf';
import type { en as jsonFormatter } from './resources/json-formatter';
import type { en as lab } from './resources/lab';
import type { en as markdownEditor } from './resources/markdown-editor';
import type { en as paletteExtractor } from './resources/palette-extractor';
import type { en as pdfMerge } from './resources/pdf-merge';
import type { en as pdfPages } from './resources/pdf-pages';
import type { en as pdfToImages } from './resources/pdf-to-images';
import type { en as pdfSplit } from './resources/pdf-split';
import type { en as qrCodeGenerator } from './resources/qr-code-generator';
import type { en as regexTester } from './resources/regex-tester';
import type { en as subtitleTools } from './resources/subtitle-tools';
import type { en as svgConverter } from './resources/svg-converter';
import type { en as telegramStickerMaker } from './resources/telegram-sticker-maker';
import type { en as textCleaner } from './resources/text-cleaner';
import type { en as textDiff } from './resources/text-diff';
import type { en as timestampConverter } from './resources/timestamp-converter';
import type { en as uiCreativeAssets } from './resources/ui-creative-assets';
import type { en as uiDateTime } from './resources/ui-date-time';
import type { en as urlBase64 } from './resources/url-base64';
import type { en as uuidGenerator } from './resources/uuid-generator';
import type { en as videoFrameExtractor } from './resources/video-frame-extractor';
import type { en as audioVideoToText } from './resources/audio-video-to-text';
import type { en as uiWorkbench } from './resources/ui-workbench';
import type { en as videoToAudio } from './resources/video-to-audio';
import type { en as zipManager } from './resources/zip-manager';

export type Source =
  typeof audioTrimmer
  & typeof imageStitcher
  & typeof imageObjectRemover
  & typeof backgroundRemover
  & typeof batchFileRenamer
  & typeof codeImageGenerator
  & typeof colorContrast
  & typeof comicPageOrganizer
  & typeof csvJsonConverter
  & typeof discordToTelegramSticker
  & typeof avatarCropper
  & typeof exifMetadata
  & typeof fileHash
  & typeof fursonaColorAdvisor
  & typeof fursonaBadgeWorkshop
  & typeof general
  & typeof imageCompressor
  & typeof imageConverter
  & typeof imageMask
  & typeof imageResizeCrop
  & typeof imageWatermark
  & typeof image
  & typeof imagesToPdf
  & typeof jsonFormatter
  & typeof lab
  & typeof markdownEditor
  & typeof paletteExtractor
  & typeof pdfMerge
  & typeof pdfPages
  & typeof pdfToImages
  & typeof pdfSplit
  & typeof qrCodeGenerator
  & typeof regexTester
  & typeof subtitleTools
  & typeof svgConverter
  & typeof telegramStickerMaker
  & typeof textCleaner
  & typeof textDiff
  & typeof timestampConverter
  & typeof uiCreativeAssets
  & typeof uiDateTime
  & typeof urlBase64
  & typeof uuidGenerator
  & typeof videoFrameExtractor
  & typeof audioVideoToText
  & typeof uiWorkbench
  & typeof videoToAudio
  & typeof zipManager;
