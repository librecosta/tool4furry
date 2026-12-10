import { useState, type RefObject } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { DownloadSimpleIcon, XIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import motion from '../../styles/motion.module.scss';
import { Button, IconButton } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { NumberStepper } from '../../ui/NumberStepper';
import { SegmentedControl, type SegmentedControlProps } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { SwitchField } from '../../ui/SwitchField';
import { fail } from '../general/bounds';
import { useJob } from '../general/use-job';
import { saveBlob } from '../general/ui';
import type { ArtworkSize } from './artwork';
import { isDefaultBadgeImage, type BadgeDocument, type WorkshopView } from './badge-document';
import { artworkDensities, artPixels, badgePrintLayout, exportCategories, exportImageReferences, lanyardSides, lanyardSize,
  maxPrintCopies, productPixels, productResolutions, type BadgeExport, type ExportCategory } from './badge-export-spec';
import type { BadgeHistory } from './badge-history';
import { badgeSurface } from './badge-outline';
import type { ProductCapture } from './BadgePreview';
import type { BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const titleKeys = {
  badge: 'fursona-badge-workshop.exportBadge',
  lanyard: 'fursona-badge-workshop.exportLanyard',
  pdf: 'fursona-badge-workshop.exportPdf',
  product: 'fursona-badge-workshop.exportProduct',
} as const;
const formats = [{ value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPG' }, { value: 'webp', label: 'WebP' }] as const;
const printDefaults = {
  kind: 'pdf', paper: 'a4', orientation: 'portrait', side: 'both', copies: 1, flip: 'long', guides: false, ppi: 300,
} satisfies BadgeExport;

function ExportSegments<Value extends string | number>(props: SegmentedControlProps<Value>) {
  return <div className={s.exportField}>
    <span aria-hidden="true">{props.label}</span>
    <SegmentedControl {...props} density="compact" layout="fill" />
  </div>;
}

export function BadgeExportDialog({ design, latest, images, view, viewport, capture, fontSource,
  commitPending, locale, t, pendingContour }: {
  design: BadgeDocument; latest: RefObject<BadgeHistory>; images: BadgeImages; view: WorkshopView;
  viewport?: ArtworkSize; capture: RefObject<ProductCapture | null>; fontSource: RefObject<HTMLElement | null>;
  commitPending: () => void; locale: Locale; t: Translate; pendingContour: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<ExportCategory>('badge');
  const [face, setFace] = useState<Extract<BadgeExport, { kind: 'badge' }>['side']>('both');
  const [ribbon, setRibbon] = useState<Extract<BadgeExport, { kind: 'lanyard' }>['side']>('both');
  const [strip, setStrip] = useState<Extract<BadgeExport, { kind: 'lanyard' }>['output']>('unit');
  const [print, setPrint] = useState<Extract<BadgeExport, { kind: 'pdf' }>>(printDefaults);
  const [encoding, setEncoding] = useState<Pick<Extract<BadgeExport, { kind: 'badge' }>, 'format' | 'ppi' | 'quality'>>({
    format: 'png', ppi: 300, quality: 92,
  });
  const [resolution, setResolution] = useState<Extract<BadgeExport, { kind: 'product' }>['resolution']>(1600);
  const job = useJob<void>(locale);
  const label = t('fursona-badge-workshop.export');
  const surface = badgeSurface(design.physical);
  const pdfPlan = kind === 'pdf' ? badgePrintLayout(surface, print) : undefined;
  const productSize = viewport && productPixels(viewport, resolution);
  const fileUnavailable = kind === 'product' && !productSize;
  const paperTooSmall = pdfPlan?.slots.length === 0;
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const sideItems = [
    { value: 'front', label: t('fursona-badge-workshop.front') },
    { value: 'back', label: t('fursona-badge-workshop.back') },
    { value: 'both', label: t('fursona-badge-workshop.exportBoth') },
  ] as const;
  const ribbonLabels = {
    outer: t('fursona-badge-workshop.outer'),
    inner: t('fursona-badge-workshop.inner'),
  };

  function changeOpen(next: boolean) {
    if (next) {
      commitPending();
      setKind(view === '3d' ? 'product' : view === 'lanyard' ? 'lanyard' : 'badge');
      setFace(view === 'front' || view === 'back' ? view : 'both');
      setRibbon('both');
    } else job.invalidate();
    setOpen(next);
  }

  function download() {
    const options: BadgeExport = kind === 'badge' ? { kind, side: face, ...encoding }
      : kind === 'lanyard' ? { kind, side: ribbon, output: strip, ...encoding }
      : kind === 'product' ? { kind, resolution } : print;
    void job.run(async signal => {
      if (options.kind === 'product') {
        if (!capture.current || !productSize) fail('fursona-badge-workshop.webgl');
        let canvas: HTMLCanvasElement;
        try {
          canvas = await capture.current(productSize, signal);
        } catch {
          fail('fursona-badge-workshop.exportRenderError');
        }
        try {
          const { exportProduct } = await import('./badge-export');
          signal.throwIfAborted();
          const file = await exportProduct(canvas);
          signal.throwIfAborted();
          saveBlob(file.blob, file.name);
        } finally {
          canvas.width = canvas.height = 0;
        }
        return;
      }
      const snapshot = latest.current.present;
      const references = exportImageReferences(snapshot, options);
      if (references.some(reference => reference && isDefaultBadgeImage(reference.id))) await images.defaultsReady.current;
      signal.throwIfAborted();
      const held = images.retain(references);
      try {
        const font = fontSource.current ? getComputedStyle(fontSource.current).fontFamily : 'sans-serif';
        const { exportArtwork } = await import('./badge-export');
        const file = await exportArtwork(snapshot, options, held.bitmap, font, signal);
        signal.throwIfAborted();
        saveBlob(file.blob, file.name);
      } finally {
        held.release();
      }
    });
  }

  const pixels = (size: ArtworkSize) => `${fmt.format(size.width)} × ${fmt.format(size.height)} px`;
  const mm = (size: ArtworkSize) => `${fmt.format(size.width)} × ${fmt.format(size.height)} mm`;
  const choice = (value: ExportCategory) => ({ value, label: t(titleKeys[value]) });
  const ppi = kind === 'pdf' ? print.ppi : encoding.ppi;
  const copiesLabel = t('fursona-badge-workshop.exportCopies');
  return <Dialog.Root open={open} onOpenChange={changeOpen}>
    <Dialog.Trigger render={<Button variant="primary" size="compact" disabled={pendingContour} />}>
      <DownloadSimpleIcon size={16} aria-hidden />{label}
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className={`${s.exportBackdrop} ${motion.backdrop}`} />
      <Dialog.Popup className={`${s.exportDialog} ${motion.dialog}`}>
        <header className={s.exportHeader}>
          <Dialog.Title className={s.panelTitle}>{label}</Dialog.Title>
          <Dialog.Close render={<IconButton label={t('general.close')} variant="ghost" size="compact">
            <XIcon size={18} aria-hidden />
          </IconButton>} />
        </header>
        <form className={s.exportForm} onChange={() => job.setError(undefined)}
          onSubmit={event => { event.preventDefault(); if (!pendingContour && !paperTooSmall && !fileUnavailable) download(); }}>
          <SegmentedControl label={t('fursona-badge-workshop.exportCategory')} value={kind} items={exportCategories.map(choice)}
            onValueChange={next => { setKind(next); job.setError(undefined); }}
            disabled={job.busy} className={s.exportCategories} density="compact" layout="fill" />

          {(kind === 'badge' || kind === 'pdf') && <ExportSegments label={t('fursona-badge-workshop.exportFaces')}
            value={kind === 'badge' ? face : print.side} items={sideItems} disabled={job.busy}
            onValueChange={side => { job.setError(undefined); if (kind === 'badge') setFace(side); else setPrint({ ...print, side }); }} />}
          {kind === 'lanyard' && <>
            <ExportSegments label={t('fursona-badge-workshop.exportFaces')} value={ribbon} disabled={job.busy}
              items={[{ value: 'outer', label: ribbonLabels.outer }, { value: 'inner', label: ribbonLabels.inner }, sideItems[2]]}
              onValueChange={next => { setRibbon(next); job.setError(undefined); }} />
            <ExportSegments label={t('fursona-badge-workshop.exportLanyardExtent')} value={strip} disabled={job.busy}
              items={[{ value: 'unit', label: t('fursona-badge-workshop.exportRepeat') },
                { value: 'strip', label: t('fursona-badge-workshop.exportStrip') }]}
              onValueChange={next => { setStrip(next); job.setError(undefined); }} />
          </>}
          {kind === 'pdf' && <>
            <div className={s.fieldPair}>
              <ExportSegments label={t('fursona-badge-workshop.exportPaper')} value={print.paper} disabled={job.busy}
                items={[{ value: 'a4', label: 'A4' }, { value: 'letter', label: 'US Letter' }]}
                onValueChange={paper => { setPrint({ ...print, paper }); job.setError(undefined); }} />
              <ExportSegments label={t('fursona-badge-workshop.orientation')} value={print.orientation} disabled={job.busy}
                items={[{ value: 'portrait', label: t('fursona-badge-workshop.portrait') },
                  { value: 'landscape', label: t('fursona-badge-workshop.landscape') }]}
                onValueChange={orientation => { setPrint({ ...print, orientation }); job.setError(undefined); }} />
            </div>
            <NumberStepper label={copiesLabel} value={print.copies} min={1} max={maxPrintCopies} locale={locale} disabled={job.busy}
              decreaseLabel={t('fursona-badge-workshop.decreaseDimension', { label: copiesLabel })}
              increaseLabel={t('fursona-badge-workshop.increaseDimension', { label: copiesLabel })}
              onValueChange={copies => setPrint({ ...print, copies: Math.round(copies) })} />
            {print.side === 'both' && <ExportSegments label={t('fursona-badge-workshop.exportDuplex')} value={print.flip} disabled={job.busy}
              items={[{ value: 'long', label: t('fursona-badge-workshop.exportLongEdge') },
                { value: 'short', label: t('fursona-badge-workshop.exportShortEdge') }]}
              onValueChange={flip => setPrint({ ...print, flip })} />}
            <SwitchField label={t('fursona-badge-workshop.exportCutGuides')} checked={print.guides} disabled={job.busy}
              onCheckedChange={guides => setPrint({ ...print, guides })} />
          </>}
          {(kind === 'badge' || kind === 'lanyard') && <>
            <ExportSegments label={t('fursona-badge-workshop.exportFormat')} value={encoding.format} items={formats}
              disabled={job.busy} onValueChange={format => { setEncoding({ ...encoding, format }); job.setError(undefined); }} />
            {encoding.format !== 'png' && <SliderField label={t('fursona-badge-workshop.exportQuality')} min={1} max={100}
              value={encoding.quality} unit="%" density="compact" disabled={job.busy}
              onValueChange={quality => { setEncoding({ ...encoding, quality }); job.setError(undefined); }} />}
          </>}
          {kind === 'product'
            ? <ExportSegments label={t('fursona-badge-workshop.exportRenderSize')} value={resolution} disabled={job.busy}
              items={productResolutions.map(value => ({ value, label: `${value} px` }))} onValueChange={setResolution} />
            : <ExportSegments label={t('fursona-badge-workshop.exportDensity')} value={ppi} disabled={job.busy}
              items={artworkDensities.map(value => ({ value, label: `${value} PPI` }))}
              onValueChange={next => {
                job.setError(undefined);
                if (kind === 'pdf') setPrint({ ...print, ppi: next }); else setEncoding({ ...encoding, ppi: next });
              }} />}

          <div className={s.exportField} aria-live="polite">
            {(kind === 'badge' || kind === 'pdf') && <p className={s.dimensions}>{mm(surface)} · {pixels(artPixels(surface, ppi))}</p>}
            {kind === 'lanyard' && lanyardSides(ribbon).map(side => {
              const size = lanyardSize(design.lanyard, side, strip);
              return <p key={side} className={s.dimensions}>{ribbonLabels[side]} · {mm(size)} · {pixels(artPixels(size, ppi))}</p>;
            })}
            {kind === 'product' && productSize && <p className={s.dimensions}>PNG · {pixels(productSize)}</p>}
            {pdfPlan && !paperTooSmall && <p className={s.dimensions}>{t('fursona-badge-workshop.exportPrintActual')}</p>}
          </div>
          {paperTooSmall && <InlineAlert tone="danger">{t('fursona-badge-workshop.exportPaperFit')}</InlineAlert>}
          {fileUnavailable && <InlineAlert tone="danger">{t('fursona-badge-workshop.webgl')}</InlineAlert>}
          {job.error && <InlineAlert announce="polite" tone="danger">{job.error}</InlineAlert>}
          <footer className={s.exportActions}>
            {job.busy && <>
              <span className={s.dimensions} role="status">{t('fursona-badge-workshop.exportWorking')}</span>
              <Button onClick={job.invalidate}>{t('fursona-badge-workshop.exportCancel')}</Button>
            </>}
            <Button type="submit" variant="primary" loading={job.busy} disabled={pendingContour || paperTooSmall || fileUnavailable}>
              {t('fursona-badge-workshop.exportDownload')}
            </Button>
          </footer>
        </form>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}
