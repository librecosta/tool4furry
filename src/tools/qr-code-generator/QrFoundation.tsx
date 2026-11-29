import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import type { ToolProps } from '../types';
import { ErrorText, Frame, saveBlob, tr, useBlobUrl } from '../general/ui';
import { useJob } from '../general/use-job';
import form from '../../workbench/form-tool-layout.module.scss';
import { QrMatrixError } from './matrix/classification';
import { eccLevels, type Ecc } from './matrix/creative-matrix';
import { displayQrText, editQrText, replaceQrText } from './qr-input';
import { applyStyle, createStandardRecipe, type CreativeQrRecipeV1 } from './recipe/creative';
import { maxEncodedRecipeLength, migrateLegacyShare } from './recipe/share';
import { isStyleId, sampleSeed, styleIds, styleRegistry } from './styles/catalog';
import { QrCreativeControls } from './QrCreativeControls';
import { buildQrDesign, layoutArtwork, QrOutputError, qrMaxPixels, qrMinPixels, serializeArtwork } from './rendering/artwork';
import { artworkBlob, createVerifiedFile, requireCurrentFile, verifyPreview, type VerifiedFile } from './delivery/files';
import { createQrNamer, matchesFileKey, qrFormats, type ExportSpec, type FileKey, type QrFormat } from './delivery/spec';
import { LocalError } from '../general/bounds';
import styles from './qr-foundation.module.scss';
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
      case 'unsafeCoverage':
        return new LocalError('图形未满足模块保护要求。', 'The artwork did not meet module coverage requirements.');
      case 'scanFailed':
        return new LocalError('未能读回完整原文与字节。可增大输出或模块尺寸、提高不透明度，或提高 JPEG 质量。', 'The scan could not recover the full text and bytes. Try a larger output or module size, higher opacity, or higher JPEG quality.');
      case 'stale':
        return new LocalError('作品已更改，请重新验证文件。', 'The design changed. Verify the current file again.');
      case 'deliveryFailed':
        return new LocalError('无法生成或重新读取该文件。请重试或选择其他格式。', 'The file could not be generated or read back. Try again or choose another format.');
    }
  }
  return new LocalError('处理失败，请调整内容后重试。', 'Processing failed. Adjust the input and try again.');
}

const nameFile = createQrNamer();

export default function QrFoundation({ locale }: ToolProps) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [recipe, setRecipe] = useState(() => {
    const initial = createStandardRecipe();
    return { ...initial, seed: sampleSeed(initial.content.value) };
  });
  const eccExplicit = useRef(false);
  const [composing, setComposing] = useState(false);
  const [sizeText, setSizeText] = useState('512');
  const [format, setFormat] = useState<QrFormat>('png');
  const [qualityText, setQualityText] = useState('90');
  const [legacy, setLegacy] = useState('');
  const [legacyStatus, setLegacyStatus] = useState<'error' | 'restored'>();
  const [cancelled, setCancelled] = useState(false);
  const [previewChecked, setPreviewChecked] = useState<Blob>();
  const input = useRef<HTMLInputElement>(null);
  const pasteCaret = useRef<number>(null);
  const previewJob = useJob<Blob>(locale);
  const fileJob = useJob<VerifiedFile>(locale);

  const prepared = useMemo(() => {
    if (composing) return {};
    try {
      return { design: buildQrDesign(recipe) };
    } catch (error) {
      return { error: failure(error) };
    }
  }, [recipe, composing]);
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

  function changeRecipe(next: CreativeQrRecipeV1) {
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

  function restoreLegacy() {
    try {
      const recovered = migrateLegacyShare(legacy);
      eccExplicit.current = true;
      changeRecipe(recovered);
      setLegacy('');
      setLegacyStatus('restored');
    } catch {
      setLegacyStatus('error');
    }
  }

  const inputError = prepared.error ? t(prepared.error.zh, prepared.error.en) : undefined;
  const currentPreview = previewJob.result === preview.blob && !!preview.blob;
  const previewError = preview.error ? t(preview.error.zh, preview.error.en)
    : preview.blob === previewChecked ? previewJob.error : undefined;
  const currentStyle = styleRegistry[recipe.style.id];

  return <Frame locale={locale}>
    <div className={`${form.container} ${form.columns} ${styles.workspace}`} data-qr-foundation data-qr-style={recipe.style.id}
      data-qr-license={notice} data-qr-decoder-license={decoderNotice}>
      <section className={styles.stage}>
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
        <div className={styles.qrFoundationPreview}>
          {preview.blob && url && <img src={url} alt={t('标准二维码预览', 'Standard QR preview')} />}
        </div>
        <p className={styles.status} role="status" data-qr-preview-state={currentPreview ? 'passed' : previewError ? 'failed' : 'pending'}>
          {currentPreview ? t(`预览验码通过 · ${preview.workSize} px`, `Preview verified · ${preview.workSize} px`)
            : previewError ? previewError : preview.blob ? t('正在验证预览…', 'Checking preview…') : null}
        </p>
        {prepared.design && <p className={styles.status}>
          QR v{prepared.design.matrix.version} · {prepared.design.matrix.size} × {prepared.design.matrix.size} · Mask {prepared.design.matrix.mask}
        </p>}
      </section>
      <section className={form.settingsPanel} aria-label={t('输出设置', 'Output settings')}>
        <SelectField label={t('样式', 'Style')} value={recipe.style.id}
          onValueChange={id => {
            if (!isStyleId(id) || id === recipe.style.id) return;
            const { revision, recommendedEcc } = styleRegistry[id];
            const next = applyStyle(recipe, { id, revision });
            changeRecipe(eccExplicit.current ? next : { ...next, encoding: { ...next.encoding, ecc: recommendedEcc } });
          }}
          options={styleIds.map(value => ({
            value, label: value === 'standard' ? styleRegistry[value].title[locale] : `${value.toUpperCase()} · ${styleRegistry[value].title[locale]}`,
          }))} />
        {currentStyle.status === 'candidate' && <p className={styles.status}>
          {t('研发候选 · 保留标准定位图案', 'Research candidate · standard finder')}
        </p>}
        <SelectField label={t('容错等级', 'Error correction')} value={recipe.encoding.ecc}
          hint={currentStyle.status === 'candidate' ? t(`本风格推荐 ${currentStyle.recommendedEcc}`, `Recommended for this style: ${currentStyle.recommendedEcc}`) : undefined}
          onValueChange={value => {
            if (!eccLevels.includes(value as Ecc)) return;
            eccExplicit.current = true;
            changeRecipe({ ...recipe, encoding: { ...recipe.encoding, ecc: value as Ecc } });
          }}
          options={eccLevels.map(value => ({ value, label: value }))} />
        {recipe.body.revision === 2 && <details className={styles.creativeDetails}>
          <summary>{t('几何与材料', 'Geometry and paint')}</summary>
          <QrCreativeControls key={recipe.style.id} locale={locale} body={recipe.body} appearance={recipe.appearance}
            seed={recipe.seed} onBody={body => changeRecipe({ ...recipe, body })}
            onAppearance={appearance => changeRecipe({ ...recipe, appearance })}
            onSeed={seed => changeRecipe({ ...recipe, seed })} />
        </details>}
        <TextField label={t('输出尺寸 (px)', 'Output size (px)')} value={sizeText} inputMode="numeric"
          error={sizeError}
          onChange={value => { previewJob.invalidate(); setPreviewChecked(undefined); invalidateFile(); setSizeText(value); }} />
        <SelectField label={t('文件格式', 'File format')} value={format}
          onValueChange={value => { if (qrFormats.includes(value as QrFormat)) { invalidateFile(); setFormat(value as QrFormat); } }}
          options={qrFormats.map(value => ({ value, label: value.toUpperCase() }))} />
        {format === 'jpeg' && <TextField label={t('JPEG 质量 (%)', 'JPEG quality (%)')} value={qualityText} inputMode="numeric"
          error={qualityError}
          onChange={value => { invalidateFile(); setQualityText(value); }} />}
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
      <details className={styles.legacy}>
        <summary>{t('恢复旧版配方的内容', 'Restore content from an older recipe')}</summary>
        <p>{t('仅恢复原始文本和容错等级。旧地貌、艺术预设及种子效果已退役。',
          'This restores the original text and error correction level. The old terrain, artwork presets and seed effects have been retired.')}</p>
        <TextField label={t('旧版分享片段', 'Older share fragment')} value={legacy} maxLength={maxEncodedRecipeLength}
          onChange={value => { setLegacy(value); setLegacyStatus(undefined); }} />
        <Button disabled={!legacy} onClick={restoreLegacy}>{t('恢复文本和容错等级', 'Restore text and error correction')}</Button>
        {legacyStatus === 'restored' && <p role="status">{t('已恢复文本和容错等级。', 'Text and error correction restored.')}</p>}
        {legacyStatus === 'error' && <ErrorText error={t('无法读取旧版分享片段。', 'The older share fragment could not be read.')} />}
      </details>
    </div>
  </Frame>;
}
