import { useId } from 'react';
import type { PlainMessageKey, Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import type { BadgeImageTarget, ImageReference } from './badge-document';
import { badgeImageAccept, imageTargetKey, type BadgeImages } from './use-badge-images';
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
  logo: {
    add: 'fursona-badge-workshop.importLogo',
    replace: 'fursona-badge-workshop.replaceLogo',
    remove: 'fursona-badge-workshop.removeLogo',
  },
  pattern: {
    add: 'fursona-badge-workshop.importPattern',
    replace: 'fursona-badge-workshop.replacePattern',
    remove: 'fursona-badge-workshop.removePattern',
  },
} as const;

export function BadgeImageImport({ target, reference, images, asCharacter, label, t }: {
  target: BadgeImageTarget; reference?: ImageReference; images: BadgeImages; asCharacter?: boolean;
  label?: PlainMessageKey; t: Translate;
}) {
  const id = useId();
  const status = images.status[imageTargetKey(target)];
  const labels = importLabels[target[1]];
  return (
    <div className={s.imageImport}>
      <FileDropzone id={id} appearance="condensed" accept={badgeImageAccept}
        label={t(reference ? labels.replace : label ?? (asCharacter ? 'fursona-badge-workshop.importCharacter' : labels.add))}
        issueMessages={{
          type: t('general.unsupportedFileType'), count: t('general.tooManyFiles'), size: t('general.fileIsTooLarge'),
        }}
        onFilesSelected={([file]) => { if (file) void images.load(target, file, asCharacter); }} />
      {reference && <div className={s.filename}>
        <span title={reference.name}>{reference.name}</span>
        <Button size="compact" variant="ghost" onClick={() => {
          images.remove(target);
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
