import { ImagesIcon, MountainsIcon } from '@phosphor-icons/react';
import { lazy, Suspense, useRef, useState, type RefObject } from 'react';
import type { CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { tr } from '../general/ui';
import { halftoneLimits, type HalftoneBody } from './engines/halftone/index';
import type { useQrImageSource } from './engines/halftone/use-image-source';
import { qrImageAccept } from './qr-image';
import styles from './qr-image-controls.module.scss';

const CreativeAssetPicker = lazy(() => import('../../ui/creative-assets/CreativeAssetPicker'));

type Props = {
  locale: Locale;
  body: HalftoneBody;
  source: ReturnType<typeof useQrImageSource>;
  onBody: (body: HalftoneBody) => void;
};

export function QrImageActions({ locale, body, source, onBody, container }: Props & {
  container?: RefObject<HTMLDivElement | null>;
}) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerRequested, setPickerRequested] = useState(false);
  const pickerButton = useRef<HTMLButtonElement>(null);
  const mountainsLabel = t('使用山景', 'Use mountains');
  const assetLabel = t('选择素材', 'Browse creative assets');

  function useMountains() {
    source.setLocalFile(undefined);
    onBody({ ...body, source: { kind: 'mountains' } });
  }

  function selectAsset(asset: CreativeAsset) {
    source.setLocalFile(undefined);
    if (body.source.kind === 'asset' && body.source.id === asset.id && body.source.revision === asset.revision) {
      if (source.status === 'error') source.retry?.();
      return;
    }
    onBody({ ...body, source: { kind: 'asset', id: asset.id, revision: asset.revision } });
  }

  function selectLocal(file: File) {
    source.setLocalFile(file);
    onBody({ ...body, source: { kind: 'local' } });
  }

  return <>
    <IconButton label={mountainsLabel} title={mountainsLabel} variant="ghost"
      disabled={body.source.kind === 'mountains'} onClick={useMountains}>
      <MountainsIcon size={20} aria-hidden />
    </IconButton>
    <IconButton ref={pickerButton} label={assetLabel} title={assetLabel} variant="ghost" onClick={() => {
      setPickerRequested(true);
      setPickerOpen(true);
    }}>
      <ImagesIcon size={20} aria-hidden />
    </IconButton>
    {pickerRequested && <Suspense fallback={null}>
      <CreativeAssetPicker open={pickerOpen} onOpenChange={setPickerOpen} locale={locale} target="canvas" purpose="source"
        container={container?.current} currentId={source.asset?.id} onSelect={selectAsset} onImport={selectLocal}
        accept={qrImageAccept} finalFocus={() => pickerButton.current} />
    </Suspense>}
  </>;
}

export function QrImageSettings({ locale, body, source, onBody }: Props) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const set = <Key extends keyof HalftoneBody,>(key: Key, value: HalftoneBody[Key]) => onBody({ ...body, [key]: value });
  const sliders = [
    { key: 'zoom', label: t('缩放', 'Zoom'), range: halftoneLimits.zoom, unit: '×', step: 0.1 },
    { key: 'x', label: t('水平位置', 'Horizontal position'), range: halftoneLimits.offset, unit: '', step: 0.05 },
    { key: 'y', label: t('垂直位置', 'Vertical position'), range: halftoneLimits.offset, unit: '', step: 0.05 },
    { key: 'brightness', label: t('亮度', 'Brightness'), range: halftoneLimits.tone, unit: '', step: 0.01 },
    { key: 'contrast', label: t('对比度', 'Contrast'), range: halftoneLimits.tone, unit: '', step: 0.01 },
  ] as const;

  return <div className={styles.controls}>
    <div className={styles.source}>
      <span>{t('图像来源', 'Image source')}</span>
      <strong className={styles.sourceName}>{source.name ?? (body.source.kind === 'mountains'
        ? t('内置山景', 'Built-in mountains') : t('未加载图片', 'No image loaded'))}</strong>
      <span role="status">
        {source.status === 'pending' ? t('正在准备图片…', 'Preparing image…')
          : source.status === 'error' ? source.error
            : t('图像已就绪', 'Image ready')}
      </span>
      {source.status === 'error' && source.retry && <Button size="sm" variant="ghost" onClick={source.retry}>
        {t('重试', 'Retry')}
      </Button>}
    </div>
    <SelectField label={t('图片适应', 'Image fit')} value={body.fit} disabled={body.source.kind === 'mountains'}
      hint={body.source.kind === 'mountains' ? t('选择素材或导入图片后可调整适应方式。', 'Choose an asset or import an image to adjust the fit.') : undefined}
      onValueChange={value => {
        if (value === 'cover' || value === 'contain') set('fit', value);
      }}
      options={[
        { value: 'cover', label: t('填满画布', 'Cover') },
        { value: 'contain', label: t('完整显示', 'Contain') },
      ]}
    />
    <div className={styles.sliders}>
      {sliders.map(({ key, label, range, step, unit }) =>
        <SliderField key={key} label={label} value={body[key]} min={range[0]} max={range[1]}
          step={step} unit={unit} onValueChange={value => set(key, value)} />)}
    </div>
  </div>;
}
