import { translator } from '../../i18n/runtime';
import { ImagesIcon, MountainsIcon } from '@phosphor-icons/react';
import { lazy, Suspense, useRef, useState, type RefObject } from 'react';
import type { CreativeAsset } from '../../assets/creative';
import type { Locale } from '../../i18n/locale';
import { Button, IconButton } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { ErrorText } from '../general/ui';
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
  const t = translator(locale);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerRequested, setPickerRequested] = useState(false);
  const pickerButton = useRef<HTMLButtonElement>(null);
  const mountainsLabel = t("qr-code-generator.useMountains");
  const assetLabel = t("qr-code-generator.browseCreativeAssets");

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
    source.setLocalFile(file, () => onBody({ ...body, source: { kind: 'local' } }));
  }

  return <>
    {source.firstFrame && <small role="status">{t("image.firstFrame")}</small>}
    <IconButton size="compact" label={mountainsLabel} title={mountainsLabel} variant="ghost"
      disabled={body.source.kind === 'mountains'} onClick={useMountains}>
      <MountainsIcon size={20} aria-hidden />
    </IconButton>
    <IconButton size="compact" ref={pickerButton} label={assetLabel} title={assetLabel} variant="ghost" onClick={() => {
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
  const t = translator(locale);
  const set = <Key extends keyof HalftoneBody,>(key: Key, value: HalftoneBody[Key]) => onBody({ ...body, [key]: value });
  const sliders = [
    { key: 'zoom', label: t("qr-code-generator.zoom"), range: halftoneLimits.zoom, unit: '×', step: 0.1 },
    { key: 'x', label: t("qr-code-generator.horizontalPosition"), range: halftoneLimits.offset, unit: '', step: 0.05 },
    { key: 'y', label: t("qr-code-generator.verticalPosition"), range: halftoneLimits.offset, unit: '', step: 0.05 },
    { key: 'brightness', label: t("qr-code-generator.brightness"), range: halftoneLimits.tone, unit: '', step: 0.01 },
    { key: 'contrast', label: t("qr-code-generator.contrast"), range: halftoneLimits.tone, unit: '', step: 0.01 },
  ] as const;

  return <div className={styles.controls}>
    {source.error && <div className={styles.sourceError}>
      <ErrorText error={source.error} />
      {source.retry && <Button size="sm" variant="ghost" onClick={source.retry}>{t("qr-code-generator.retry")}</Button>}
    </div>}
    <SelectField label={t("qr-code-generator.imageFit")} value={body.fit} disabled={body.source.kind === 'mountains'}
      hint={body.source.kind === 'mountains' ? t("qr-code-generator.chooseAnAssetOrImportAnImage") : undefined}
      onValueChange={value => {
        if (value === 'cover' || value === 'contain') set('fit', value);
      }}
      options={[
        { value: 'cover', label: t("qr-code-generator.cover") },
        { value: 'contain', label: t("qr-code-generator.contain") },
      ]}
    />
    <div className={styles.sliders}>
      {sliders.map(({ key, label, range, step, unit }) =>
        <SliderField key={key} label={label} value={body[key]} min={range[0]} max={range[1]}
          step={step} unit={unit} onValueChange={value => set(key, value)} />)}
    </div>
  </div>;
}
