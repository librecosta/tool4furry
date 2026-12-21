import { translator } from '../../i18n/runtime';
import { ImagesIcon, TrashIcon } from '@phosphor-icons/react';
import { lazy, Suspense, useRef, useState, type RefObject } from 'react';
import type { CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import { ErrorText } from '../general/ui';
import { defaultQrBackgroundColor, defaultQrPhotoPlacement, qrPhotoMaxZoom, type QrBackground, type QrBackgroundPhoto, type QrPhotoSource } from './background';
import { PresetCarousel } from './QrArtworkControls';
import { QrColorPicker } from './QrColorPicker';
import { QrOptionRow } from './QrOptionRow';
import { qrImageAccept } from './qr-image';
import type { HexColor } from './rendering/paint';
import type { useQrBackground } from './use-qr-background';
import styles from './qr-background-controls.module.scss';

const CreativeAssetPicker = lazy(() => import('../../ui/creative-assets/CreativeAssetPicker'));

const presets = {
  '#FFFFFF': "qr-code-generator.white",
  '#FAF4E8': "qr-code-generator.cream",
  [defaultQrBackgroundColor]: "qr-code-generator.sand",
  '#F4DFAD': "qr-code-generator.honey",
  '#F8DFE6': "qr-code-generator.petal",
  '#EAE5F7': "qr-code-generator.lavender",
  '#E3EDF8': "qr-code-generator.iceBlue",
  '#E2F0E9': "qr-code-generator.mint",
  '#E3EBDC': "qr-code-generator.sage",
  '#46566D': "qr-code-generator.slate",
  '#32283E': "qr-code-generator.plum",
} as const;
type PresetColor = keyof typeof presets;
const colors = Object.keys(presets) as PresetColor[];
const thumbnails = Object.fromEntries(colors.map(color => [
  color,
  'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4.5" y="4.5" width="55" height="55" rx="9" fill="${color}"/></svg>`,
  ),
])) as Record<PresetColor, string>;

export function QrBackgroundControls({ locale, color, onColor, background, onBackground, source, container }: {
  locale: Locale;
  color: HexColor;
  onColor: (color: HexColor) => void;
  background: QrBackground;
  onBackground: (background: QrBackground) => void;
  source: ReturnType<typeof useQrBackground>;
  container?: RefObject<HTMLDivElement | null>;
}) {
  const t = translator(locale);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerRequested, setPickerRequested] = useState(false);
  const pickerButton = useRef<HTMLButtonElement>(null);
  const { base, photo } = background;
  const selected = colors.find(preset => preset === color.toUpperCase());
  const photoLabel = photo ? t("qr-code-generator.replaceImage") : t("qr-code-generator.chooseImage");
  const removeLabel = t("qr-code-generator.removeBackgroundImage");

  function usePhoto(next: QrPhotoSource) {
    onBackground({ ...background, photo: { ...(photo ?? defaultQrPhotoPlacement), source: next } });
  }

  function selectAsset(asset: CreativeAsset) {
    if (photo?.source.kind === 'asset' && photo.source.id === asset.id && photo.source.revision === asset.revision) {
      if (source.status === 'error') source.retry?.();
      return;
    }
    source.clearLocal();
    usePhoto({ kind: 'asset', id: asset.id, revision: asset.revision });
  }

  function setPhotoSettings(settings: Partial<Omit<QrBackgroundPhoto, 'source'>>) {
    if (photo) onBackground({ ...background, photo: { ...photo, ...settings } });
  }

  return <>
    <QrOptionRow label={t("qr-code-generator.backgroundBase")} value={base} options={[
      { value: 'solid', label: t("qr-code-generator.solid") },
      { value: 'transparent', label: t("qr-code-generator.transparent") },
    ]} onValueChange={value => onBackground({ ...background, base: value })} />
    {base === 'solid' && <>
      <PresetCarousel label={t("qr-code-generator.backgroundPresets")} ids={colors} selected={selected}
        images={thumbnails} titleOf={id => t(presets[id])} onSelect={onColor} />
      <QrColorPicker locale={locale} label={t("qr-code-generator.customColor")} value={color} onChange={onColor} />
    </>}
    <div className={styles.photo} data-qr-background-picker-open={pickerOpen || undefined}>
      <div className={styles.photoHeading}>
        <span>{t("qr-code-generator.backgroundImage")}</span>
        <div className={styles.actions}>
          {photo && <IconButton label={removeLabel} title={removeLabel} variant="ghost" size="sm" onClick={() => {
            source.clearLocal();
            onBackground({ ...background, photo: null });
            pickerButton.current?.focus();
          }}><TrashIcon size={17} aria-hidden /></IconButton>}
          <Button ref={pickerButton} variant="ghost" size="sm" aria-haspopup="dialog" onClick={() => {
            setPickerRequested(true);
            setPickerOpen(true);
          }}>
            <ImagesIcon size={18} aria-hidden /> {photoLabel}
          </Button>
        </div>
      </div>
      {source.firstFrame && <small role="status">{t("image.firstFrame")}</small>}
      {source.status === 'loading' && <p className={styles.pending} role="status">{t("qr-code-generator.loadingBackgroundImage")}</p>}
      {source.error && <div className={styles.photoHeading}>
        <ErrorText error={source.error} />
        {source.retry && <Button variant="ghost" size="sm" onClick={source.retry}>{t("qr-code-generator.retry")}</Button>}
      </div>}
      {photo && <>
        <QrOptionRow label={t("qr-code-generator.imageFit")} value={photo.fit} options={[
          { value: 'cover', label: t("qr-code-generator.cover") },
          { value: 'contain', label: t("qr-code-generator.contain") },
        ]} onValueChange={fit => setPhotoSettings({ fit })} />
        <div className={styles.sliders}>
          <SliderField label={t("qr-code-generator.imageOpacity")} value={Math.round(photo.opacity * 100)} unit="%"
            onValueChange={value => setPhotoSettings({ opacity: value / 100 })} />
          <SliderField label={t("qr-code-generator.zoom")} value={photo.zoom} min={1} max={qrPhotoMaxZoom} step={0.1} unit="×"
            onValueChange={zoom => setPhotoSettings({ zoom })} />
          <SliderField label={t("qr-code-generator.horizontalPosition")} value={Math.round(photo.x * 100)} min={-100} max={100} step={5} unit="%"
            onValueChange={value => setPhotoSettings({ x: value / 100 })} />
          <SliderField label={t("qr-code-generator.verticalPosition")} value={Math.round(photo.y * 100)} min={-100} max={100} step={5} unit="%"
            onValueChange={value => setPhotoSettings({ y: value / 100 })} />
        </div>
      </>}
      {pickerRequested && <Suspense fallback={null}>
        <CreativeAssetPicker open={pickerOpen} onOpenChange={setPickerOpen} locale={locale} target="canvas"
          container={container?.current} currentId={photo?.source.kind === 'asset' ? photo.source.id : undefined}
          onSelect={selectAsset} onImport={file => {
            source.selectLocal(file, () => usePhoto({ kind: 'local' }));
          }} accept={qrImageAccept} finalFocus={() => pickerButton.current} />
      </Suspense>}
    </div>
  </>;
}
