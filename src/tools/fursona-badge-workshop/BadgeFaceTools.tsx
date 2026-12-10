import { Popover } from '@base-ui/react/popover';
import { ArrowCounterClockwiseIcon, ImagesIcon, LayoutIcon, PaletteIcon, ScissorsIcon } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import type { Locale } from '../../i18n/locale';
import type { Translate } from '../../i18n/runtime';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { BadgeBackgroundSettings } from './BadgeBackgroundSettings';
import { BadgeColorField } from './BadgeColorField';
import { BadgeCutoutSettings } from './BadgeCutoutSettings';
import { BadgeFaceChoices, BadgeThemeChoices } from './BadgeFaceChoices';
import { BadgeImageImport } from './BadgeImageImport';
import { defaultImageWindow, faceBackgroundReference, faceImageReference, faceImageSlot, imageComposition, type BadgeFace, type BadgeSide,
  type ImageComposition, type Orientation } from './badge-document';
import { faceImagePosition, faceTextColor, type FaceDefinition } from './badge-template-layout';
import type { BadgeCutoutControls } from './use-badge-cutout';
import type { BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const faceTools = [
  { value: 'template', label: 'fursona-badge-workshop.template', icon: LayoutIcon },
  { value: 'assets', label: 'fursona-badge-workshop.imageAssets', icon: ImagesIcon },
  { value: 'appearance', label: 'fursona-badge-workshop.appearance', icon: PaletteIcon },
] as const;

const colorLabels = {
  background: 'fursona-badge-workshop.background',
  decoration: 'fursona-badge-workshop.decoration',
  accent: 'fursona-badge-workshop.accent',
  textColor: 'fursona-badge-workshop.textColor',
} as const;

const imageWindowFields = [
  { field: 'width', label: 'fursona-badge-workshop.imageWindowWidth', min: 60, max: 120 },
  { field: 'height', label: 'fursona-badge-workshop.imageWindowHeight', min: 60, max: 120 },
  { field: 'radius', label: 'fursona-badge-workshop.imageWindowRadius', min: 0, max: 50 },
] as const;

type FaceSettings = {
  side: BadgeSide; face: BadgeFace; definition: FaceDefinition; images: BadgeImages; cutout: BadgeCutoutControls;
  edit: (update: (face: BadgeFace) => BadgeFace, group?: string) => void;
  commit: (group: string) => void;
  locale: Locale; t: Translate;
};

function FaceAssets({ side, face, definition, images, cutout, edit, commit, locale, t }: FaceSettings) {
  const [showCutout, setShowCutout] = useState(() => cutout.failed === side || cutout.status?.side === side);
  const { placement, scale } = face.imageComposition;
  const { fit } = faceImagePosition(face, definition);
  const full = placement === 'full';
  const image = faceImageReference(face);
  const ownCutout = cutout.status?.side === side;
  const cutoutOpen = showCutout || ownCutout;
  const composition = (changes: Partial<ImageComposition>, group?: string) =>
    edit(current => ({ ...current, imageComposition: { ...current.imageComposition, ...changes } }), group);

  return <>
    {definition.fields.includes('image') && <>
      <BadgeImageImport compact target={[side, faceImageSlot(face)]} reference={image} images={images} t={t}
        label={full ? 'fursona-badge-workshop.importFullArt' : 'fursona-badge-workshop.importCharacter'} />
      {images.visibleReference(image) && <>
        <SegmentedControl label={t('fursona-badge-workshop.imageFit')} value={fit} layout="fill" density="compact"
          items={[
            { value: 'contain', label: t('fursona-badge-workshop.contain') },
            { value: 'cover', label: t('fursona-badge-workshop.cover') },
          ]} onValueChange={value => composition({ fit: value })} />
        <SliderField label={t('fursona-badge-workshop.imageScale')} min={25} max={300} unit="%"
          value={Math.round(scale * 100)} onValueChange={value => composition({ scale: value / 100 }, 'scale')}
          onValueCommitted={() => commit('scale')} />
        {definition.imageWindow && imageWindowFields.map(({ field, label, min, max }) =>
          <SliderField key={field} label={t(label)} min={min} max={max} unit="%"
            value={(face.imageWindow ?? defaultImageWindow)[field]}
            onValueChange={value => edit(current => ({ ...current,
              imageWindow: { ...(current.imageWindow ?? defaultImageWindow), [field]: value },
            }), label)} onValueCommitted={() => commit(label)} />)}
        <div className={s.assetActions}>
          <CanvasToolButton label={t('fursona-badge-workshop.resetComposition')} icon={ArrowCounterClockwiseIcon}
            onClick={() => edit(current => ({ ...current, imageComposition: imageComposition(placement),
              imageWindow: definition.imageWindow ? undefined : current.imageWindow,
            }))} />
          {!full && <CanvasToolButton label={t('fursona-badge-workshop.cutoutSettings')} icon={ScissorsIcon}
            pressed={cutoutOpen} disabled={!!cutout.status} onClick={() => setShowCutout(!showCutout)} />}
        </div>
        {!full && cutoutOpen && (!cutout.status || ownCutout) &&
          <BadgeCutoutSettings cutout={cutout} side={side} t={t} locale={locale} />}
      </>}
    </>}
    {definition.fields.includes('logo') &&
      <BadgeImageImport compact target={[side, 'logo']} reference={face.logo} images={images} t={t} />}
  </>;
}

export function BadgeFaceTools({ orientation, hasContour, commitPending, ...settings }: FaceSettings & {
  orientation: Orientation; hasContour: boolean; commitPending: () => void;
}) {
  const { definition, side, face, images, edit, commit, locale, t } = settings;
  const toolbar = useRef<HTMLDivElement>(null);
  const hasAssets = definition.fields.includes('image') || definition.fields.includes('logo');

  return <Popover.Root<(typeof faceTools)[number]> onOpenChange={commitPending}>
    {({ payload: menu }) => <>
      <div ref={toolbar} className={`${s.viewportTools} ${s.shapeTools} ${s.faceToolbar}`} role="group"
        aria-label={t('fursona-badge-workshop.faceSettings')}>
        {faceTools.map(tool => (tool.value !== 'assets' || hasAssets) &&
          <CanvasToolButton key={tool.value} label={t(tool.label)} icon={tool.icon}
            render={button => <Popover.Trigger payload={tool} render={button} />} />)}
      </div>
      <Popover.Portal>
        <Popover.Positioner anchor={toolbar} side="bottom" align="end" sideOffset={8} collisionPadding={12}
          collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'none' }} className={s.positioner}>
          <Popover.Popup className={`${s.shapePopup} ${s.facePopup}`}>
            {menu && <Popover.Title className={s.panelTitle}>{t(menu.label)}</Popover.Title>}
            {menu?.value === 'template' &&
              <BadgeFaceChoices side={side} face={face} orientation={orientation} hasContour={hasContour} edit={edit} t={t} />}
            {menu?.value === 'assets' && hasAssets && <FaceAssets {...settings} />}
            {menu?.value === 'appearance' && <>
              {face.imageComposition.placement !== 'full' &&
                <BadgeThemeChoices face={face} definition={definition} edit={edit} t={t} />}
              {definition.colors.map(field => <BadgeColorField key={field} label={t(colorLabels[field])}
                t={t} locale={locale} color={field === 'textColor' ? faceTextColor(face, definition) : face[field]}
                change={value => edit(current => ({
                  ...current, [definition.poster && field === 'textColor' ? 'posterTextColor' : field]: value,
                }), field)} commit={() => commit(field)} />)}
              {definition.backgroundImage &&
                <BadgeBackgroundSettings side={side} reference={faceBackgroundReference(face, hasContour)} opacity={face.backgroundOpacity ?? 100}
                  images={images} locale={locale} t={t}
                  changeOpacity={value => edit(current => ({ ...current, backgroundOpacity: value }), 'backgroundOpacity')}
                  commitOpacity={() => commit('backgroundOpacity')} />}
            </>}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </>}
  </Popover.Root>;
}
