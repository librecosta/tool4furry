import type { Translate } from '../../i18n/runtime';
import { SliderField } from '../../ui/SliderField';
import { TextAreaField, TextField } from '../../ui/TextField';
import { badgeQrFields, defaultContourQr, type BadgeFace, type BadgeSide } from './badge-document';
import type { BadgeQrs } from './badge-qr';
import { defaultBadgeQr } from './badge-qr-styles';
import type { FaceDefinition } from './badge-template-layout';
import { BadgePositionPad } from './BadgePositionPad';
import { BadgeQrSettings } from './BadgeQrSettings';
import type { BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const labels = {
  name: 'fursona-badge-workshop.name', text1: 'fursona-badge-workshop.text', text2: 'fursona-badge-workshop.text2',
  contourText: 'fursona-badge-workshop.text',
  qr1: 'fursona-badge-workshop.qrContent', qr2: 'fursona-badge-workshop.qr2Content',
  qr1Title: 'fursona-badge-workshop.qr1Title', qr2Title: 'fursona-badge-workshop.qr2Title',
} as const;

export function BadgeFaceSettings({ face, definition, qrs, side, images, edit, commit, locale, t }: {
  face: BadgeFace; definition: FaceDefinition; qrs: BadgeQrs;
  side: BadgeSide; images: BadgeImages;
  edit: (update: (face: BadgeFace) => BadgeFace, group?: string) => void;
  commit: (group: string) => void;
  locale: string; t: Translate;
}) {
  const { fields, textLabels } = definition;
  const hintField = badgeQrFields.find(field => fields.includes(field) && qrs[field]);
  const contourQr = face.contourQr ?? defaultContourQr;
  const editContourQr = (update: Partial<typeof contourQr>, group?: string) =>
    edit(current => ({ ...current, contourQr: { ...(current.contourQr ?? defaultContourQr), ...update } }), group);
  return (
    <aside className={s.settings} aria-label={t('fursona-badge-workshop.characterInfo')}>
      {fields.map(field => {
        if (field === 'image' || field === 'logo') return null;
        const label = field === 'qr1' && fields.includes('qr2') ? 'fursona-badge-workshop.qr1Content'
          : field === 'qr1' || field === 'qr2' ? labels[field]
          : textLabels?.[field] ?? (field === 'text1' && fields.includes('text2') ? 'fursona-badge-workshop.text1' : labels[field]);
        const input = {
          label: t(label),
          value: face.content[field] ?? '',
          onChange: (value: string) => edit(current => ({ ...current, content: { ...current.content, [field]: value } }), field),
          onBlur: () => commit(field),
        };
        if (field === 'qr1' || field === 'qr2') {
          const group = field + 'Appearance';
          const styleLabel = field === 'qr2' ? 'fursona-badge-workshop.qr2Style'
            : fields.includes('qr2') ? 'fursona-badge-workshop.qr1Style' : 'fursona-badge-workshop.qrStyle';
          return <TextField key={field} {...input}
            error={qrs[field] === null ? t('fursona-badge-workshop.qrError') : undefined}
            hint={field === hintField ? t('fursona-badge-workshop.qrScanHint') : undefined}
            labelAction={<BadgeQrSettings label={t(styleLabel)}
              setting={face.qrAppearance?.[field] ?? defaultBadgeQr} side={side} field={field} images={images} locale={locale} t={t}
              change={(update, grouped) => edit(current => ({ ...current, qrAppearance: {
                ...current.qrAppearance, [field]: { ...(current.qrAppearance?.[field] ?? defaultBadgeQr), ...update },
              } }), grouped ? group : undefined)} commit={() => commit(group)}>
              {fields.includes('contourText') && <>
                <SliderField label={t('fursona-badge-workshop.contourQrSize')} min={30} max={100} unit="%"
                  value={contourQr.size} onValueChange={size => editContourQr({ size }, 'contourQrSize')}
                  onValueCommitted={() => commit('contourQrSize')} />
                <BadgePositionPad label={t('fursona-badge-workshop.contourQrPosition')} value={contourQr.position}
                  initial={defaultContourQr.position} change={position => editContourQr({ position })} t={t} />
              </>}
            </BadgeQrSettings>} />;
        }
        return field === 'contourText' || field === 'text1' || field === 'text2' ? <TextAreaField key={field} rows={2} {...input} />
          : <TextField key={field} {...input} />;
      })}
    </aside>
  );
}
