import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SliderField } from '../../ui/SliderField';
import { TextAreaField, TextField } from '../../ui/TextField';
import type { BadgeQrs } from './artwork';
import { BadgeColorField } from './BadgeColorField';
import { BadgeCutoutSettings } from './BadgeCutoutSettings';
import { BadgeFaceChoices, BadgeThemeChoices } from './BadgeFaceChoices';
import { BadgeImageImport } from './BadgeImageImport';
import {
  imageComposition, placeBadgeImage, type BadgeColorFieldName, type BadgeFace, type BadgeSide,
  type ImageComposition, type Orientation,
} from './badge-document';
import { faceDefinition } from './badge-template-layout';
import type { BadgeImages } from './use-badge-images';
import type { BadgeCutoutControls } from './use-badge-cutout';
import s from './workshop.module.scss';

const colorLabels = {
  background: 'fursona-badge-workshop.background',
  decoration: 'fursona-badge-workshop.decoration',
  accent: 'fursona-badge-workshop.accent',
  textColor: 'fursona-badge-workshop.textColor',
} as const;

const labels = {
  name: 'fursona-badge-workshop.name', subtitle: 'fursona-badge-workshop.subtitle',
  species: 'fursona-badge-workshop.species', description: 'fursona-badge-workshop.description',
  shortLabel: 'fursona-badge-workshop.shortLabel', qr1: 'fursona-badge-workshop.qrContent', qr2: 'fursona-badge-workshop.qr2Content',
  qr1Title: 'fursona-badge-workshop.qr1Title', qr2Title: 'fursona-badge-workshop.qr2Title', qrNote: 'fursona-badge-workshop.qrNote',
  cardNumber: 'fursona-badge-workshop.cardNumber', social1: 'fursona-badge-workshop.social1', social2: 'fursona-badge-workshop.social2',
} as const;

export function BadgeFaceSettings({ side, face, images, cutout, orientation, hasContour, qrs, edit, commit, locale, t }: {
  side: BadgeSide; face: BadgeFace; images: BadgeImages; orientation: Orientation; hasContour: boolean; qrs: BadgeQrs;
  cutout: BadgeCutoutControls;
  edit: (update: (face: BadgeFace) => BadgeFace, group?: string) => void;
  commit: (group: string) => void;
  locale: string; t: Translate;
}) {
  const { placement, fit, scale } = face.imageComposition;
  const full = placement === 'full';
  const definition = faceDefinition(face, hasContour);
  const composition = (changes: Partial<ImageComposition>, group?: string) =>
    edit(current => ({ ...current, imageComposition: { ...current.imageComposition, ...changes } }), group);
  const color = (field: BadgeColorFieldName) => ({
    t, locale, color: face[field],
    change: (value: string) => edit(current => ({ ...current, [field]: value }), field),
    commit: () => commit(field),
  });

  return (
    <>
      <section className={s.panel} aria-label={t('fursona-badge-workshop.artwork')}>
        <SegmentedControl label={t('fursona-badge-workshop.imagePlacement')} value={placement} layout="fill"
          items={[
            { value: 'character', label: t('fursona-badge-workshop.templateArtwork') },
            { value: 'full', label: t('fursona-badge-workshop.fullArtwork') },
          ]}
          onValueChange={value => edit(current => placeBadgeImage(current, value))} />
        {!full && !hasContour && <BadgeFaceChoices face={face} orientation={orientation} edit={edit} t={t} />}
      </section>
      <section className={s.panel} aria-label={t('fursona-badge-workshop.characterInfo')}>
        {definition.fields.map(field => {
          if (field === 'image') return <div key={field} className={s.imageImport}>
            <BadgeImageImport target={[side, 'image']} reference={face.image} images={images} t={t}
              label={full ? 'fursona-badge-workshop.importFullArt' : definition.imageKind === 'avatar'
                ? 'fursona-badge-workshop.importAvatar' : 'fursona-badge-workshop.importCharacter'} />
            {!full && (face.image || cutout.status) && <BadgeCutoutSettings cutout={cutout} side={side} t={t} locale={locale} />}
            {face.image && <>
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
          </div>;
          if (field === 'logo')
            return <BadgeImageImport key={field} target={[side, 'logo']} reference={face.logo} images={images} t={t} />;
          const input = {
            label: t(field === 'qr1' && definition.fields.includes('qr2') ? 'fursona-badge-workshop.qr1Content' : labels[field]),
            value: face.content[field] ?? '',
            onChange: (value: string) => edit(current => ({ ...current, content: { ...current.content, [field]: value } }), field),
            onBlur: () => commit(field),
          };
          return field === 'description' ? <TextAreaField key={field} rows={2} {...input} />
            : <TextField key={field} {...input}
              error={(field === 'qr1' || field === 'qr2') && qrs[field] === null ? t('fursona-badge-workshop.qrError') : undefined} />;
        })}
      </section>
      <section className={s.panel} aria-label={t('fursona-badge-workshop.appearance')}>
        {!full && <BadgeThemeChoices face={face} colors={definition.colors} edit={edit} t={t} />}
        {definition.colors.map(field => <BadgeColorField key={field} label={t(colorLabels[field])} {...color(field)} />)}
        {definition.backgroundImage &&
          <BadgeImageImport target={[side, 'backgroundImage']} reference={face.backgroundImage} images={images} t={t} />}
      </section>
    </>
  );
}
