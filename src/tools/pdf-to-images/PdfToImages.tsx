import { useEffect, useState } from 'react';
import { CheckIcon, DownloadSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import form from '../../workbench/form-tool-layout.module.scss';
import { fail, MiB } from '../general/bounds';
import { pdfDownloadName } from '../general/pdf-download-name';
import { ErrorText, errorText, Frame, saveBlob } from '../general/ui';
import { useJob } from '../general/use-job';
import { detectCapabilities } from '../image/browser-codec';
import { mobileImageLimits, resolveImageLimits } from '../image/limits';
import { ImageResources } from '../image/resources';
import { packZip } from '../image-converter/zip';
import { PdfInput, PdfPages, PdfRange, type PageImage } from '../pdf/PdfPages';
import { openPdf, ProtectedPdf } from '../pdf/open';
import { allPages, pageRange, togglePage } from '../pdf/selection';
import type { PdfSession } from '../pdf/session';
import type { ToolProps } from '../types';
import { renderImage, type ImageSettings } from './output';
import pdfNotice from '../pdf/pdfjs.NOTICE.txt?url';
import zipNotice from '../general/fflate.NOTICE.txt?url';
import pagesStyle from '../pdf/pages.module.scss';
import s from './images.module.scss';

const parseDpi = (text: string) => /^\d+$/.test(text.trim()) && Number.isSafeInteger(Number(text)) ? Number(text) : 0;
const bytes = (size: number) => size < MiB ? (size / 1024).toFixed(1) + ' KiB' : (size / MiB).toFixed(2) + ' MiB';

function useEstimate(session: PdfSession | undefined, index: number | undefined, dpi: number) {
  const [size, setSize] = useState<{ width: number; height: number } | null>();
  useEffect(() => {
    setSize(undefined);
    if (!session || index === undefined || !dpi) return;
    let current = true;
    void session.dimensions(index + 1, dpi).then(value => {
      if (current) setSize(value);
    }, () => { if (current) setSize(null); });
    return () => { current = false; };
  }, [session, index, dpi]);
  return size;
}

export default function PdfToImages({ locale }: ToolProps) {
  const t = translator(locale);
  const [source, setSource] = useState<{ file: File; session: PdfSession }>();
  const [range, setRange] = useState('');
  const [images, setImages] = useState(new Map<number, PageImage>());
  const [limits, setLimits] = useState(mobileImageLimits);
  const [webp, setWebp] = useState(false);
  const [format, setFormat] = useState<ImageSettings['format']>('png');
  const [resolution, setResolution] = useState('150');
  const [custom, setCustom] = useState('150');
  const [quality, setQuality] = useState(90);
  const [transparent, setTransparent] = useState(false);
  const [phase, setPhase] = useState<'read' | 'convert' | 'zip'>('read');
  const [currentPage, setCurrentPage] = useState(0);
  const job = useJob<void>(locale);
  const count = source?.session.count ?? 0;
  const dpi = resolution === 'custom' ? parseDpi(custom) : Number(resolution);
  let pages: number[] = [], rangeError: string | undefined;
  if (range.trim()) {
    try { pages = pageRange(range, count); } catch (error) { rangeError = errorText(error, locale); }
  }
  const estimate = useEstimate(source?.session, pages[0], dpi);
  const ready = pages.flatMap(index => images.get(index) ?? []);

  useEffect(() => {
    const profile = resolveImageLimits({
      mobile: (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile,
      userAgent: navigator.userAgent,
      coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    });
    setLimits(profile);
    void detectCapabilities(new ImageResources(), profile).then(result => setWebp(result.webp.supported));
  }, []);

  useEffect(() => () => { void source?.session.destroy().catch(() => {}); }, [source]);

  const clearImages = () => {
    job.setError(undefined);
    setImages(new Map());
  };
  const select = (value: string) => { job.setError(undefined); setRange(value); };
  const load = (file: File) => {
    setPhase('read');
    void job.run(async signal => {
      let session: PdfSession;
      try {
        session = await openPdf(file, signal, 'images');
      } catch (error) {
        if (error instanceof ProtectedPdf) fail('pdf-to-images.protected');
        fail('general.pdfIsDamagedEncryptedUnsupportedOrExceeds');
      }
      if (signal.aborted) return session.destroy();
      setSource({ file, session });
      setRange(allPages(session.count));
      clearImages();
    });
  };

  const convert = () => {
    if (!source) return;
    setPhase('convert');
    void job.run(async signal => {
      let retained = 0;
      for (const image of images.values()) retained += image.blob.size;
      for (const index of pages) {
        if (images.has(index)) continue;
        const page = index + 1;
        setCurrentPage(page);
        const image = await renderImage(source.session, source.file.name, page,
          { format, quality, dpi, transparent }, limits, signal);
        signal.throwIfAborted();
        retained += image.blob.size;
        if (retained > limits.totalBytes) fail('pdf-to-images.full', { page });
        setImages(previous => new Map(previous).set(index, image));
      }
    });
  };

  const downloadZip = () => {
    if (!source) return;
    setPhase('zip');
    void job.run(async signal => {
      try {
        const zip = await packZip(ready, signal);
        signal.throwIfAborted();
        saveBlob(zip, pdfDownloadName('pages', source.file.name));
      } catch {
        signal.throwIfAborted();
        fail('pdf-to-images.zipFailed');
      }
    });
  };

  const footer = (index: number) => {
    const image = images.get(index);
    if (!image) return null;
    const label = t('pdf-to-images.download', { page: index + 1 });
    return <div className={s.result}>
      <span>
        <span className={s.size}>{image.width} × {image.height} px</span>
        <CheckIcon size={14} aria-label={t('pdf-to-images.ready')} /> {bytes(image.blob.size)}
      </span>
      <Tooltip content={label}>
        <IconButton size="sm" label={label} onClick={() => saveBlob(image.blob, image.name)}>
          <DownloadSimpleIcon size={18} aria-hidden />
        </IconButton>
      </Tooltip>
    </div>;
  };

  return <Frame locale={locale}>
    <span hidden data-zip-license={zipNotice} data-pdf-preview-license={pdfNotice} />
    <div className={[form.container, form.fileForm, form.expanded, form.columns].join(' ')}>
      <div className={form.fileWorkspace}>
        <PdfInput locale={locale} replace={!!source} disabled={job.busy} onFile={load} />
        {source && <>
          <div className={pagesStyle.summary}>
            <strong className={pagesStyle.filename}>{source.file.name}</strong>
            <span className={pagesStyle.note}>{t('pdf-pages.pages', { count })} · {bytes(source.file.size)}</span>
            <Tooltip content={t('pdf-to-images.remove')}>
              <IconButton size="sm" disabled={job.busy} label={t('pdf-to-images.remove')}
                onClick={() => { setSource(undefined); setRange(''); clearImages(); }}>
                <TrashIcon size={18} aria-hidden />
              </IconButton>
            </Tooltip>
          </div>
          <PdfRange locale={locale} count={count} value={range} onChange={select} disabled={job.busy}
            hint={t('pdf-to-images.order')} error={rangeError} />
          <PdfPages locale={locale} file={source.file} session={source.session} count={count} pages={pages}
            disabled={job.busy} onToggle={index => select(togglePage(range, count, index))}
            images={images} footer={footer} />
        </>}
      </div>
      <div className={form.settingsPanel}>
        <h2 className={form.settingsTitle}>{t('pdf-to-images.format')}</h2>
        <SegmentedControl<ImageSettings['format']> layout="fill" label={t('pdf-to-images.format')}
          disabled={job.busy} value={format} onValueChange={value => {
            if (value !== format) { setFormat(value); clearImages(); }
          }} items={[
            { value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' },
            ...(webp ? [{ value: 'webp' as const, label: 'WebP' }] : []),
          ]} />
        <SelectField label={t('pdf-to-images.resolution')} value={resolution} disabled={job.busy}
          options={[...['72', '150', '300'].map(value => ({ value, label: value + ' DPI' })),
            { value: 'custom', label: t('pdf-to-images.custom') }]}
          onValueChange={value => {
            if (value === 'custom') setCustom(String(dpi));
            else if (Number(value) !== dpi) clearImages();
            setResolution(value);
          }} />
        {resolution === 'custom' && <TextField label={t('pdf-to-images.dpi')} value={custom} inputMode="numeric"
          disabled={job.busy} error={dpi ? undefined : t('pdf-to-images.invalid')}
          onChange={value => { setCustom(value); if (parseDpi(value) !== dpi) clearImages(); }} />}
        {estimate === null && <ErrorText error={t('pdf-pages.pagePreviewUnavailable')} />}
        {estimate && pages.length > 0 && <p className={pagesStyle.note}>
          {t('pdf-to-images.estimate', { page: pages[0] + 1, ...estimate })}
        </p>}
        {format !== 'png' && <SliderField label={t('pdf-to-images.quality')} min={1} max={100} step={1} unit="%"
          value={quality} disabled={job.busy}
          onValueChange={value => { if (quality !== value) { setQuality(value); clearImages(); } }} />}
        {format !== 'jpeg' && <SwitchField label={t('pdf-to-images.transparent')}
          checked={transparent} disabled={job.busy} onCheckedChange={value => { setTransparent(value); clearImages(); }} />}
        {job.busy ? <>
          <Progress label={phase === 'read' ? t('pdf-to-images.reading') : phase === 'zip'
            ? t('pdf-to-images.packing') : t('pdf-to-images.converting', { page: currentPage })}
            value={phase === 'convert' ? ready.length : null} max={pages.length || 1} locale={locale} />
          <Button onClick={job.invalidate}>{t('pdf-to-images.cancel')}</Button>
        </> : <>
          <Button variant="primary" onClick={convert} disabled={!dpi || pages.length === ready.length}>
            {t('pdf-to-images.convert')}
          </Button>
          {ready.length > 1 && <Button onClick={downloadZip}>
            <DownloadSimpleIcon size={18} aria-hidden /> {t('pdf-to-images.zip', { count: ready.length })}
          </Button>}
          {images.size > 0 && <Button variant="ghost" onClick={clearImages}>{t('pdf-to-images.clear')}</Button>}
        </>}
        <ErrorText error={job.error} />
      </div>
    </div>
  </Frame>;
}
