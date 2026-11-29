import { FolderOpenIcon, ImagesIcon, MountainsIcon } from '@phosphor-icons/react';
import { lazy, Suspense, useRef, useState } from 'react';
import type { CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { tr } from '../general/ui';
import { halftoneLimits, type HalftoneBody } from './engines/halftone/index';
import { useQrImageSource } from './engines/halftone/use-image-source';
import { qrImageAccept } from './qr-image';
import styles from './qr-image-controls.module.scss';

export { useQrImageSource } from './engines/halftone/use-image-source';

const CreativeAssetPicker = lazy(() => import('../../ui/creative-assets/CreativeAssetPicker'));

type Props = {
  locale: Locale;
  body: HalftoneBody;
  source: ReturnType<typeof useQrImageSource>;
  onBody: (body: HalftoneBody) => void;
};

export function QrImageControls({ locale, body, source, onBody }: Props) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerRequested, setPickerRequested] = useState(false);
  const pickerButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const set = <Key extends keyof HalftoneBody,>(key: Key, value: HalftoneBody[Key]) => onBody({ ...body, [key]: value });

  function useMountains() {
    source.setLocalFile(undefined);
    set('source', { kind: 'mountains' });
  }

  function selectAsset(asset: CreativeAsset) {
    source.setLocalFile(undefined);
    if (body.source.kind === 'asset' && body.source.id === asset.id && body.source.revision === asset.revision) {
      if (source.status === 'error') source.retry?.();
      return;
    }
    set('source', { kind: 'asset', id: asset.id, revision: asset.revision });
  }

  function selectLocal(file: File) {
    source.setLocalFile(file);
    set('source', { kind: 'local' });
  }

  const sliders = [
    { key: 'zoom', label: t('缩放', 'Zoom'), range: halftoneLimits.zoom, unit: '×', step: 0.1 },
    { key: 'x', label: t('水平位置', 'Horizontal position'), range: halftoneLimits.offset, unit: '', step: 0.05 },
    { key: 'y', label: t('垂直位置', 'Vertical position'), range: halftoneLimits.offset, unit: '', step: 0.05 },
    { key: 'brightness', label: t('亮度', 'Brightness'), range: halftoneLimits.tone, unit: '', step: 0.05 },
    { key: 'contrast', label: t('对比度', 'Contrast'), range: halftoneLimits.tone, unit: '', step: 0.05 },
  ] as const;

  return <div className={styles.controls}>
    <div className={styles.source}>
      <span>{t('图像来源', 'Image source')}</span>
      <strong className={styles.sourceName}>{source.name ?? (body.source.kind === 'mountains'
        ? t('内置山景', 'Built-in mountains') : t('未加载图片', 'No image loaded'))}</strong>
    </div>
    <div className={styles.actions}>
      {body.source.kind !== 'mountains' && <Button size="sm" variant="ghost" onClick={useMountains}>
        <MountainsIcon size={16} aria-hidden /> {t('使用山景', 'Use mountains')}
      </Button>}
      <Button ref={pickerButton} size="sm" variant="ghost" onClick={() => {
        setPickerRequested(true);
        setPickerOpen(true);
      }}>
        <ImagesIcon size={16} aria-hidden /> {t('选择素材', 'Browse creative assets')}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => input.current?.click()}>
        <FolderOpenIcon size={16} aria-hidden /> {t('导入图片', 'Import image')}
      </Button>
      <input ref={input} type="file" hidden accept={qrImageAccept} aria-label={t('导入半调图像文件', 'Import a halftone image file')} onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (file) selectLocal(file);
      }} />
      {source.status === 'error' && source.retry && <Button size="sm" variant="ghost" onClick={source.retry}>
        {t('重试', 'Retry')}
      </Button>}
    </div>
    {body.source.kind !== 'mountains' && <SelectField
      label={t('图片适应', 'Image fit')} value={body.fit} onValueChange={value => {
        if (value === 'cover' || value === 'contain') set('fit', value);
      }}
      options={[
        { value: 'cover', label: t('填满画布', 'Cover') },
        { value: 'contain', label: t('完整显示', 'Contain') },
      ]}
    />}
    <div className={styles.sliders}>
      {sliders.map(({ key, label, range, step, unit }) =>
        <SliderField key={key} label={label} value={body[key]} min={range[0]} max={range[1]}
          step={step} unit={unit} onValueChange={value => set(key, value)} />)}
    </div>
    <details className={styles.experimental}>
      <summary>{t('实验性功能区半调', 'Experimental functional halftone')}</summary>
      <div className={styles.options}>
        <CheckboxField label={t('融合时序图案', 'Blend timing patterns')} checked={body.timing} onCheckedChange={value => set('timing', value)} />
        <CheckboxField label={t('融合校正图案', 'Blend alignment patterns')} checked={body.alignment} onCheckedChange={value => set('alignment', value)} />
      </div>
    </details>
    {pickerRequested && <Suspense fallback={null}>
      <CreativeAssetPicker open={pickerOpen} onOpenChange={setPickerOpen} locale={locale} target="canvas" purpose="source"
        currentId={source.asset?.id} onSelect={selectAsset} onImport={selectLocal}
        accept={qrImageAccept} finalFocus={() => pickerButton.current} />
    </Suspense>}
  </div>;
}
