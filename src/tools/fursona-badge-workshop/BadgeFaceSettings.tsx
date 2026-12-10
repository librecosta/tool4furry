import type { Translate } from '../../i18n/runtime';
import { TextAreaField, TextField } from '../../ui/TextField';
import type { BadgeQrs } from './artwork';
import type { BadgeFace } from './badge-document';
import type { FaceDefinition } from './badge-template-layout';
import s from './workshop.module.scss';

const labels = {
  name: 'fursona-badge-workshop.name', subtitle: 'fursona-badge-workshop.subtitle',
  species: 'fursona-badge-workshop.species', description: 'fursona-badge-workshop.description',
  shortLabel: 'fursona-badge-workshop.shortLabel', qr1: 'fursona-badge-workshop.qrContent', qr2: 'fursona-badge-workshop.qr2Content',
  qr1Title: 'fursona-badge-workshop.qr1Title', qr2Title: 'fursona-badge-workshop.qr2Title', qrNote: 'fursona-badge-workshop.qrNote',
  cardNumber: 'fursona-badge-workshop.cardNumber', social1: 'fursona-badge-workshop.social1', social2: 'fursona-badge-workshop.social2',
} as const;

export function BadgeFaceSettings({ face, fields, qrs, edit, commit, t }: {
  face: BadgeFace; fields: FaceDefinition['fields']; qrs: BadgeQrs;
  edit: (update: (face: BadgeFace) => BadgeFace, group?: string) => void;
  commit: (group: string) => void;
  t: Translate;
}) {
  return (
    <aside className={s.settings} aria-label={t('fursona-badge-workshop.characterInfo')}>
      {fields.map(field => {
        if (field === 'image' || field === 'logo') return null;
        const input = {
          label: t(field === 'qr1' && fields.includes('qr2') ? 'fursona-badge-workshop.qr1Content' : labels[field]),
          value: face.content[field] ?? '',
          onChange: (value: string) => edit(current => ({ ...current, content: { ...current.content, [field]: value } }), field),
          onBlur: () => commit(field),
        };
        return field === 'description' ? <TextAreaField key={field} rows={2} {...input} />
          : <TextField key={field} {...input}
            error={(field === 'qr1' || field === 'qr2') && qrs[field] === null ? t('fursona-badge-workshop.qrError') : undefined} />;
      })}
    </aside>
  );
}
