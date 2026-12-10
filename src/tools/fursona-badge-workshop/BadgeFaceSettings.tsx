import { useId } from 'react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { TextAreaField, TextField } from '../../ui/TextField';
import { BadgeColorField } from './BadgeColorField';
import { BadgeFaceChoices } from './BadgeFaceChoices';
import {
  badgeColorFields, imageComposition, placeBadgeImage, type BadgeColorFieldName, type BadgeFace, type BadgeInfo,
  type BadgeSide, type ImageComposition, type ImageSlot, type Orientation,
} from './badge-document';
import { badgeImageAccept, type BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const importLabels = {
  image: {
    add: 'fursona-badge-workshop.importImage',
    replace: 'fursona-badge-workshop.replaceImage',
    remove: 'fursona-badge-workshop.removeImage',
  },
  backgroundImage: {
    add: 'fursona-badge-workshop.importBackground',
    replace: 'fursona-badge-workshop.replaceBackground',
    remove: 'fursona-badge-workshop.removeBackground',
  },
} as const;
const colorLabels = {
  background: 'fursona-badge-workshop.background',
  decoration: 'fursona-badge-workshop.decoration',
  accent: 'fursona-badge-workshop.accent',
  textColor: 'fursona-badge-workshop.textColor',
} as const;

function ImageImport({ side, face, slot, images, t }: {
  side: BadgeSide; face: BadgeFace; slot: ImageSlot; images: BadgeImages; t: Translate;
}) {
  const id = useId();
  const reference = face[slot];
  const status = images.status[`${side}:${slot}`];
  const labels = importLabels[slot];
  return (
    <div className={s.imageImport}>
      <FileDropzone id={id} appearance="condensed" accept={badgeImageAccept}
        label={t(reference ? labels.replace : labels.add)}
        issueMessages={{
          type: t('general.unsupportedFileType'), count: t('general.tooManyFiles'), size: t('general.fileIsTooLarge'),
        }}
        onFilesSelected={([file]) => { if (file) void images.load(side, slot, file); }} />
      {reference && <div className={s.filename}>
        <span title={reference.name}>{reference.name}</span>
        <Button size="compact" variant="ghost" onClick={() => {
          images.remove(side, slot);
          document.getElementById(`${id}-button`)?.focus();
        }}>
          {t(labels.remove)}
        </Button>
      </div>}
      {status === 'reading' && <p className={s.dimensions} role="status">{t('fursona-badge-workshop.reading')}</p>}
      {status === 'imageError' && <InlineAlert tone="danger" announce="polite">
        {t('fursona-badge-workshop.imageError')}
      </InlineAlert>}
    </div>
  );
}

export function BadgeFaceSettings({ side, face, images, orientation, qrError, edit, commit, locale, t }: {
  side: BadgeSide; face: BadgeFace; images: BadgeImages; orientation: Orientation; qrError: boolean;
  edit: (update: (face: BadgeFace) => BadgeFace, group?: string) => void;
  commit: (group: string) => void;
  locale: string; t: Translate;
}) {
  const { placement, fit, scale } = face.imageComposition;
  const showInfo = !face.image || placement === 'character';
  const composition = (changes: Partial<ImageComposition>, group?: string) =>
    edit(current => ({ ...current, imageComposition: { ...current.imageComposition, ...changes } }), group);
  const info = (field: keyof BadgeInfo) => ({
    value: face.info[field],
    onChange: (value: string) => edit(current => ({ ...current, info: { ...current.info, [field]: value } }), field),
    onBlur: () => commit(field),
  });
  const color = (field: BadgeColorFieldName) => ({
    t, locale, color: face[field],
    change: (value: string) => edit(current => ({ ...current, [field]: value }), field),
    commit: () => commit(field),
  });
  return (
    <>
      <BadgeFaceChoices face={face} orientation={orientation} edit={edit} t={t} />
      <section className={s.panel} aria-label={t('fursona-badge-workshop.artwork')}>
        <ImageImport side={side} face={face} slot="image" images={images} t={t} />
        {face.image && <>
          <SegmentedControl label={t('fursona-badge-workshop.imagePlacement')} value={placement} layout="fill"
            items={[
              { value: 'character', label: t('fursona-badge-workshop.characterImage') },
              { value: 'full', label: t('fursona-badge-workshop.fullArtwork') },
            ]}
            onValueChange={value => edit(current => placeBadgeImage(current, value))} />
          <SegmentedControl label={t('fursona-badge-workshop.imageFit')} value={fit} layout="fill"
            items={[
              { value: 'contain', label: t('fursona-badge-workshop.contain') },
              { value: 'cover', label: t('fursona-badge-workshop.cover') },
            ]} onValueChange={value => composition({ fit: value })} />
          <SliderField label={t('fursona-badge-workshop.imageScale')} min={25} max={300} unit="%"
            value={Math.round(scale * 100)} onValueChange={value => composition({ scale: value / 100 }, 'scale')}
            onValueCommitted={() => commit('scale')} />
          <Button variant="secondary" size="compact" onClick={() => composition(imageComposition(placement))}>
            {t('fursona-badge-workshop.resetComposition')}
          </Button>
        </>}
      </section>
      {showInfo && <section className={s.panel} aria-label={t('fursona-badge-workshop.characterInfo')}>
        <TextField label={t('fursona-badge-workshop.name')} {...info('name')} />
        <div className={s.fieldPair}>
          <TextField label={t('fursona-badge-workshop.species')} {...info('species')} />
          <TextField label={t('fursona-badge-workshop.pronouns')} {...info('pronouns')} />
        </div>
        <TextAreaField label={t('fursona-badge-workshop.description')} rows={2} {...info('description')} />
        <TextField label={t('fursona-badge-workshop.social')} {...info('social')} />
        <TextField label={t('fursona-badge-workshop.qrLink')} inputMode="url" {...info('qrLink')}
          error={qrError ? t('fursona-badge-workshop.qrError') : undefined} />
      </section>}
      <section className={s.panel} aria-label={t('fursona-badge-workshop.appearance')}>
        {badgeColorFields.map(field =>
          <BadgeColorField key={field} label={t(colorLabels[field])} {...color(field)} />)}
        <ImageImport side={side} face={face} slot="backgroundImage" images={images} t={t} />
      </section>
    </>
  );
}
