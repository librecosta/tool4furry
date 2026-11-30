import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Popover } from '@base-ui/react/popover';
import { Tabs } from '@base-ui/react/tabs';
import {
  ArrowCounterClockwiseIcon, ArrowsInIcon, ArrowsOutIcon, CheckCircleIcon, CircleDashedIcon,
  ExportIcon, FileImageIcon, FileJpgIcon, FileSvgIcon, GearSixIcon, PaintBucketIcon, QrCodeIcon, ShapesIcon, SlidersHorizontalIcon,
  XCircleIcon, XIcon,
} from '@phosphor-icons/react';
import { creativeThumbnailUrl, getCreativeAsset } from '../../assets/creative';
import type { ToolProps } from '../types';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import { ErrorText, Frame, saveBlob, tr, useBlobUrl } from '../general/ui';
import { useJob } from '../general/use-job';
import { LocalError } from '../general/bounds';
import form from '../../workbench/form-tool-layout.module.scss';
import s from './qr-workspace.module.scss';
import parameters from './qr-parameters.module.scss';
import { QrMatrixError } from './matrix/classification';
import { eccLevels, encodeText, isMask, isVersion, type Ecc, type Payload } from './matrix/creative-matrix';
import { displayQrText, editQrText, replaceQrText } from './qr-input';
import { qrImageAccept } from './qr-image';
import { readQrImageContent } from './content/read-image';
import { createQrContent, qrContentErrorLabel, summarizeQrContent } from './content/registry';
import { serializeContent } from './content/serialize';
import type { QrContent } from './content/types';
import { QrContentError } from './content/validate';
import { QrContentEditor, QrContentTypePicker, QrEncodedContent } from './QrContentEditor';
import { applyStyle, createStandardRecipe, type CreativeQrRecipe, type FunctionalPattern } from './recipe/creative';
import { sampleSeed, styleIds, styleRegistry, type StyleId } from './styles/catalog';
import { OutputSize, PresetCarousel, sizePresets } from './QrArtworkControls';
import { QrBackgroundControls } from './QrBackgroundControls';
import { QrBodyControls } from './QrBodyControls';
import { QrColorPicker } from './QrColorPicker';
import { useQrBackground } from './use-qr-background';
import { defaultQrBackground, defaultQrBackgroundColor } from './background';
import { QrFinderControls } from './QrFinderControls';
import { QrImageActions, QrImageSettings } from './QrImageControls';
import { useQrImageSource } from './engines/halftone/use-image-source';
import { QrOptionRow } from './QrOptionRow';
import { QrSeedControl } from './QrSeedControl';
import { composeQrDesign, prepareQrDesign, renderStyleThumbnail, QrOutputError, qrMaxPixels, qrMinPixels, serializeArtwork } from './rendering/artwork';
import { artworkBlob, createExportFile, requireCurrentFile, verifyPreview, type ExportedFile } from './delivery/files';
import { createQrNamer, defaultJpegMatte, matchesFileKey, qrFormats, type ExportSpec, type FileKey, type QrFormat } from './delivery/spec';
import type { HexColor } from './rendering/paint';
import notice from './qrcode.NOTICE.txt?url';
import decoderNotice from './verification/jsqr.NOTICE.txt?url&no-inline';
import pickerNotice from '../palette-extractor/react-colorful.NOTICE.txt?url';

function failure(error: unknown) {
  if (error instanceof QrMatrixError) {
    if (error.code === 'content') return new LocalError('请输入有效的二维码文本。', 'Enter valid QR code text.');
    if (error.code === 'inputLimit') return new LocalError('内容最多为 2,000 个 UTF-16 单元。', 'Content is limited to 2,000 UTF-16 code units.');
    if (error.code === 'capacity') return new LocalError('内容超出当前二维码容量。请缩短内容或调整版本与容错等级。', 'This content exceeds QR capacity. Shorten it or adjust the QR version and error correction.');
    return new LocalError('无法确认二维码的编码与功能区域。', 'The QR encoding and functional modules could not be verified.');
  }
  if (error instanceof QrOutputError) {
    switch (error.code) {
      case 'size':
        return new LocalError(`输出尺寸须为 ${qrMinPixels}–${qrMaxPixels} px 的整数。`, `Use a whole output size from ${qrMinPixels} to ${qrMaxPixels} px.`);
      case 'complexity':
        return new LocalError('图形超出绘制预算。请缩短内容。', 'The artwork exceeds its rendering budget. Try shorter content.');
      case 'imageSource':
        return new LocalError('请重新选择半调图像。', 'Select the halftone image again.');
      case 'unsafeCoverage':
        return new LocalError('图形未满足模块保护要求。', 'The artwork did not meet module coverage requirements.');
      case 'scanFailed':
        return new LocalError('当前二维码预览未能识读', 'QR preview could not be read');
      case 'stale':
        return new LocalError('作品已更改，请重新导出。', 'The design changed. Export again.');
      case 'deliveryFailed':
        return new LocalError('无法生成文件，请重试或更换格式。', 'Could not generate the file. Retry or try another format.');
    }
  }
  return new LocalError('处理失败，请调整内容后重试。', 'Processing failed. Adjust the input and try again.');
}

const nameFile = createQrNamer();
const defaultPhoto = getCreativeAsset(defaultQrBackground.photo.source.id);
const defaultPhotoThumbnail = defaultPhoto && creativeThumbnailUrl(defaultPhoto);
const thumbnailTint = `color-mix(in srgb, ${defaultQrBackgroundColor} ${(1 - defaultQrBackground.photo.opacity) * 100}%, transparent)`;
const presetThumbnailBackground = defaultPhotoThumbnail
  ? `linear-gradient(${thumbnailTint}, ${thumbnailTint}), url("${defaultPhotoThumbnail}") center / cover ${defaultQrBackgroundColor}`
  : defaultQrBackgroundColor;
const thumbnails = Object.fromEntries(styleIds.map(id =>
  [id, 'data:image/svg+xml,' + encodeURIComponent(renderStyleThumbnail({ id, revision: styleRegistry[id].revision }))])) as Record<StyleId, string>;
const formatIcons = { png: FileImageIcon, svg: FileSvgIcon, jpeg: FileJpgIcon } as const;
const previewIcons = { passed: CheckCircleIcon, failed: XCircleIcon, pending: CircleDashedIcon };
const contentDelay = 400;
const versions = Array.from({ length: 40 }, (_, i) => String(i + 1));
const masks = Array.from({ length: 8 }, (_, i) => String(i));
const exportSizes = [...sizePresets, String(qrMaxPixels)];

function ArtworkSettingsCard({ label, icon, anchor, container, wide, children }: {
  label: string;
  icon: ReactNode;
  anchor: RefObject<HTMLDivElement | null>;
  container?: RefObject<HTMLDivElement | null>;
  wide?: boolean;
  children: ReactNode;
}) {
  return <Popover.Root>
    <Popover.Trigger render={<IconButton label={label} title={label} variant="ghost">{icon}</IconButton>} />
    <Popover.Portal container={container}>
      <Popover.Positioner anchor={anchor} className={parameters.settingsPositioner} side="bottom" align="end"
        sideOffset={8} collisionPadding={12}>
        <Popover.Popup className={parameters.settingsPopup} data-wide={wide || undefined}>
          <Popover.Title className={parameters.settingsTitle}>{label}</Popover.Title>
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

export default function QrStudio({ locale }: ToolProps) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [recipe, setRecipe] = useState(() => {
    const initial = createStandardRecipe();
    return { ...initial, seed: sampleSeed(initial.content.value) };
  });
  const [content, setContent] = useState<QrContent>({ kind: 'url', value: recipe.content.value });
  const [contentDraft, setContentDraft] = useState<QrContent>();
  const rememberedContent = useRef<Partial<Record<QrContent['kind'], QrContent>>>({});
  const [mode, setMode] = useState<'2d' | 'ai'>('2d');
  const [composing, setComposing] = useState(false);
  const [sizeText, setSizeText] = useState('512');
  const [qualityText, setQualityText] = useState('90');
  const [onlyQr, setOnlyQr] = useState(false);
  const [jpegMatte, setJpegMatte] = useState<HexColor>(defaultJpegMatte);
  const [cancelled, setCancelled] = useState(false);
  const [previewChecked, setPreviewChecked] = useState<Blob>();
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const eccExplicit = useRef(false);
  const versionExplicit = useRef(false);
  const seedExplicit = useRef(false);
  const sceneElement = useRef<HTMLDivElement>(null);
  const settingsBar = useRef<HTMLDivElement>(null);
  const halftoneBar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const pasteCaret = useRef<number>(null);
  const delivered = useRef<ExportedFile>(undefined);
  const previewJob = useJob<Blob>(locale);
  const fileJob = useJob<ExportedFile>(locale);
  const importJob = useJob<Payload>(locale);
  const inline = content.kind === 'url' || content.kind === 'phone';
  const inlineValue = content.kind === 'url' ? content.value : content.kind === 'phone' ? content.number : undefined;
  const serialized = useMemo(() => {
    if (content.kind !== 'url' && content.kind !== 'phone') return {};
    try {
      return { value: serializeContent(content) };
    } catch (error) {
      return { error };
    }
  }, [content]);
  const dirty = inline && serialized.value !== recipe.content.value;

  useEffect(() => {
    const syncFullscreen = () => setNativeFullscreen(document.fullscreenElement === sceneElement.current);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) setExpanded(false);
    };
    root.style.overflow = 'hidden';
    document.addEventListener('keydown', dismiss);
    return () => {
      root.style.overflow = overflow;
      document.removeEventListener('keydown', dismiss);
    };
  }, [expanded]);

  async function toggleFullscreen() {
    const stage = sceneElement.current;
    if (!stage) return;
    if (expanded) setExpanded(false);
    else if (document.fullscreenElement === stage) await document.exitFullscreen().catch(() => {});
    else if (document.fullscreenEnabled && stage.requestFullscreen) await stage.requestFullscreen().catch(() => setExpanded(true));
    else setExpanded(true);
  }

  const encoded = useMemo(() => {
    try {
      return { input: prepareQrDesign(recipe) };
    } catch (error) {
      return { error: failure(error) };
    }
  }, [recipe]);
  const image = useQrImageSource(recipe.body.engine === 'halftone' ? recipe.body : undefined, encoded.input?.matrix.size, locale);
  const backgroundSource = useQrBackground(recipe.background, locale);
  const backgroundPending = !!recipe.background.photo?.opacity && !backgroundSource.photo;
  const transparentBase = recipe.background.base === 'transparent';
  const prepared = useMemo(() => {
    if (!encoded.input || image.status !== 'ready' || dirty || composing) return {};
    try {
      return { design: composeQrDesign(encoded.input, image.field) };
    } catch (error) {
      return { error: failure(error) };
    }
  }, [encoded, image.field, image.status, dirty, composing]);
  const fullDesign = useMemo(() => {
    const { design } = prepared;
    const { photo } = backgroundSource;
    return design && photo ? { ...design, artwork: { ...design.artwork, photo } } : design;
  }, [prepared, backgroundSource.photo]);
  const size = /^\d+$/.test(sizeText) ? Number(sizeText) : NaN;
  const quality = /^\d+$/.test(qualityText) ? Number(qualityText) / 100 : NaN;
  const preview = useMemo(() => {
    if (!fullDesign) return {};
    const { artwork } = fullDesign;
    const workSize = Math.max(256, Math.min(512, size || 512), 2 * (artwork.matrixSize + 2 * artwork.quietZone));
    try {
      return { blob: artworkBlob(serializeArtwork(artwork, workSize)), workSize };
    } catch (error) {
      return { error: failure(error) };
    }
  }, [fullDesign, size]);
  const url = useBlobUrl(preview.blob);
  const qualityError = !Number.isFinite(quality) || quality < 0 || quality > 1
    ? t('JPEG 质量须为 0–100 的整数。', 'JPEG quality must be a whole number from 0 to 100.') : undefined;
  const sizeError = !Number.isInteger(size) || size < qrMinPixels || size > qrMaxPixels
    ? t(`输出尺寸须为 ${qrMinPixels}–${qrMaxPixels} px 的整数。`, `Use a whole output size from ${qrMinPixels} to ${qrMaxPixels} px.`)
    : undefined;

  function fileKey(format: QrFormat, shapesOnly = false): FileKey | undefined {
    const design = shapesOnly ? prepared.design : fullDesign;
    if (!design || sizeError || (format === 'jpeg' && qualityError) || (!shapesOnly && backgroundPending)) return;
    const base = { size, ...(shapesOnly ? { onlyQr: true } : {}) };
    const matte = (shapesOnly || transparentBase) && jpegMatte !== defaultJpegMatte ? { matte: jpegMatte } : {};
    const spec: ExportSpec = format === 'jpeg' ? { ...base, format, quality, ...matte } : { ...base, format };
    return { artwork: design.artwork, spec };
  }

  function invalidateFile() {
    fileJob.invalidate();
    setCancelled(false);
  }

  function invalidateDesign() {
    previewJob.invalidate();
    setPreviewChecked(undefined);
    invalidateFile();
  }

  function changeRecipe(next: CreativeQrRecipe) {
    invalidateDesign();
    setRecipe(next);
  }

  function contentError(error: unknown) {
    if (error instanceof QrContentError) return qrContentErrorLabel(error, locale);
    const message = failure(error);
    return t(message.zh, message.en);
  }

  function commitContent(next: QrContent, value: string) {
    rememberedContent.current[next.kind] = next;
    if (value !== recipe.content.value) {
      changeRecipe({ ...recipe, content: { kind: 'text', value }, seed: seedExplicit.current ? recipe.seed : sampleSeed(value) });
    }
  }

  function editInline(value: string) {
    if (value === inlineValue) return;
    importJob.invalidate();
    if (content.kind === 'url') setContent({ ...content, value });
    if (content.kind === 'phone') setContent({ ...content, number: value });
    invalidateDesign();
  }

  function chooseContent(kind: QrContent['kind']) {
    importJob.invalidate();
    if (kind === content.kind && inline) {
      input.current?.focus();
      return;
    }
    const currentUrl = content.kind === 'url' && content.value !== createQrContent('url').value ? content.value : '';
    const next = rememberedContent.current[kind] ??
      (kind === 'text' && currentUrl ? { kind, value: currentUrl } as const : createQrContent(kind));
    if (next.kind === 'url' || next.kind === 'phone') {
      setContent(next);
      setComposing(false);
      const value = serializeContent(next);
      commitContent(next, value);
    } else {
      setContentDraft(next);
    }
  }

  function confirmContent(next: QrContent) {
    try {
      const value = serializeContent(next);
      encodeText(value, recipe.encoding, recipe.protection.quietZone);
      commitContent(next, value);
      setContent(next);
      setComposing(false);
      setContentDraft(undefined);
    } catch (error) {
      return contentError(error);
    }
  }

  const applyImportedContent = useEffectEvent((payload: Payload) => {
    const next = { kind: 'text', value: payload.text } as const;
    const error = confirmContent(next);
    if (error) setContentDraft(next);
    importJob.invalidate();
  });
  useEffect(() => {
    if (importJob.result && mode === '2d') applyImportedContent(importJob.result);
  }, [importJob.result, mode]);

  const commitDraft = useEffectEvent(() => {
    if (serialized.value !== undefined) commitContent(content, serialized.value);
  });
  useEffect(() => {
    if (!dirty || composing || serialized.value === undefined) return;
    const timer = window.setTimeout(commitDraft, contentDelay);
    return () => window.clearTimeout(timer);
  }, [dirty, serialized.value, composing]);
  useLayoutEffect(() => {
    if (pasteCaret.current === null) return;
    input.current?.setSelectionRange(pasteCaret.current, pasteCaret.current);
    pasteCaret.current = null;
  }, [inlineValue]);

  function startPreviewCheck() {
    if (!fullDesign || backgroundPending || !preview.blob || !preview.workSize || previewJob.busy) return;
    const design = fullDesign;
    const { blob, workSize } = preview;
    setPreviewChecked(blob);
    void previewJob.run(async signal => {
      try {
        await verifyPreview(design, blob, workSize, signal);
        return blob;
      } catch (error) {
        throw failure(error);
      }
    });
  }
  const verifyCurrentPreview = useEffectEvent(startPreviewCheck);
  useEffect(() => {
    if (mode !== '2d' || backgroundPending || !preview.blob || preview.blob === previewChecked || previewJob.busy) return;
    const delay = setTimeout(verifyCurrentPreview, 275);
    return () => clearTimeout(delay);
  }, [mode, backgroundPending, preview.blob, previewChecked, previewJob.busy]);

  function submit() {
    if (composing) return;
    if (dirty && serialized.value !== undefined) commitContent(content, serialized.value);
    else if (previewJob.busy && previewChecked === preview.blob) previewJob.invalidate();
    else startPreviewCheck();
  }

  function download(format: QrFormat, shapesOnly = false) {
    const key = fileKey(format, shapesOnly);
    const design = shapesOnly ? prepared.design : fullDesign;
    if (!key || !design || fileJob.busy) return;
    setCancelled(false);
    void fileJob.run(async signal => {
      try {
        return await createExportFile(design, key, signal);
      } catch (error) {
        throw failure(error);
      }
    });
  }
  const deliverFile = useEffectEvent((result: ExportedFile) => {
    const key = fileKey(result.key.spec.format, result.key.spec.onlyQr);
    if (mode !== '2d' || !key || !matchesFileKey(result.key, key) || delivered.current === result) return;
    delivered.current = result;
    saveBlob(requireCurrentFile(result, key), nameFile(key.spec.format));
  });
  useEffect(() => {
    if (fileJob.result) deliverFile(fileJob.result);
  }, [fileJob.result]);

  function cancelDownload() {
    fileJob.invalidate();
    setCancelled(true);
  }

  function setEcc(ecc: Ecc) {
    eccExplicit.current = true;
    if (ecc !== recipe.encoding.ecc) changeRecipe({ ...recipe, encoding: { ...recipe.encoding, ecc } });
  }

  function setOutputSize(value: string) {
    if (value === sizeText) return;
    invalidateDesign();
    setSizeText(value);
  }

  function selectStyle(id: StyleId, reset = false) {
    if (id === recipe.style.id && !reset) return;
    if (recipe.body.engine === 'halftone') image.setLocalFile(undefined);
    const { revision, recommendedEcc, defaultVersion } = styleRegistry[id];
    const next = applyStyle(recipe, { id, revision });
    if (reset) {
      seedExplicit.current = false;
      if (recipe.background.photo?.source.kind === 'local') backgroundSource.clearLocal();
    }
    changeRecipe({
      ...next,
      background: reset ? defaultQrBackground : next.background,
      appearance: reset ? { ...next.appearance, light: defaultQrBackgroundColor } : next.appearance,
      seed: reset ? sampleSeed(recipe.content.value) : recipe.seed,
      encoding: {
        ...next.encoding,
        ecc: eccExplicit.current ? next.encoding.ecc : recommendedEcc,
        version: versionExplicit.current ? next.encoding.version : defaultVersion,
      },
      protection: { ...next.protection, quietZone: recipe.protection.quietZone },
    });
  }

  const inputError = composing ? undefined : serialized.error ? contentError(serialized.error)
    : !dirty && encoded.error ? t(encoded.error.zh, encoded.error.en) : undefined;
  const encodedContent = !dirty && !composing ? encoded.input : undefined;
  const currentPreview = previewJob.result === preview.blob && !!preview.blob;
  const previewError = preview.error ? t(preview.error.zh, preview.error.en)
    : preview.blob === previewChecked ? previewJob.error : undefined;
  const previewState = currentPreview ? 'passed' : previewError ? 'failed' : 'pending';
  const showPreviewBadge = !backgroundPending && preview.blob && (previewState !== 'pending' || preview.blob !== previewChecked || previewJob.busy);
  const previewBadgeLabel = currentPreview ? t('当前二维码预览可以识读', 'QR preview can be scanned')
    : previewError ? t('当前二维码预览未能识读', 'QR preview could not be read')
      : t('正在验证二维码预览…', 'Checking QR preview…');
  const previewHint = previewState === 'pending' ? undefined
    : transparentBase
      ? t('按白色底面试扫，仅供参考。建议用手机在实际背景上扫码确认。', 'Checked on white for reference. Scan against the intended background with your phone.')
      : t('仅供参考，建议用手机实际扫码确认。', 'For reference only. Scan with your phone to confirm.');
  const PreviewIcon = previewIcons[previewState];
  const fullscreen = nativeFullscreen || expanded;
  const fullscreenLabel = fullscreen ? t('退出全屏', 'Exit fullscreen') : t('全屏', 'Fullscreen');
  const resetStyleLabel = t('重置整个风格', 'Reset style');
  const bodyLabel = t('内容图形与颜色', 'Body geometry and color');
  const finderLabel = t('定位图案', 'Finder patterns');
  const backgroundLabel = t('背景与图案', 'Background and patterns');
  const encodingLabel = t('编码参数', 'Encoding');
  const exportLabel = t('高级导出', 'Advanced export');
  const halftoneLabel = t('图像与半调', 'Image and halftone');
  const settingsContainer = fullscreen ? sceneElement : undefined;
  const cancelPreview = !dirty && previewJob.busy && previewChecked === preview.blob;
  const activeStyle = styleRegistry[recipe.style.id];
  const { body, appearance } = recipe;
  const finderLinked = appearance.syncFinder || (appearance.body.kind !== 'solid' && appearance.body.space === 'whole');
  const standardBody = body.engine === 'module' && body.strategy === 'grid';
  const showSeed = body.engine === 'halftone' || (body.engine === 'line' && body.lineType === 'cross')
    || (body.engine === 'module' && body.strategy === 'shape' && body.size.kind === 'seeded' && body.size.min < body.size.max);
  const patternOptions = [
    { value: 'artistic', label: body.engine === 'halftone' ? t('融入图像', 'Blend with image') : t('艺术化', 'Artistic') },
    { value: 'standard', label: t('标准', 'Standard') },
  ] as const;

  return <Frame locale={locale}>
    <div className={s.workspace} data-qr-studio data-qr-artwork data-qr-style={recipe.style.id}
      data-qr-license={notice} data-qr-decoder-license={decoderNotice} data-qr-picker-license={pickerNotice}>
      <Tabs.Root className={s.scene} data-qr-expanded={expanded || undefined} ref={sceneElement}
        value={mode} onValueChange={value => {
          if (value === '2d' || value === 'ai') {
            if (value === 'ai') {
              invalidateFile();
              importJob.invalidate();
              setContentDraft(undefined);
            }
            setMode(value);
          }
        }}>
        <div className={s.sceneHeader}>
          <Tabs.List className={`${form.segmented} ${s.sceneControls} ${s.modeList}`}
            aria-label={t('二维码类型', 'QR type')} activateOnFocus>
            <Tabs.Indicator className={s.modeIndicator} />
            <Tabs.Tab value="2d" className={form.segment}>2D</Tabs.Tab>
            <Tabs.Tab value="ai" className={form.segment}>AI</Tabs.Tab>
          </Tabs.List>
          {mode === '2d' && <div className={s.composer}>
            <form className={s.compose} onSubmit={event => { event.preventDefault(); submit(); }}>
              <QrContentTypePicker locale={locale} kind={content.kind} container={settingsContainer}
                onSelect={chooseContent} onImport={importJob.busy ? undefined : () => imageInput.current?.click()} />
              {inlineValue !== undefined ? <input ref={input} type="text"
                aria-label={content.kind === 'phone' ? t('电话号码', 'Phone number') : t('网址', 'URL')}
                placeholder={content.kind === 'phone' ? '+12025550123' : 'https://example.com'}
                inputMode={content.kind === 'phone' ? 'tel' : 'url'} value={displayQrText(inlineValue)}
                autoComplete="off" autoCapitalize="off" spellCheck={false} aria-invalid={!!inputError}
                onCompositionStart={() => { importJob.invalidate(); setComposing(true); invalidateDesign(); }}
                onCompositionEnd={() => setComposing(false)}
                onChange={event => editInline(editQrText(inlineValue, event.currentTarget.value))}
                onPaste={event => {
                  const pasted = event.clipboardData.getData('text/plain');
                  if (!/[\r\n]/.test(pasted)) return;
                  const { selectionStart, selectionEnd } = event.currentTarget;
                  if (selectionStart === null || selectionEnd === null) return;
                  event.preventDefault();
                  const next = replaceQrText(inlineValue, selectionStart, selectionEnd, pasted);
                  const caret = selectionStart + displayQrText(pasted).length;
                  if (next === inlineValue) event.currentTarget.setSelectionRange(caret, caret);
                  else { pasteCaret.current = caret; editInline(next); }
                }} /> : <button type="button" className={s.contentSummary} aria-haspopup="dialog"
                aria-label={t('编辑二维码内容', 'Edit QR content')}
                onClick={() => { importJob.invalidate(); setContentDraft(content); }}>
                {summarizeQrContent(content, locale)}
              </button>}
              <QrEncodedContent locale={locale} container={settingsContainer} payload={encodedContent?.payload.text}
                bytes={encodedContent?.payload.bytes.length} version={encodedContent?.matrix.version}
                sensitive={content.kind === 'wifi' || /^\s*WIFI:/i.test(encodedContent?.payload.text ?? '')} />
              <Button type="submit" size="sm" variant="primary"
                aria-label={cancelPreview ? t('取消二维生成', 'Cancel 2D generation') : t('生成二维码', 'Generate QR code')}
                disabled={composing || (dirty ? serialized.value === undefined : !prepared.design)}>
                {cancelPreview ? t('取消', 'Cancel') : t('生成', 'Generate')}
              </Button>
            </form>
            <input ref={imageInput} hidden type="file" accept={qrImageAccept}
              aria-label={t('包含二维码的图片', 'Image containing a QR code')} onChange={event => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = '';
                if (file) void importJob.run(signal => readQrImageContent(file, signal));
              }} />
            {contentDraft && <QrContentEditor key={contentDraft.kind} locale={locale} initial={contentDraft}
              container={settingsContainer} onApply={confirmContent} onClose={() => setContentDraft(undefined)} />}
            {(inputError || fileJob.error || importJob.error || importJob.busy) && <div className={s.composeError}>
              <ErrorText error={inputError ?? fileJob.error ?? importJob.error} />
              {importJob.busy && <p role="status">{t('正在识别图片中的二维码…', 'Reading the QR code from the image…')}</p>}
            </div>}
          </div>}
          {mode === '2d' && <div className={s.headerActions}>
            <div className={s.cameraTop} ref={settingsBar} role="group" aria-label={t('作品设置', 'Artwork settings')}>
              <ArtworkSettingsCard label={bodyLabel} icon={<ShapesIcon size={20} aria-hidden />}
                anchor={settingsBar} container={settingsContainer}>
                <QrBodyControls locale={locale} recipe={recipe} onChange={changeRecipe} />
              </ArtworkSettingsCard>
              <ArtworkSettingsCard label={finderLabel} icon={<QrCodeIcon size={20} aria-hidden />}
                anchor={settingsBar} container={settingsContainer} wide>
                <QrFinderControls locale={locale} styleId={recipe.style.id} finder={recipe.finder} paint={appearance.finder}
                  linked={finderLinked} onChange={(finder, paint) => changeRecipe({ ...recipe, finder, appearance: { ...appearance, finder: paint } })} />
              </ArtworkSettingsCard>
              <ArtworkSettingsCard label={backgroundLabel} icon={<PaintBucketIcon size={20} aria-hidden />}
                anchor={settingsBar} container={settingsContainer} wide>
                <QrBackgroundControls locale={locale} color={appearance.light} background={recipe.background}
                  source={backgroundSource} container={settingsContainer}
                  onColor={light => changeRecipe({ ...recipe, appearance: { ...appearance, light } })}
                  onBackground={background => changeRecipe({ ...recipe, background })} />
                {(['timing', 'alignment'] as const).map(kind => <QrOptionRow<FunctionalPattern> key={kind}
                  label={kind === 'timing' ? t('时序图案', 'Timing pattern') : t('校正图案', 'Alignment pattern')}
                  value={recipe.protection[kind]} options={patternOptions} disabled={standardBody}
                  onValueChange={value => changeRecipe({ ...recipe, protection: { ...recipe.protection, [kind]: value } })} />)}
              </ArtworkSettingsCard>
              <ArtworkSettingsCard label={encodingLabel} icon={<SlidersHorizontalIcon size={20} aria-hidden />}
                anchor={settingsBar} container={settingsContainer}>
                <div className={parameters.settingsGrid}>
                  <SelectField label={t('容错等级', 'Error correction')} value={recipe.encoding.ecc}
                    hint={activeStyle.status === 'candidate' ? t(`本风格推荐 ${activeStyle.recommendedEcc}`, `Recommended for this style: ${activeStyle.recommendedEcc}`) : undefined}
                    options={eccLevels.map(value => ({ value, label: value }))}
                    onValueChange={value => {
                      const ecc = eccLevels.find(candidate => candidate === value);
                      if (ecc) setEcc(ecc);
                    }} />
                  <SelectField label={t('编码版本', 'QR version')} value={String(recipe.encoding.version)}
                    options={[{ value: 'auto', label: t('自动', 'Auto') }, ...versions.map(value => ({ value, label: value }))]}
                    onValueChange={value => {
                      const version = value === 'auto' ? value : Number(value);
                      if (version === 'auto' || isVersion(version)) {
                        versionExplicit.current = true;
                        changeRecipe({ ...recipe, encoding: { ...recipe.encoding, version } });
                      }
                    }} />
                  <SelectField label={t('掩模', 'Mask')} value={String(recipe.encoding.mask)}
                    options={[{ value: 'auto', label: t('自动', 'Auto') }, ...masks.map(value => ({ value, label: value }))]}
                    onValueChange={value => {
                      const mask = value === 'auto' ? value : Number(value);
                      if (mask === 'auto' || isMask(mask)) changeRecipe({ ...recipe, encoding: { ...recipe.encoding, mask } });
                    }} />
                  <SliderField label={t('静区', 'Quiet zone')} value={recipe.protection.quietZone} min={4} max={16}
                    unit={t(' 格', ' modules')} onValueChange={quietZone => changeRecipe({ ...recipe, protection: { ...recipe.protection, quietZone } })} />
                </div>
                {encoded.input && <p className={parameters.status}>
                  QR v{encoded.input.matrix.version} · {encoded.input.matrix.size} × {encoded.input.matrix.size} · Mask {encoded.input.matrix.mask}
                </p>}
              </ArtworkSettingsCard>
              <ArtworkSettingsCard label={exportLabel} icon={<ExportIcon size={20} aria-hidden />}
                anchor={settingsBar} container={settingsContainer}>
                <div className={parameters.exportControls} data-qr-exports>
                  <div className={parameters.exportFields}>
                    <TextField className={parameters.exportInput} label={t('输出尺寸 (px)', 'Output size (px)')}
                      value={sizeText} inputMode="numeric" error={sizeError} onChange={setOutputSize} />
                    <TextField className={parameters.exportInput} label={t('JPEG 质量 (%)', 'JPEG quality (%)')}
                      value={qualityText} inputMode="numeric" error={qualityError}
                      onChange={value => { invalidateFile(); setQualityText(value); }} />
                  </div>
                  <div className={parameters.exportPresets} role="group" aria-label={t('尺寸预设', 'Size presets')}>
                    {exportSizes.map(value => <Button key={value} className={parameters.exportPreset} aria-label={`${value} px`}
                      aria-pressed={size === Number(value)} variant="ghost" onClick={() => setOutputSize(value)}>{value}</Button>)}
                  </div>
                  <CheckboxField label={t('仅导出二维码图形', 'Export QR artwork only')} checked={onlyQr}
                    onCheckedChange={value => { invalidateFile(); setOnlyQr(value); }} />
                  {(onlyQr || transparentBase) && <QrColorPicker locale={locale} label={t('JPEG 底色', 'JPEG matte color')}
                    value={jpegMatte} onChange={color => { invalidateFile(); setJpegMatte(color); }} />}
                  <div className={parameters.exportDownloads}>
                    {qrFormats.map(format => {
                      const Icon = formatIcons[format];
                      const name = format.toUpperCase();
                      return <Button key={format} className={parameters.exportDownload} variant="ghost"
                        aria-label={t(`下载 ${name}`, `Download ${name}`)}
                        disabled={fileJob.busy || !fileKey(format, onlyQr)} onClick={() => download(format, onlyQr)}>
                        <Icon size={17} aria-hidden /> {name}
                      </Button>;
                    })}
                  </div>
                  {fileJob.busy && !cancelled && <Button className={parameters.exportCancel} variant="ghost"
                    onClick={cancelDownload}>{t('取消导出', 'Cancel export')}</Button>}
                </div>
              </ArtworkSettingsCard>
            </div>
          </div>}
          {mode === '2d' && body.engine === 'halftone' && <div className={s.cameraSpecial} ref={halftoneBar}
            role="group" aria-label={t('半调工具', 'Halftone actions')}>
            <QrImageActions locale={locale} body={body} source={image} container={settingsContainer}
              onBody={body => changeRecipe({ ...recipe, body })} />
            <ArtworkSettingsCard label={halftoneLabel} icon={<GearSixIcon size={20} aria-hidden />}
              anchor={halftoneBar} container={settingsContainer} wide>
              <QrImageSettings locale={locale} body={body} source={image} onBody={body => changeRecipe({ ...recipe, body })} />
            </ArtworkSettingsCard>
          </div>}
        </div>
        <Tabs.Panel value="ai" className={s.viewport}>
          <div className={s.sceneMessage}><p>{t('AI 创作尚未开放', 'AI Studio is coming later')}</p></div>
        </Tabs.Panel>
        <Tabs.Panel value="2d" className={s.artPreview} data-seed={showSeed || undefined}>
          {preview.blob && url ? <img src={url} width={preview.workSize} height={preview.workSize}
            data-transparent={transparentBase || undefined} alt={t('二维码预览', 'QR preview')} /> : <p className={s.hint} role="status">
            {((dirty && !serialized.error) || composing) ? t('正在等待输入完成…', 'Waiting for input…')
              : image.status === 'pending' ? t('正在处理图像…', 'Preparing image…')
                : image.error ?? (prepared.error ? t(prepared.error.zh, prepared.error.en)
                  : t('输入有效内容后显示二维码。', 'Enter valid content to show the QR code.'))}
          </p>}
        </Tabs.Panel>
        <div className={s.sceneFooter}>
          <div className={s.viewActions}>
            {mode === '2d' && showPreviewBadge && <Tooltip borderless container={settingsContainer} content={<>
              {previewBadgeLabel}
              {previewHint && <span className={s.previewHint}>{previewHint}</span>}
            </>}>
              <span className={s.previewBadge} data-state={previewState} role="img" aria-label={previewBadgeLabel}
                aria-description={previewHint} tabIndex={0}>
                <PreviewIcon size={23} weight="bold" aria-hidden />
              </span>
            </Tooltip>}
            <div className={s.cameraLeft} role="group" aria-label={t('视图操作', 'View actions')}>
              <IconButton label={fullscreenLabel} title={fullscreenLabel} variant="ghost" onClick={() => void toggleFullscreen()}>
                {fullscreen ? <ArrowsInIcon size={20} aria-hidden /> : <ArrowsOutIcon size={20} aria-hidden />}
              </IconButton>
              {mode === '2d' && <IconButton label={resetStyleLabel} title={resetStyleLabel} variant="ghost"
                onClick={() => selectStyle(recipe.style.id, true)}>
                <ArrowCounterClockwiseIcon size={20} aria-hidden />
              </IconButton>}
              {mode === '2d' && qrFormats.map(format => {
                const Icon = formatIcons[format];
                const name = format.toUpperCase();
                return <IconButton key={format} variant="ghost" label={t(`下载 2D ${name}`, `Download 2D ${name}`)}
                  title={t(`快速导出 ${name}`, `Quick export ${name}`)}
                  disabled={fileJob.busy || !fileKey(format)} onClick={() => download(format)}><Icon size={20} aria-hidden /></IconButton>;
              })}
              {mode === '2d' && fileJob.busy && !cancelled && <IconButton variant="ghost"
                label={t('取消下载', 'Cancel download')} onClick={cancelDownload}><XIcon size={20} aria-hidden /></IconButton>}
            </div>
          </div>
          {mode === '2d' && <>
            <div className={s.presetControls}>
              {showSeed && <QrSeedControl locale={locale} value={recipe.seed} container={settingsContainer} onChange={seed => {
                seedExplicit.current = true;
                if (seed !== recipe.seed) changeRecipe({ ...recipe, seed });
              }} />}
              <PresetCarousel label={t('艺术风格', 'Art style')} ids={styleIds} selected={recipe.style.id}
                images={thumbnails} thumbnailBackground={presetThumbnailBackground}
                titleOf={id => styleRegistry[id].title[locale]} onSelect={selectStyle} />
            </div>
            <div className={s.artOptions}>
              <div className={s.correction} role="group" aria-label={t('纠错等级', 'Error correction')}>
                {eccLevels.map(level => <button key={level} type="button" aria-label={level}
                  title={t(`纠错等级 ${level}`, `Error correction ${level}`)} aria-pressed={recipe.encoding.ecc === level}
                  onClick={() => setEcc(level)}>{level}</button>)}
              </div>
              <OutputSize locale={locale} value={sizeText} onChange={setOutputSize} />
            </div>
          </>}
        </div>
      </Tabs.Root>
    </div>
  </Frame>;
}
