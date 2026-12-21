import { ArrowsOutCardinalIcon, ImageSquareIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Button } from '../../ui/Button';
import { NumberStepper } from '../../ui/NumberStepper';
import { SliderField } from '../../ui/SliderField';
import type { Translate } from './AppearancePanel';
import { maxPhotoZoom, type PhotoPlacement } from './settings';
import { StudioChoices } from './StudioChoices';
import type { PhotoInputState } from './use-local-photo';
import s from './studio.module.scss';

export type PhotoControlsProps = PhotoInputState & {
  choose: (opener: HTMLButtonElement) => void;
  placement: PhotoPlacement;
  change: (patch: Partial<PhotoPlacement>) => void;
  reset: () => void;
  dragging: boolean;
  drag: () => void;
  panX: boolean;
  panY: boolean;
};

export function PhotoControls({ t, controls, numberLocale, outer = false, children }: {
  t: Translate; controls: PhotoControlsProps; numberLocale: string; outer?: boolean; children?: ReactNode;
}) {
  const { photo, pending, error, choose, placement, change, reset, dragging, drag, panX, panY } = controls;
  const title = outer
    ? photo ? t("code-image-generator.replaceImage") : t("code-image-generator.chooseBackgroundImage")
    : photo ? t("code-image-generator.replaceWindowImage") : t("code-image-generator.chooseWindowImage");
  const label = outer ? t("code-image-generator.canvasBackgroundImage") : t("code-image-generator.windowBackgroundImage");
  const position = (axis: 'x' | 'y', label: string, available: boolean) =>
    <NumberStepper label={label} decreaseLabel={t("code-image-generator.decrease2") + label} increaseLabel={t("code-image-generator.increase2") + label}
      value={placement[axis]} min={-100} max={100} disabled={!available} locale={numberLocale}
      onValueChange={value => change({ [axis]: value })} />;

  return <div className={s.photoControls} role="group" aria-label={label} data-photo-target={outer ? 'canvas' : 'window'}>
    <Button size="sm" variant="field" onClick={event => choose(event.currentTarget)} aria-haspopup="dialog">
      <ImageSquareIcon size={16} aria-hidden="true" /> {title}
    </Button>
    {pending && <span role="status" className={s.photoMeta}>{t("code-image-generator.readingImage")}</span>}
    {error && <span role="alert" className={s.photoError}>{error}</span>}
    {photo && <>
      <div className={s.photoInfo}>
        {photo.firstFrame && <small role="status">{t("image.firstFrame")}</small>}
        <span className={s.imageName} title={photo.name}>{photo.name}</span>
        <span>{photo.bitmap.width} × {photo.bitmap.height}</span>
      </div>
      <span className={s.photoMeta}>{photo.assetId ? t("code-image-generator.builtInAsset") : t("code-image-generator.localImage")}</span>
      {children}
      <StudioChoices<PhotoPlacement['fit']> label={t("code-image-generator.imageFit")} value={placement.fit}
        options={[[ 'contain', t("code-image-generator.contain")], ['cover', t("code-image-generator.cover")]]} change={fit => change({ fit })} />
      <SliderField label={t("code-image-generator.imageZoom")} value={placement.zoom} min={100} max={maxPhotoZoom} unit="%"
        onValueChange={zoom => change({ zoom })} />
      <div className={s.pair}>
        {position('x', t("code-image-generator.horizontalPosition"), panX)}
        {position('y', t("code-image-generator.verticalPosition"), panY)}
      </div>
      <div className={s.photoActions}>
        <Button size="sm" variant="field" aria-pressed={dragging} onClick={drag} disabled={!dragging && !panX && !panY}>
          <ArrowsOutCardinalIcon size={15} aria-hidden="true" /> {t("code-image-generator.dragOnCanvas")}
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}>{t("code-image-generator.resetFraming")}</Button>
      </div>
    </>}
  </div>;
}
