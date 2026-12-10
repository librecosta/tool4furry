import { ArrowsLeftRightIcon, ImagesIcon, TrashIcon } from '@phosphor-icons/react';
import { lazy, Suspense, useRef, useState } from 'react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import controls from '../../ui/controls.module.scss';
import { validateFiles } from '../../ui/file-constraints';
import { InlineAlert } from '../../ui/InlineAlert';
import { SliderField } from '../../ui/SliderField';
import { Tooltip } from '../../ui/Tooltip';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { ImageThumbnail } from './BadgeImageImport';
import { defaultBadgeBackground, type BadgeSide, type ImageReference } from './badge-document';
import { badgeImageAccept, type BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const CreativeAssetPicker = lazy(() => import('../../ui/creative-assets/CreativeAssetPicker'));

export function BadgeBackgroundSettings({ side, reference: source, opacity, images, changeOpacity, commitOpacity, locale, t }: {
  side: BadgeSide; reference?: ImageReference; opacity: number; images: BadgeImages;
  changeOpacity: (value: number) => void; commitOpacity: () => void; locale: Locale; t: Translate;
}) {
  const [open, setOpen] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const target = [side, 'backgroundImage'] as const;
  const status = images.status[`${side}:backgroundImage`];
  const reference = images.visibleReference(source);
  const name = reference?.id === defaultBadgeBackground.id ? t('ui-creative-assets.title.coral-gradient') : reference?.name;
  const label = t(reference ? 'fursona-badge-workshop.replaceBackground' : 'ui-creative-assets.chooseBackgroundImage');

  return <>
    <div className={reference ? `${s.filename} ${s.compactAsset}` : undefined}>
      {reference && <>
        <ImageThumbnail bitmap={images.bitmap(reference)} />
        <span title={name}>{name}</span>
      </>}
      <Tooltip content={label}>
        <Button ref={trigger} size="compact" variant={reference ? 'ghost' : 'secondary'}
          className={reference ? controls.compactIconButton : undefined}
          aria-label={label} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          {reference ? <ArrowsLeftRightIcon size={18} aria-hidden /> : <><ImagesIcon size={18} aria-hidden />{label}</>}
        </Button>
      </Tooltip>
      {reference && <CanvasToolButton icon={TrashIcon} label={t('fursona-badge-workshop.removeBackground')} onClick={() => {
        setUnsupported(false);
        images.remove(target);
        trigger.current?.focus();
      }} />}
    </div>
    {status === 'reading' && <p className={s.dimensions} role="status">{t('fursona-badge-workshop.reading')}</p>}
    {(unsupported || status === 'imageError') && <InlineAlert tone="danger" announce="polite">
      {t(unsupported ? 'general.unsupportedFileType' : 'fursona-badge-workshop.imageError')}
    </InlineAlert>}
    {reference && <SliderField label={t('fursona-badge-workshop.backgroundOpacity')} unit="%"
      value={opacity} onValueChange={changeOpacity} onValueCommitted={commitOpacity} />}
    {open && <Suspense fallback={null}>
      <CreativeAssetPicker open={open} onOpenChange={setOpen} locale={locale} target="canvas"
        currentId={reference?.creativeId} accept={badgeImageAccept} finalFocus={() => trigger.current}
        onSelect={asset => {
          setUnsupported(false);
          if (asset.id !== reference?.creativeId || status) void images.loadCreativeBackground(side, asset, locale);
        }}
        onImport={file => {
          if (!validateFiles([file], { accept: badgeImageAccept }).accepted.length) {
            setUnsupported(true);
            return;
          }
          setUnsupported(false);
          void images.load(target, file);
        }} />
    </Suspense>}
  </>;
}
