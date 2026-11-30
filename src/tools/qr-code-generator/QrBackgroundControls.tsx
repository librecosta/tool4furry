import { ImagesIcon, TrashIcon } from '@phosphor-icons/react';
import { lazy, Suspense, useRef, useState, type RefObject } from 'react';
import type { CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import { ErrorText, tr } from '../general/ui';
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
  '#FFFFFF': { zh: '纯白', en: 'White' },
  '#FAF4E8': { zh: '奶油', en: 'Cream' },
  [defaultQrBackgroundColor]: { zh: '浅沙', en: 'Sand' },
  '#F4DFAD': { zh: '蜂蜜', en: 'Honey' },
  '#F8DFE6': { zh: '花瓣粉', en: 'Petal' },
  '#EAE5F7': { zh: '薰衣草', en: 'Lavender' },
  '#E3EDF8': { zh: '冰蓝', en: 'Ice blue' },
  '#E2F0E9': { zh: '薄荷', en: 'Mint' },
  '#E3EBDC': { zh: '鼠尾草', en: 'Sage' },
  '#46566D': { zh: '岩蓝', en: 'Slate' },
  '#32283E': { zh: '深梅紫', en: 'Plum' },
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
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerRequested, setPickerRequested] = useState(false);
  const pickerButton = useRef<HTMLButtonElement>(null);
  const { base, photo } = background;
  const selected = colors.find(preset => preset === color.toUpperCase());
  const photoLabel = photo ? t('更换图片', 'Replace image') : t('选择图片', 'Choose image');
  const removeLabel = t('移除背景图片', 'Remove background image');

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
    <QrOptionRow label={t('背景底色', 'Background base')} value={base} options={[
      { value: 'solid', label: t('纯色', 'Solid') },
      { value: 'transparent', label: t('透明', 'Transparent') },
    ]} onValueChange={value => onBackground({ ...background, base: value })} />
    {base === 'solid' && <>
      <PresetCarousel label={t('背景色预设', 'Background presets')} ids={colors} selected={selected}
        images={thumbnails} titleOf={id => presets[id][locale]} onSelect={onColor} />
      <QrColorPicker locale={locale} label={t('自定义颜色', 'Custom color')} value={color} onChange={onColor} />
    </>}
    <div className={styles.photo} data-qr-background-picker-open={pickerOpen || undefined}>
      <div className={styles.photoHeading}>
        <span>{t('背景图片', 'Background image')}</span>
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
      {source.status === 'loading' && <p className={styles.pending} role="status">{t('正在加载背景图片…', 'Loading background image…')}</p>}
      {source.status === 'error' && <div className={styles.photoHeading}>
        <ErrorText error={source.error} />
        {source.retry && <Button variant="ghost" size="sm" onClick={source.retry}>{t('重试', 'Retry')}</Button>}
      </div>}
      {photo && <>
        <QrOptionRow label={t('图片适应', 'Image fit')} value={photo.fit} options={[
          { value: 'cover', label: t('填满画布', 'Cover') },
          { value: 'contain', label: t('完整显示', 'Contain') },
        ]} onValueChange={fit => setPhotoSettings({ fit })} />
        <div className={styles.sliders}>
          <SliderField label={t('图片不透明度', 'Image opacity')} value={Math.round(photo.opacity * 100)} unit="%"
            onValueChange={value => setPhotoSettings({ opacity: value / 100 })} />
          <SliderField label={t('缩放', 'Zoom')} value={photo.zoom} min={1} max={qrPhotoMaxZoom} step={0.1} unit="×"
            onValueChange={zoom => setPhotoSettings({ zoom })} />
          <SliderField label={t('水平位置', 'Horizontal position')} value={Math.round(photo.x * 100)} min={-100} max={100} step={5} unit="%"
            onValueChange={value => setPhotoSettings({ x: value / 100 })} />
          <SliderField label={t('垂直位置', 'Vertical position')} value={Math.round(photo.y * 100)} min={-100} max={100} step={5} unit="%"
            onValueChange={value => setPhotoSettings({ y: value / 100 })} />
        </div>
      </>}
      {pickerRequested && <Suspense fallback={null}>
        <CreativeAssetPicker open={pickerOpen} onOpenChange={setPickerOpen} locale={locale} target="canvas"
          container={container?.current} currentId={photo?.source.kind === 'asset' ? photo.source.id : undefined}
          onSelect={selectAsset} onImport={file => {
            source.selectLocal(file);
            usePhoto({ kind: 'local' });
          }} accept={qrImageAccept} finalFocus={() => pickerButton.current} />
      </Suspense>}
    </div>
  </>;
}
