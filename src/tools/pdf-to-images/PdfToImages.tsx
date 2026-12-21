import { AvifEncoder } from '../image/avif-encoder';
import { useEffect, useRef, useState } from 'react';
import { ArrowsClockwiseIcon, DownloadSimpleIcon, FilePdfIcon, TrashIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { validateFiles } from '../../ui/file-constraints';
import { Progress } from '../../ui/Progress';
import { Tooltip } from '../../ui/Tooltip';
import { fail } from '../general/bounds';
import { pdfDownloadName } from '../general/pdf-download-name';
import { ErrorText, Frame, saveBlob } from '../general/ui';
import { useJob } from '../general/use-job';
import { detectCapabilities } from '../image/browser-codec';
import { mobileImageLimits, resolveImageLimits } from '../image/limits';
import { ImageResources } from '../image/resources';
import { packZip } from '../image-converter/zip';
import { pdfConstraints, PdfInput, pdfIssues } from '../pdf/PdfPages';
import { openPdf, ProtectedPdf } from '../pdf/open';
import type { PdfSession } from '../pdf/session';
import type { ToolMode } from '../processing-state';
import type { ToolProps } from '../types';
import { formatSize, renderImage, type PageImage } from './output';
import { defaults, outputSettings, OutputSettings, type Settings } from './OutputSettings';
import { PageGallery } from './PageGallery';
import { SelectionBar } from './SelectionBar';
import pdfNotice from '../pdf/pdfjs.NOTICE.txt?url';
import zipNotice from '../general/fflate.NOTICE.txt?url';
import s from './images.module.scss';

type Source = { file: File; session: PdfSession; version: number };
type ProgressState = { phase: 'read' | 'zip' } | { phase: 'convert'; completed: number; total: number };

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
  const picker = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<Source>();
  const [pages, setPages] = useState<number[]>([]);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [images, setImages] = useState(new Map<number, PageImage>());
  const [limits, setLimits] = useState(mobileImageLimits);
  const [avif, setAvif] = useState(false);
  const [webp, setWebp] = useState(false);
  const [mode, setMode] = useState<ToolMode>('quick');
  const [settings, setSettings] = useState(defaults);
  const [progress, setProgress] = useState<ProgressState>({ phase: 'read' });
  const job = useJob<void>(locale);
  const output = outputSettings(settings);
  const estimate = useEstimate(source?.session, pages[0], output.dpi);

  useEffect(() => {
    const profile = resolveImageLimits({
      mobile: (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile,
      userAgent: navigator.userAgent,
      coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    });
    setLimits(profile);
    void detectCapabilities(new ImageResources(), profile).then(result => { setWebp(result.webp.supported); setAvif(!!result.avif?.supported); });
  }, []);

  useEffect(() => () => { void source?.session.destroy().catch(() => {}); }, [source]);

  function clearImages() {
    job.setError(undefined);
    setImages(new Map());
  }

  function configure(next: Settings) {
    const updated = outputSettings(next);
    if (output.format !== updated.format || output.dpi !== updated.dpi ||
      output.quality !== updated.quality || output.background !== updated.background) clearImages();
    setSettings(next);
  }

  function select(indices: number[]) {
    job.setError(undefined);
    setPages(indices);
    if (!indices.length) setSelectedOnly(false);
  }

  function load(file: File) {
    void job.run(async signal => {
      setProgress({ phase: 'read' });
      let session: PdfSession;
      try {
        session = await openPdf(file, signal, 'images');
      } catch (error) {
        if (error instanceof ProtectedPdf) fail('pdf-to-images.protected');
        fail('general.pdfIsDamagedEncryptedUnsupportedOrExceeds');
      }
      if (signal.aborted) return session.destroy();
      setSource({ file, session, version: (source?.version ?? 0) + 1 });
      setSelectedOnly(false);
      select(Array.from({ length: session.count }, (_, index) => index));
      clearImages();
    });
  }

  function replace(files: FileList | null) {
    if (job.busy || !files?.length) return;
    const { accepted, rejected } = validateFiles(Array.from(files), pdfConstraints);
    if (rejected.length) job.setError(pdfIssues(locale)[rejected[0].reason]);
    else load(accepted[0]);
  }

  function download(indices: number[]) {
    if (!source || !indices.length || !output.dpi) return;
    void job.run(async signal => {
      const entries: PageImage[] = [];
      let retained = 0;
      for (const image of images.values()) retained += image.blob.size;
      const encoder = output.format === 'avif' ? new AvifEncoder() : undefined;
      try {
        for (const index of indices) {
          let image = images.get(index);
          if (!image) {
            setProgress({ phase: 'convert', completed: entries.length, total: indices.length });
            image = await renderImage(source.session, source.file.name, index + 1, output, limits, signal, encoder);
            signal.throwIfAborted();
            retained += image.blob.size;
            if (retained > limits.totalBytes) fail('pdf-to-images.full', { page: index + 1 });
            const completed = image;
            setImages(previous => new Map(previous).set(index, completed));
          }
          entries.push(image);
        }
      } finally { encoder?.dispose(); }
      if (entries.length === 1) {
        saveBlob(entries[0].blob, entries[0].name);
        return;
      }
      setProgress({ phase: 'zip' });
      try {
        const zip = await packZip(entries, signal);
        signal.throwIfAborted();
        saveBlob(zip, pdfDownloadName('pages', source.file.name));
      } catch {
        signal.throwIfAborted();
        fail('pdf-to-images.zipFailed');
      }
    });
  }

  const status = job.busy ? <div className={s.status}>
    {progress.phase === 'convert'
      ? <Progress label={t('pdf-to-images.converting', { current: progress.completed + 1, total: progress.total })}
          value={progress.completed} max={progress.total} showValue={false} />
      : <Progress label={t(progress.phase === 'read' ? 'pdf-to-images.reading' : 'pdf-to-images.packing')} value={null} />}
    <Button size="compact" onClick={job.invalidate}>{t('ui-workbench.cancel')}</Button>
  </div> : <ErrorText error={job.error} />;

  return <Frame locale={locale}>
    <span hidden data-zip-license={zipNotice} data-pdf-preview-license={pdfNotice} />
    {!source ? <>
      <PdfInput locale={locale} replace={false} disabled={job.busy} onFile={load} hint={t('pdf-to-images.limit')} />
      {status}
    </> : <div className={s.workspace} key={source.version}>
      <div className={s.source} onDragOver={event => {
        if (!event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = job.busy ? 'none' : 'copy';
      }} onDrop={event => { event.preventDefault(); replace(event.dataTransfer.files); }}>
        <FilePdfIcon size={24} aria-hidden />
        <div className={s.identity}>
          <Tooltip content={source.file.name}><strong>{source.file.name}</strong></Tooltip>
          <span>{t('pdf-pages.pages', { count: source.session.count })} · {formatSize(source.file.size, locale)}</span>
        </div>
        <input type="file" ref={picker} hidden accept={pdfConstraints.accept} disabled={job.busy}
          onChange={event => { replace(event.currentTarget.files); event.currentTarget.value = ''; }} />
        <Tooltip content={t('pdf-pages.replacePdf')}>
          <IconButton size="compact" label={t('pdf-pages.replacePdf')} variant="ghost" disabled={job.busy}
            onClick={() => picker.current?.click()}><ArrowsClockwiseIcon size={18} aria-hidden /></IconButton>
        </Tooltip>
        <Tooltip content={t('pdf-to-images.remove')}>
          <IconButton size="compact" label={t('pdf-to-images.remove')} variant="ghost" disabled={job.busy}
            onClick={() => { setSource(undefined); select([]); clearImages(); }}><TrashIcon size={18} aria-hidden /></IconButton>
        </Tooltip>
      </div>
      <SelectionBar locale={locale} count={source.session.count} pages={pages} select={select}
        selectedOnly={selectedOnly} onFilter={setSelectedOnly} mode={mode} onMode={setMode} busy={job.busy} />
      <div className={s.columns}>
        <PageGallery locale={locale} file={source.file} session={source.session} pages={pages} selectedOnly={selectedOnly}
          busy={job.busy} images={images} onDownload={output.dpi ? index => download([index]) : undefined}
          onToggle={index => select(pages.includes(index) ? pages.filter(n => n !== index) : [...pages, index].sort((a, b) => a - b))} />
        <OutputSettings t={t} settings={settings} mode={mode} webp={webp} avif={avif} busy={job.busy} onChange={configure}
          estimate={estimate === null ? <ErrorText error={t('pdf-pages.pagePreviewUnavailable')} />
            : estimate && pages.length > 0 && <span className={s.note}>
              {t('pdf-to-images.estimate', { page: pages[0] + 1, ...estimate })}
            </span>}>
          {!job.busy && <Button variant="primary" onClick={() => download(pages)} disabled={!pages.length || !output.dpi}>
            <DownloadSimpleIcon size={18} aria-hidden />
            {pages.length > 1 ? t('pdf-to-images.zip', { count: pages.length }) : t('pdf-to-images.convert')}
          </Button>}
          {status}
          {job.error && progress.phase === 'convert' && images.size > 0 && <Button size="compact" variant="ghost" onClick={clearImages}>
            {t('pdf-to-images.clear')}
          </Button>}
        </OutputSettings>
      </div>
    </div>}
  </Frame>;
}
