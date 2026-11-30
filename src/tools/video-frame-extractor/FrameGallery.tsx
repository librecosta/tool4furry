import { translator } from '../../i18n/runtime';
import { useState } from 'react';
import { Checkbox } from '@base-ui/react/checkbox';
import { Popover } from '@base-ui/react/popover';
import { CheckIcon, DownloadSimpleIcon, ImageSquareIcon, TrashIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { FilePreviewDialog } from '../../ui/FilePreviewDialog';
import { SelectField } from '../../ui/SelectField';
import { TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import { ErrorText, errorText, saveBlob, useBlobUrl } from '../general/ui';
import { displayTime, relativeTime, sheetLayout, type SheetSettings } from './core';
import type { GalleryFrame, VideoInfo } from './protocol';
import s from './video.module.scss';

function FrameTile({ frame, time, locale, selected, disabled, toggle, remove, view }: {
  frame: GalleryFrame; time: string; locale: Locale; selected: boolean; disabled: boolean;
  toggle: () => void; remove: () => void; view: () => void;
}) {
  const url = useBlobUrl(frame.thumbnail ?? frame.image);
  const t = translator(locale);
  const download = t("video-frame-extractor.downloadFrame") + ' ' + time;
  const removeLabel = t("video-frame-extractor.deleteFrame") + ' ' + time;
  return <li className={s.tile}>
    <div className={s.thumbnail}>
      <button className={s.tileView} type="button" aria-label={t("video-frame-extractor.viewFrame") + ' ' + time} onClick={view}>
        {url && <img src={url} alt="" loading="lazy" decoding="async" />}
      </button>
      <Checkbox.Root aria-label={t("video-frame-extractor.selectFrame") + ' ' + time} className={s.tileCheck}
        checked={selected} onCheckedChange={toggle} disabled={disabled}>
        <Checkbox.Indicator><CheckIcon weight="bold" size={13} /></Checkbox.Indicator>
      </Checkbox.Root>
    </div>
    <div className={s.tileInfo}>
      <time title={frame.name}>{time}</time>
      <Tooltip content={download}><IconButton label={download} size="sm" variant="ghost" onClick={() => saveBlob(frame.image, frame.name)}>
        <DownloadSimpleIcon size={15} /></IconButton></Tooltip>
      <Tooltip content={removeLabel}><IconButton label={removeLabel} size="sm" variant="ghost" disabled={disabled} onClick={remove}>
        <TrashIcon size={15} /></IconButton></Tooltip>
    </div>
  </li>;
}

export function FrameGallery({ frames, selected, info, locale, disabled, onSelect, onRemove, onClear, onZip, onSheet }: {
  frames: readonly GalleryFrame[]; selected: ReadonlySet<number>; info: VideoInfo; locale: Locale; disabled: boolean;
  onSelect: (set: Set<number>) => void; onRemove: (id: number) => void; onClear: () => void;
  onZip: () => void; onSheet: (settings: SheetSettings) => void;
}) {
  const t = translator(locale);
  const [view, setView] = useState<GalleryFrame>(), [clear, setClear] = useState(false);
  const [sheet, setSheet] = useState(false), [columns, setColumns] = useState('4');
  const [thumbnail, setThumbnail] = useState('320'), [timestamps, setTimestamps] = useState(true);
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const sheetSettings = { columns: Number(columns), thumbnail: Number(thumbnail), timestamps, format };
  const viewUrl = useBlobUrl(view?.image);
  const selectedAll = !!frames.length && selected.size === frames.length;
  let layout: ReturnType<typeof sheetLayout> | undefined, sheetError: string | undefined;
  if (sheet) {
    try { layout = sheetLayout(selected.size, sheetSettings); }
    catch (cause) { sheetError = errorText(cause, locale); }
  }

  return <section className={s.gallery} aria-labelledby="video-gallery">
    <header className={s.galleryHead}>
      <h2 id="video-gallery">{t("video-frame-extractor.frameGallery")}</h2>
      <span className={s.note}>{t("video-frame-extractor.framesSelected", { length: (frames.length), size: (selected.size) })}</span>
      <div className={s.galleryActions}>
        <Button size="sm" variant="ghost" disabled={!frames.length || disabled}
          onClick={() => onSelect(new Set(selectedAll ? [] : frames.map(frame => frame.id)))}>
          {selectedAll ? t("video-frame-extractor.deselectAll") : t("video-frame-extractor.selectAll")}
        </Button>
        <Popover.Root open={sheet} onOpenChange={setSheet}>
          <Popover.Trigger render={<Button size="sm" disabled={!selected.size || disabled} />}>
            {t("video-frame-extractor.contactSheet")}
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner sideOffset={8} collisionPadding={12} className={s.positioner}>
              <Popover.Popup className={s.sheet}>
                <Popover.Title>{t("video-frame-extractor.contactSheetSettings")}</Popover.Title>
                <div className={s.fields}>
                  <TextField label={t("video-frame-extractor.columns")} value={columns} onChange={setColumns} inputMode="numeric" />
                  <TextField label={t("video-frame-extractor.thumbnailWidth")} value={thumbnail} onChange={setThumbnail} inputMode="numeric" />
                </div>
                <SelectField label={t("video-frame-extractor.sheetFormat")} value={format} onValueChange={value => setFormat(value as typeof format)}
                  options={[{ value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' }]} />
                <CheckboxField label={t("video-frame-extractor.showTimestamps")} checked={timestamps} onCheckedChange={setTimestamps} />
                <ErrorText error={sheetError} />
                <Button size="sm" variant="primary" disabled={!layout || disabled}
                  onClick={() => { onSheet(sheetSettings); setSheet(false); }}>
                  {t("video-frame-extractor.downloadContactSheet")}{layout && ' · ' + layout.width + ' × ' + layout.height}
                </Button>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
        <Button size="sm" disabled={!selected.size || disabled} onClick={onZip}>{t("video-frame-extractor.downloadSelectedZip")}</Button>
        <ConfirmDialog open={clear} onOpenChange={setClear} danger popupClassName={s.confirmation}
          title={t("video-frame-extractor.clearTheFrameGallery")}
          description={t("video-frame-extractor.removeAllExtractedImagesFromThisGallery")}
          confirmLabel={t("video-frame-extractor.clear")} cancelLabel={t("video-frame-extractor.cancel")} onConfirm={onClear}
          trigger={<Button size="sm" disabled={!frames.length || disabled}>{t("video-frame-extractor.clearGallery")}</Button>} />
      </div>
    </header>
    {frames.length > 0 ? <ul className={s.tiles}>
      {frames.map(frame => <FrameTile key={frame.id} frame={frame} time={displayTime(relativeTime(frame.timestamp, info.origin), 6)}
        locale={locale} selected={selected.has(frame.id)} disabled={disabled}
        remove={() => onRemove(frame.id)} view={() => setView(frame)} toggle={() => {
          const next = new Set(selected);
          if (next.has(frame.id)) next.delete(frame.id); else next.add(frame.id);
          onSelect(next);
        }} />)}
    </ul> : <div className={s.empty}><ImageSquareIcon size={21} aria-hidden="true" />
      {t("video-frame-extractor.extractedFramesWillAppearHere")}</div>}
    <FilePreviewDialog open={!!view} onOpenChange={open => { if (!open) setView(undefined); }}
      title={view?.name ?? t("video-frame-extractor.framePreview")}
      labels={{ close: t("video-frame-extractor.close"), maximize: t("video-frame-extractor.fullscreen"), restore: t("video-frame-extractor.exitFullscreen") }}>
      {viewUrl && <img className={s.fullFrame} src={viewUrl} alt={view?.name ?? ''} />}
    </FilePreviewDialog>
  </section>;
}
