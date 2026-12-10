import { ArrowsLeftRightIcon, TrashIcon } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import type { PlainMessageKey, Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { FileDropzone } from '../../ui/FileDropzone';
import { validateFiles } from '../../ui/file-constraints';
import { InlineAlert } from '../../ui/InlineAlert';
import { CanvasToolButton } from '../image/CanvasToolButton';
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

function ImageThumbnail({ bitmap }: { bitmap?: ImageBitmap }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = 64;
  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, size, size);
    if (!bitmap) return;
    const scale = size / Math.max(bitmap.width, bitmap.height);
    const width = bitmap.width * scale;
    const height = bitmap.height * scale;
    context.drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height);
  }, [bitmap]);
  return <canvas className={s.assetThumbnail} ref={canvas} width={size} height={size} aria-hidden="true" />;
}

export function BadgeImageImport({ target, reference, images, asCharacter, compact, label, t }: {
  target: BadgeImageTarget; reference?: ImageReference; images: BadgeImages; asCharacter?: boolean;
  compact?: boolean; label?: PlainMessageKey; t: Translate;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const focusAfterRemoval = useRef(false);
  const [rejectedName, setRejectedName] = useState<string>();
  const status = images.status[imageTargetKey(target)];
  const labels = importLabels[target[1]];
  const remove = () => {
    focusAfterRemoval.current = true;
    setRejectedName(undefined);
    images.remove(target);
  };
  useEffect(() => {
    if (reference || !focusAfterRemoval.current) return;
    focusAfterRemoval.current = false;
    document.getElementById(`${id}-button`)?.focus();
  }, [id, reference]);

  return (
    <div className={s.imageImport}>
      {compact && reference ? <div className={`${s.filename} ${s.compactAsset}`}>
        <ImageThumbnail bitmap={images.bitmap(reference)} />
        <span title={reference.name}>{reference.name}</span>
        <input ref={input} type="file" hidden accept={badgeImageAccept} aria-label={t(labels.replace)}
          onChange={event => {
            const field = event.currentTarget;
            const file = field.files?.[0];
            field.value = '';
            if (!file) return;
            if (!validateFiles([file], { accept: badgeImageAccept }).accepted.length) {
              setRejectedName(file.name);
              return;
            }
            setRejectedName(undefined);
            void images.load(target, file, asCharacter);
          }} />
        <CanvasToolButton label={t(labels.replace)} icon={ArrowsLeftRightIcon} onClick={() => input.current?.click()} />
        <CanvasToolButton label={t(labels.remove)} icon={TrashIcon} onClick={remove} />
      </div> : <FileDropzone id={id} appearance="condensed" accept={badgeImageAccept}
        label={t(reference ? labels.replace : label ?? (asCharacter ? 'fursona-badge-workshop.importCharacter' : labels.add))}
        issueMessages={{
          type: t('general.unsupportedFileType'), count: t('general.tooManyFiles'), size: t('general.fileIsTooLarge'),
        }}
        onFilesSelected={([file]) => { if (file) void images.load(target, file, asCharacter); }} />}
      {!compact && reference && <div className={s.filename}>
        <span title={reference.name}>{reference.name}</span>
        <Button size="compact" variant="ghost" onClick={remove}>
          {t(labels.remove)}
        </Button>
      </div>}
      {compact && reference && rejectedName && <InlineAlert tone="danger" announce="polite">
        {rejectedName}: {t('general.unsupportedFileType')}
      </InlineAlert>}
      {status === 'reading' && <p className={s.dimensions} role="status">{t('fursona-badge-workshop.reading')}</p>}
      {status === 'imageError' && <InlineAlert tone="danger" announce="polite">
        {t('fursona-badge-workshop.imageError')}
      </InlineAlert>}
    </div>
  );
}
