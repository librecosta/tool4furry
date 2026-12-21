import { useImagePaste } from '../image/use-image-paste';
import { FirstFrame } from '../image/IntakeNotice';
import { imageAccept } from '../image/formats';
import { translate } from '../../i18n/runtime';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ToolProps } from '../types';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { FilePreviewDialog } from '../../ui/FilePreviewDialog';
import { ImagePreviewViewport } from '../image/ImagePreviewViewport';
import { Frame, ErrorText, saveBlob } from '../general/ui';
import { useJob } from '../general/use-job';
import { pdfDownloadName } from '../general/pdf-download-name';
import { ImagesPdfCollection } from './collection';
import { ImageGallery } from './ImageGallery';
import { heavyImages } from './policy';
import notice from '../comic-page-organizer/pdf-lib.NOTICE.txt?url';
import s from './images.module.scss';

export default function ImagesToPdf({locale}: ToolProps) {
  const [collection] = useState(() => new ImagesPdfCollection());
  const view = useSyncExternalStore(collection.subscribe, collection.snapshot, collection.snapshot);
  const job = useJob<Blob>(locale), [progress, setProgress] = useState(0);
  const trigger = useRef<HTMLButtonElement | null>(null), alive = useRef(true);
  useEffect(() => {alive.current = true; return () => {alive.current = false; collection.dispose();};}, [collection]);
  const change = (work: () => void) => {job.invalidate(); setProgress(0); work();};
  const pending = view.pages.some(p => p.status === 'checking'), invalid = view.pages.some(p => p.status === 'error');
  const preview = view.preview, page = view.pages.find(p => p.id === preview?.id);
  const labels = {
    fit: translate(locale, "images-to-pdf.fitToView"), actual: translate(locale, "images-to-pdf.originalPixels"),
    zoomIn: translate(locale, "images-to-pdf.zoomIn"), zoomOut: translate(locale, "images-to-pdf.zoomOut"), reset: translate(locale, "images-to-pdf.resetView"),
    viewport: translate(locale, "images-to-pdf.imagePreview"), instructions: translate(locale, "images-to-pdf.scrollOrPinchToZoomAndDrag"),
    loading: translate(locale, "images-to-pdf.loadingImage"), error: translate(locale, "images-to-pdf.theImageCouldNotBeDecodedOr"),
  };
  useImagePaste(job.busy ? undefined : files => change(() => collection.add(files)));
  return <Frame locale={locale}>
    <span hidden data-pdf-license={notice} />
    <div className={s.toolbar}><p className={s.note} role="status">{translate(locale, "images-to-pdf.images", { length: (view.pages.length) })}</p></div>
    <FirstFrame locale={locale} active={view.pages.some(page => !!page.source?.info.firstFrame)} />
    <FileDropzone label={view.pages.length ? translate(locale, "images-to-pdf.addMoreImages") : translate(locale, "images-to-pdf.chooseImagesOrDropThemHere")} appearance={view.pages.length ? 'compact' : 'expanded'} multiple accept={imageAccept} disabled={job.busy}
      issueMessages={{type: translate(locale, "general.unsupportedFileType"), size: '', count: ''}} onFilesReceived={files => change(() => collection.add(files))} />
    {!!view.pages.length && <ImageGallery pages={view.pages} locale={locale} disabled={job.busy}
      onMove={(id, target) => change(() => collection.move(id, target))} onRemove={id => change(() => collection.remove(id))}
      onVisible={collection.setVisible} onPreview={(id, element) => {trigger.current = element; collection.openPreview(id);}} />}
    {invalid && <p role="alert" className={s.note}>{translate(locale, "images-to-pdf.someImagesCouldNotBeReadCheck")}</p>}
    {heavyImages(view.pages) && <p className={s.note}>{translate(locale, "images-to-pdf.largeImagesOrBatchesMayRequireMore")}</p>}
    <ErrorText error={job.error} />
    {job.busy && <div className={s.progress}><p role="status" className={s.note}>{translate(locale, "images-to-pdf.creatingPages", { progress, length: (view.pages.length) })}</p><Button size="sm" variant="ghost" onClick={() => {job.invalidate();}}>{translate(locale, "images-to-pdf.cancel")}</Button></div>}
    <div className={s.actions} data-images-pdf-actions>
      <Button className={s.action} variant="primary" loading={job.busy} disabled={!view.pages.length || pending || invalid || job.busy} onClick={() => {
        collection.closePreview(); setProgress(0);
        const sources = view.pages.map(p => p.source!);
        void job.run(signal => collection.exclusive('pdf', signal, async () => {
          const {imagesPdf} = await import('./output');
          return imagesPdf(sources, collection.resources, signal, count => {if (alive.current && !signal.aborted) setProgress(count);});
        }));
      }}>{translate(locale, "images-to-pdf.createPdf")}</Button>
      <Button className={s.action} disabled={!job.result || job.busy} onClick={() => {if (job.result && !job.busy) saveBlob(job.result, pdfDownloadName('images'));}}>{translate(locale, "images-to-pdf.download")}</Button>
      <Button className={s.action} onClick={() => change(() => collection.clear())}>{translate(locale, "images-to-pdf.clear")}</Button>
    </div>
    <FilePreviewDialog open={!!preview} onOpenChange={open => {if (!open) collection.closePreview();}} title={page?.file.name ?? labels.viewport} finalFocus={() => trigger.current} labels={{close: translate(locale, "images-to-pdf.close"), maximize: translate(locale, "images-to-pdf.fullscreen"), restore: translate(locale, "images-to-pdf.restore")}}>
      <div className={s.preview}>{preview?.url ? <ImagePreviewViewport src={preview.url} width={preview.source.width} height={preview.source.height} alt={page?.file.name ?? ''} labels={labels} onError={() => {}} /> : <p className={s.feedback} role={preview?.error ? 'alert' : 'status'}>{preview?.error ? labels.error : labels.loading}</p>}</div>
    </FilePreviewDialog>
  </Frame>;
}
