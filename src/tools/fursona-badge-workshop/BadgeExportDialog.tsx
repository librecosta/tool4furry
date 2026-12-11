import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { CheckIcon, DownloadSimpleIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import motion from '../../styles/motion.module.scss';
import { Button, IconButton } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Spinner } from '../../ui/Spinner';
import { fail } from '../general/bounds';
import { useJob } from '../general/use-job';
import { errorText, saveBlob, useBlobUrl } from '../general/ui';
import type { ArtworkSize } from './artwork';
import type { BadgeDocument, WorkshopView } from './badge-document';
import type { ArtworkPreview, ProductPreview } from './badge-export';
import { exportCategories, productPixels, type ArtworkSide, type ExportCategory } from './badge-export-spec';
import type { BadgeHistory } from './badge-history';
import type { ProductCapture } from './BadgePreview';
import type { BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const titleKeys = {
  badge: 'fursona-badge-workshop.exportBadge',
  lanyard: 'fursona-badge-workshop.exportLanyard',
  product: 'fursona-badge-workshop.exportProduct',
} as const;

const allSides = { front: true, back: true, outer: true, inner: true };
type PreviewRequest = { kind: ExportCategory; design: BadgeDocument; viewport?: ArtworkSize };

function ExportImage({ blob, pixels, alt = '', className }: { blob: Blob; pixels: ArtworkSize; alt?: string; className?: string }) {
  const src = useBlobUrl(blob);
  return <img src={src} alt={alt} width={pixels.width} height={pixels.height} className={className} draggable={false} />;
}

export function BadgeExportDialog({ latest, images, view, viewport, capture, fontSource,
  commitPending, locale, t, pendingContour }: {
  latest: RefObject<BadgeHistory>; images: BadgeImages; view: WorkshopView;
  viewport?: ArtworkSize; capture: RefObject<ProductCapture | null>; fontSource: RefObject<HTMLElement | null>;
  commitPending: () => void; locale: Locale; t: Translate; pendingContour: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<PreviewRequest>();
  const [selected, setSelected] = useState(allSides);
  const [stripZoom, setStripZoom] = useState(false);
  const started = useRef<PreviewRequest>(undefined);
  const preview = useJob<ArtworkPreview | ProductPreview>(locale);
  const download = useJob<void>(locale);
  const label = t('fursona-badge-workshop.export');
  const kind = request?.kind ?? 'badge';

  const startPreview = useEffectEvent((next: PreviewRequest) => {
    void preview.run(async signal => {
      if (next.kind === 'product') {
        if (!capture.current || !next.viewport) fail('fursona-badge-workshop.webgl');
        let canvas: HTMLCanvasElement;
        try {
          canvas = await capture.current(productPixels(next.viewport), signal);
        } catch {
          fail('fursona-badge-workshop.exportRenderError');
        }
        try {
          const { prepareProduct } = await import('./badge-export');
          signal.throwIfAborted();
          return await prepareProduct(canvas);
        } finally {
          canvas.width = canvas.height = 0;
        }
      }
      const { prepareArtwork } = await import('./badge-export');
      signal.throwIfAborted();
      const font = fontSource.current ? getComputedStyle(fontSource.current).fontFamily : 'sans-serif';
      return prepareArtwork(next.kind, next.design, images, font, signal);
    });
  });

  useEffect(() => {
    if (!open || !request || preview.busy || started.current === request) return;
    started.current = request;
    startPreview(request);
  }, [open, request, preview.busy]);

  function changeOpen(next: boolean) {
    preview.invalidate();
    download.invalidate();
    if (next) {
      commitPending();
      setRequest({ kind: view === '3d' ? 'product' : view === 'lanyard' ? 'lanyard' : 'badge', design: latest.current.present, viewport });
      setSelected(allSides);
      setStripZoom(false);
    } else {
      setRequest(undefined);
      started.current = undefined;
    }
    setOpen(next);
  }

  function chooseCategory(next: ExportCategory) {
    if (!request || next === kind) return;
    preview.invalidate();
    download.invalidate();
    setRequest({ kind: next, design: request.design, viewport });
  }

  function toggleSide(side: ArtworkSide) {
    setSelected(current => ({ ...current, [side]: !current[side] }));
    download.invalidate();
  }

  const prepared = preview.result;
  const artwork = prepared?.kind !== 'product' ? prepared : undefined;
  const files = prepared?.kind === 'product' ? [prepared.file] :
    artwork?.sides.flatMap(part => 'file' in part && selected[part.side] ? [part.file] : []) ?? [];
  const zip = files.length > 1;
  function save() {
    void download.run(async signal => {
      let file = files[0];
      if (zip && artwork) {
        const { archiveArtwork } = await import('./badge-export');
        signal.throwIfAborted();
        file = await archiveArtwork(artwork.kind, files, signal);
      }
      signal.throwIfAborted();
      if (file) saveBlob(file.blob, file.name);
    });
  }

  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const dimensions = (size: ArtworkSize, unit: string) => `${fmt.format(size.width)} × ${fmt.format(size.height)} ${unit}`;
  const stripLabel = t('fursona-badge-workshop.exportStrip');
  const working = t('fursona-badge-workshop.exportWorking');
  return <Dialog.Root open={open} onOpenChange={changeOpen}>
    <Dialog.Trigger render={<Button variant="primary" size="compact" disabled={pendingContour} />}>
      <DownloadSimpleIcon size={16} aria-hidden />{label}
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className={`${s.exportBackdrop} ${motion.backdrop}`} />
      <Dialog.Popup className={`${s.exportDialog} ${motion.dialog}`} data-category={kind}>
        <header className={s.exportHeader}>
          <Dialog.Title className={s.panelTitle}>{label}</Dialog.Title>
          <Dialog.Close render={<IconButton label={t('general.close')} variant="ghost" size="compact">
            <XIcon size={18} aria-hidden />
          </IconButton>} />
        </header>
        <SegmentedControl label={t('fursona-badge-workshop.exportCategory')} value={kind}
          items={exportCategories.map(value => ({ value, label: t(titleKeys[value]) }))}
          onValueChange={chooseCategory} className={s.exportCategories} density="compact" layout="fill" />
        {preview.error ? <InlineAlert tone="danger" announce="assertive">{preview.error}</InlineAlert>
          : !prepared ? <div className={s.exportLoading} role="status"><Spinner size="compact" />{working}</div>
          : prepared.kind === 'product' ? <div className={s.renderPreview}>
            <ExportImage blob={prepared.file.blob} pixels={prepared.pixels} alt={t(titleKeys.product)} />
          </div>
          : <>
            {prepared.kind === 'lanyard' && <div className={s.stripToolbar}>
              <span>{stripLabel}</span>
              <Button size="compact" variant="ghost" aria-pressed={stripZoom} onClick={() => setStripZoom(value => !value)}>
                <MagnifyingGlassIcon size={16} aria-hidden />{t('fursona-badge-workshop.exportZoom')}
              </Button>
            </div>}
            <div className={prepared.kind === 'lanyard' ? s.stripPreviews : s.badgePreviews}
              role={prepared.kind === 'lanyard' ? 'region' : undefined}
              aria-label={prepared.kind === 'lanyard' ? stripLabel : undefined}
              tabIndex={prepared.kind === 'lanyard' && stripZoom ? 0 : undefined}>
              {prepared.sides.map(part => {
                const name = t(`fursona-badge-workshop.${part.side}`);
                const chosen = selected[part.side];
                return 'file' in part ? <button key={part.side} type="button" className={s.exportChoice} aria-pressed={chosen}
                  style={prepared.kind === 'lanyard' && stripZoom
                    ? { inlineSize: `max(100%, ${4.5 * prepared.pixels.width / prepared.pixels.height + 1}rem)` } : undefined}
                  onClick={() => toggleSide(part.side)}>
                  <span className={s.exportChoiceLabel}><span>{name}</span>
                    <CheckIcon className={s.exportCheck} size={16} aria-hidden />
                  </span>
                  <span className={s.exportImageFrame}>
                    <ExportImage blob={part.file.blob} pixels={prepared.pixels} className={s.artworkImage} />
                  </span>
                </button> : <div key={part.side} className={s.exportSideError}>
                  <span>{name}</span>
                  <InlineAlert tone="danger" announce="assertive">{errorText(part.error, locale)}</InlineAlert>
                </div>;
              })}
            </div>
          </>}
        {download.error && <InlineAlert tone="danger" announce="assertive">{download.error}</InlineAlert>}
        <footer className={s.exportFooter}>
          <div className={s.exportSpecs} aria-live="polite">
            {artwork && <span>{dimensions(artwork.size, 'mm')}</span>}
            {prepared && <span>{dimensions(prepared.pixels, 'px')}</span>}
            {files.length > 0 && <strong>{zip ? 'ZIP' : 'PNG'}</strong>}
          </div>
          <Button variant="primary" size="compact" loading={download.busy} disabled={!files.length}
            onClick={save}>
            <DownloadSimpleIcon size={16} aria-hidden />{t('fursona-badge-workshop.exportDownload')}
          </Button>
        </footer>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}
