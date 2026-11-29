import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import type { ToolProps } from '../types';
import { ErrorText, Frame, saveBlob, tr, useBlobUrl } from '../general/ui';
import { useJob } from '../general/use-job';
import { ArrowsOutIcon } from '@phosphor-icons/react';
import { QrMatrixError } from './matrix/classification';
import { eccLevels, isMask, isVersion } from './matrix/creative-matrix';
import { displayQrText, editQrText, replaceQrText } from './qr-input';
import { applyStyle, createStandardRecipe, type CreativeQrRecipe } from './recipe/creative';
import { sampleSeed, styleIds, styleRegistry, type StyleId } from './styles/catalog';
import { QrFinderControls } from './QrFinderControls';
import { QrImageRecognition } from './QrImageRecognition';
import { useQrImageSource } from './QrImageControls';
import { QrBodyControls } from './QrBodyControls';
import { composeQrDesign, prepareQrDesign, renderStyleThumbnail, layoutArtwork, QrOutputError, qrMaxPixels, qrMinPixels, serializeArtwork } from './rendering/artwork';
import { artworkBlob, createVerifiedFile, requireCurrentFile, verifyPreview, type VerifiedFile } from './delivery/files';
import { createQrNamer, matchesFileKey, qrFormats, type ExportSpec, type FileKey, type QrFormat } from './delivery/spec';
import { LocalError } from '../general/bounds';
import styles from './qr-studio.module.scss';
import notice from './qrcode.NOTICE.txt?url';
import decoderNotice from './verification/jsqr.NOTICE.txt?url&no-inline';

function failure(error: unknown) {
  if (error instanceof QrMatrixError) {
    if (error.code === 'content') return new LocalError('请输入有效的二维码文本。', 'Enter valid QR code text.');
    if (error.code === 'inputLimit') return new LocalError('内容最多为 2,000 个 UTF-16 单元。', 'Content is limited to 2,000 UTF-16 code units.');
    if (error.code === 'capacity') return new LocalError('内容超出当前二维码容量。请缩短内容或降低容错等级。', 'This content exceeds QR capacity. Shorten it or choose a lower error correction level.');
    return new LocalError('无法确认二维码的编码与功能区域。', 'The QR encoding and functional modules could not be verified.');
  }
  if (error instanceof QrOutputError) {
    switch (error.code) {
      case 'size':
        return new LocalError(`输出尺寸须为 ${qrMinPixels}–${qrMaxPixels} px 的整数。`, `Use a whole output size from ${qrMinPixels} to ${qrMaxPixels} px.`);
      case 'density':
        return new LocalError(`模块太密，当前作品至少需要 ${error.minimum} px。`, `Modules are too dense. This design needs at least ${error.minimum} px.`);
      case 'complexity':
        return new LocalError('图形超出绘制预算。请缩短内容。', 'The artwork exceeds its rendering budget. Try shorter content.');
      case 'imageSource':
        return new LocalError('请重新选择半调图像。', 'Select the halftone image again.');
      case 'unsafeCoverage':
        return new LocalError('图形未满足模块保护要求。', 'The artwork did not meet module coverage requirements.');
      case 'scanFailed':
        return new LocalError('未能读回完整原文与字节。可增大输出尺寸、调整定位图案、提高模块不透明度，或提高 JPEG 质量。', 'The scan could not recover the full text and bytes. Try a larger output size, a different finder, higher module opacity, or higher JPEG quality.');
      case 'stale':
        return new LocalError('作品已更改，请重新验证文件。', 'The design changed. Verify the current file again.');
      case 'deliveryFailed':
        return new LocalError('无法生成或重新读取该文件。请重试或选择其他格式。', 'The file could not be generated or read back. Try again or choose another format.');
    }
  }
  return new LocalError('处理失败，请调整内容后重试。', 'Processing failed. Adjust the input and try again.');
}

const nameFile = createQrNamer();
const thumbnails = Object.fromEntries(styleIds.map(id =>
  [id, 'data:image/svg+xml,' + encodeURIComponent(renderStyleThumbnail({ id, revision: styleRegistry[id].revision }))]));
const versions = Array.from({ length: 40 }, (_, i) => String(i + 1));
const masks = Array.from({ length: 8 }, (_, i) => String(i));

export default function QrStudio({ locale }: ToolProps) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [recipe, setRecipe] = useState(() => {
    const initial = createStandardRecipe();
    return { ...initial, seed: sampleSeed(initial.content.value) };
  });
  const [mode, setMode] = useState<'2d' | 'ai'>('2d');
  const [largePreview, setLargePreview] = useState(false);
  const eccExplicit = useRef(false);
  const [composing, setComposing] = useState(false);
  const [sizeText, setSizeText] = useState('512');
  const [format, setFormat] = useState<QrFormat>('png');
  const [qualityText, setQualityText] = useState('90');
  const [cancelled, setCancelled] = useState(false);
  const [previewChecked, setPreviewChecked] = useState<Blob>();
  const input = useRef<HTMLInputElement>(null);
  const pasteCaret = useRef<number>(null);
  const previewJob = useJob<Blob>(locale);
  const fileJob = useJob<VerifiedFile>(locale);

  const encoded = useMemo(() => {
    if (composing) return {};
    try {
      return { input: prepareQrDesign(recipe) };
    } catch (error) {
      return { error: failure(error) };
    }
  }, [recipe, composing]);
  const image = useQrImageSource(recipe.body.engine === 'halftone' ? recipe.body : undefined, encoded.input?.matrix.size, locale);
  const prepared = useMemo(() => {
    if (!encoded.input || image.status !== 'ready') return {};
    try {
      return { design: composeQrDesign(encoded.input, image.field) };
    } catch (error) {
      return { error: failure(error) };
    }
  }, [encoded, image.field, image.status]);
  const size = /^\d+$/.test(sizeText) ? Number(sizeText) : NaN;
  const quality = /^\d+$/.test(qualityText) ? Number(qualityText) / 100 : NaN;
  const preview = useMemo(() => {
    if (!prepared.design) return {};
    const { artwork } = prepared.design;
    // Keep a readable design even when the requested export size is invalid.
    const workSize = Math.max(256, Math.min(512, size || 512), 2 * (artwork.matrixSize + 2 * artwork.quietZone));
    try {
      return { blob: artworkBlob(serializeArtwork(artwork, workSize)), workSize };
    } catch (error) {
      return { error: failure(error) };
    }
  }, [prepared.design, size]);
  const url = useBlobUrl(preview.blob);
  const spec: ExportSpec = format === 'jpeg' ? { format, size, quality } : { format, size };
  let sizeError: string | undefined;
  const qualityError = format === 'jpeg' && (!Number.isFinite(quality) || quality < 0 || quality > 1)
    ? t('JPEG 质量须为 0–100 的整数。', 'JPEG quality must be a whole number from 0 to 100.') : undefined;
  if (prepared.design) {
    try {
      layoutArtwork(prepared.design.artwork, size);
    } catch (error) {
      const message = failure(error);
      sizeError = t(message.zh, message.en);
    }
  }
  const key: FileKey | undefined = prepared.design && !sizeError && !qualityError ? { artwork: prepared.design.artwork, spec } : undefined;
  const ready = !!(key && fileJob.result && matchesFileKey(fileJob.result.key, key));

  function invalidateFile() {
    fileJob.invalidate();
    setCancelled(false);
  }

  function changeRecipe(next: CreativeQrRecipe) {
    previewJob.invalidate();
    setPreviewChecked(undefined);
    invalidateFile();
    setRecipe(next);
  }

  const verifyCurrentPreview = useEffectEvent(() => {
    if (!prepared.design || !preview.blob || !preview.workSize) return;
    const { design } = prepared;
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
  });

  useEffect(() => {
    if (!preview.blob || preview.blob === previewChecked || previewJob.busy) return;
    const delay = setTimeout(verifyCurrentPreview, 275);
    return () => clearTimeout(delay);
  }, [preview.blob, previewChecked, previewJob.busy]);

  useLayoutEffect(() => {
    if (pasteCaret.current === null) return;
    input.current?.setSelectionRange(pasteCaret.current, pasteCaret.current);
    pasteCaret.current = null;
  });

  function verifyFile() {
    if (!key || !prepared.design) return;
    setCancelled(false);
    const { design } = prepared;
    void fileJob.run(async signal => {
      try {
        return await createVerifiedFile(design, key, signal);
      } catch (error) {
        throw failure(error);
      }
    });
  }

  const inputError = encoded.error ? t(encoded.error.zh, encoded.error.en) : undefined;
  const currentPreview = previewJob.result === preview.blob && !!preview.blob;
  const previewError = preview.error ? t(preview.error.zh, preview.error.en)
    : preview.blob === previewChecked ? previewJob.error : undefined;
  const currentStyle = styleRegistry[recipe.style.id];

  function selectStyle(id: StyleId) {
    if (id === recipe.style.id) return;
    if (recipe.body.engine === 'halftone') image.setLocalFile(undefined);
    const { revision, recommendedEcc } = styleRegistry[id];
    const next = applyStyle(recipe, { id, revision });
    changeRecipe(eccExplicit.current ? next : { ...next, encoding: { ...next.encoding, ecc: recommendedEcc } });
  }

  return <Frame locale={locale}>
    <div className={styles.workspace} data-qr-studio data-qr-style={recipe.style.id}
      data-qr-license={notice} data-qr-decoder-license={decoderNotice}>
      <div className={styles.studioModes} role="group" aria-label={t('创作模式', 'Studio mode')}>
        <Button size="sm" variant={mode === '2d' ? 'secondary' : 'ghost'} aria-pressed={mode === '2d'}
          onClick={() => setMode('2d')}>{t('2D 创作', '2D Studio')}</Button>
        <Button size="sm" variant={mode === 'ai' ? 'secondary' : 'ghost'} aria-pressed={mode === 'ai'}
          onClick={() => setMode('ai')}>{t('AI 创作', 'AI Studio')}</Button>
      </div>
      {mode === 'ai' ? <section className={styles.aiStage}>
        <h2>{t('AI 创作尚未开放', 'AI Studio is coming later')}</h2>
        <Button variant="secondary" onClick={() => setMode('2d')}>{t('返回 2D 创作', 'Back to 2D Studio')}</Button>
      </section> : <>
        <div className={styles.contentRow}>
          <TextField label={t('文本或网址', 'Text or URL')} ref={input}
            value={displayQrText(recipe.content.value)} error={inputError} autoComplete="off" autoCapitalize="off" spellCheck={false}
            onChange={value => changeRecipe({ ...recipe, content: { kind: 'text', value: editQrText(recipe.content.value, value) } })}
            onCompositionStart={() => { setComposing(true); previewJob.invalidate(); invalidateFile(); }}
            onCompositionEnd={() => setComposing(false)}
            onPaste={event => {
              const text = event.clipboardData.getData('text/plain');
              if (!/[\r\n]/.test(text)) return;
              event.preventDefault();
              const start = event.currentTarget.selectionStart ?? 0;
              const end = event.currentTarget.selectionEnd ?? start;
              pasteCaret.current = start + displayQrText(text).length;
              const value = replaceQrText(recipe.content.value, start, end, text);
              changeRecipe({ ...recipe, content: { kind: 'text', value } });
            }}
          />
          <QrImageRecognition locale={locale} contentRevision={recipe.content.value} disabled={composing}
            onContent={value => changeRecipe({ ...recipe, content: { kind: 'text', value } })} />
        </div>
        <section className={styles.gallery}>
          <h2>{t('创意风格', 'Creative styles')}</h2>
          <div className={styles.styleOptions} role="group" aria-label={t('创意风格', 'Creative styles')}>
            {styleIds.map(id => <button key={id} type="button" className={styles.styleOption} aria-pressed={id === recipe.style.id}
              data-qr-style-option={id} onClick={() => selectStyle(id)}>
              <img src={thumbnails[id]} width={84} height={84} alt="" />
              <span>{styleRegistry[id].title[locale]}</span>
            </button>)}
          </div>
        </section>
        <div className={styles.panels}>
          <section className={styles.settings} aria-label={t('参数设置', 'Design settings')}>
            <h2>{t('参数设置', 'Design settings')}</h2>
            <QrBodyControls locale={locale} recipe={recipe} image={image} onChange={changeRecipe} />
            <QrFinderControls locale={locale} finder={recipe.finder} ink={recipe.appearance.finder}
              defaultInk={currentStyle.defaults().appearance.finder}
              onChange={(finder, ink) => changeRecipe({ ...recipe, finder, appearance: { ...recipe.appearance, finder: ink } })} />
            <details className={styles.creativeDetails}>
              <summary>{t('高级设置', 'Advanced settings')}</summary>
              <div className={styles.creativeControls}>
                <SelectField label={t('容错等级', 'Error correction')} value={recipe.encoding.ecc}
                  hint={currentStyle.status === 'candidate' ? t(`本风格推荐 ${currentStyle.recommendedEcc}`, `Recommended for this style: ${currentStyle.recommendedEcc}`) : undefined}
                  onValueChange={value => {
                    const ecc = eccLevels.find(candidate => candidate === value);
                    if (!ecc) return;
                    eccExplicit.current = true;
                    changeRecipe({ ...recipe, encoding: { ...recipe.encoding, ecc } });
                  }}
                  options={eccLevels.map(value => ({ value, label: value }))} />
                <SelectField label={t('编码版本', 'QR version')} value={String(recipe.encoding.version)}
                  options={[{ value: 'auto', label: t('自动', 'Auto') }, ...versions.map(value => ({ value, label: value }))]}
                  onValueChange={value => {
                    const version = value === 'auto' ? value : Number(value);
                    if (version === 'auto' || isVersion(version)) changeRecipe({ ...recipe, encoding: { ...recipe.encoding, version } });
                  }} />
                <SelectField label={t('掩模', 'Mask')} value={String(recipe.encoding.mask)}
                  options={[{ value: 'auto', label: t('自动', 'Auto') }, ...masks.map(value => ({ value, label: value }))]}
                  onValueChange={value => {
                    const mask = value === 'auto' ? value : Number(value);
                    if (mask === 'auto' || isMask(mask)) changeRecipe({ ...recipe, encoding: { ...recipe.encoding, mask } });
                  }} />
              </div>
            </details>
          </section>
          <section className={styles.stage} aria-label={t('预览与导出', 'Preview and export')}>
            <div className={styles.stageHeading}>
              <h2>{t('实时预览', 'Live preview')}</h2>
              <Button size="sm" variant="ghost" disabled={!url} aria-pressed={largePreview}
                onClick={() => setLargePreview(!largePreview)}>
                <ArrowsOutIcon size={16} aria-hidden="true" />
                {largePreview ? t('恢复尺寸', 'Reset zoom') : t('放大预览', 'Enlarge preview')}
              </Button>
            </div>
            <div className={styles.qrStudioPreview} data-enlarged={largePreview}>
              {preview.blob && url && <img src={url} alt={t('二维码预览', 'QR preview')} />}
              {image.status === 'pending' && <p role="status">{t('正在处理图像…', 'Preparing image…')}</p>}
              {image.error && <ErrorText error={image.error} />}
              {prepared.error && <ErrorText error={t(prepared.error.zh, prepared.error.en)} />}
            </div>
            <p className={styles.status} role="status" data-qr-preview-state={currentPreview ? 'passed' : previewError ? 'failed' : 'pending'}>
              {currentPreview ? t(`预览验码通过 · ${preview.workSize} px`, `Preview verified · ${preview.workSize} px`)
                : previewError ? previewError : preview.blob ? t('正在验证预览…', 'Checking preview…') : null}
            </p>
            {encoded.input && <p className={styles.status}>
              QR v{encoded.input.matrix.version} · {encoded.input.matrix.size} × {encoded.input.matrix.size} · Mask {encoded.input.matrix.mask}
            </p>}
            <div className={styles.exportSettings}>
              <TextField label={t('输出尺寸 (px)', 'Output size (px)')} value={sizeText} inputMode="numeric"
                error={sizeError}
                onChange={value => { previewJob.invalidate(); setPreviewChecked(undefined); invalidateFile(); setSizeText(value); }} />
              <SelectField label={t('文件格式', 'File format')} value={format}
                onValueChange={value => { if (qrFormats.includes(value as QrFormat)) { invalidateFile(); setFormat(value as QrFormat); } }}
                options={qrFormats.map(value => ({ value, label: value.toUpperCase() }))} />
              {format === 'jpeg' && <TextField label={t('JPEG 质量 (%)', 'JPEG quality (%)')} value={qualityText} inputMode="numeric"
                error={qualityError}
                onChange={value => { invalidateFile(); setQualityText(value); }} />}
            </div>
            <div className={styles.actions}>
              {fileJob.busy ? <Button onClick={() => { fileJob.invalidate(); setCancelled(true); }}>
                {t('取消验证', 'Cancel verification')}
              </Button> : ready && key && fileJob.result ? <Button variant="primary" onClick={() => {
                const result = fileJob.result;
                if (result) saveBlob(requireCurrentFile(result, key), nameFile(key.spec.format));
              }}>{t('下载文件', 'Download file')}</Button> :
                <Button variant="primary" disabled={!key} onClick={verifyFile}>{t('验证文件', 'Verify file')}</Button>}
            </div>
            <p className={styles.status} role="status" data-qr-file-state={ready ? 'passed' : fileJob.busy ? 'pending' : fileJob.error ? 'failed' : cancelled ? 'cancelled' : 'idle'}>
              {ready ? t('实际文件验码通过。', 'Actual file verified.') :
                cancelled ? t('已取消文件验证。', 'File verification cancelled.') :
                fileJob.busy ? t('正在重新读取并验证文件…', 'Reading back and verifying the file…') : null}
            </p>
            <ErrorText error={fileJob.error} />
          </section>
        </div>
      </>}
    </div>
  </Frame>;
}
