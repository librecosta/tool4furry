import { Popover } from '@base-ui/react/popover';
import { QrCodeIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import type { Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { SwitchField } from '../../ui/SwitchField';
import { Tooltip } from '../../ui/Tooltip';
import { renderStyleThumbnail } from '../qr-code-generator/rendering/artwork';
import { styleRegistry } from '../qr-code-generator/styles/catalog';
import { BadgeColorField } from './BadgeColorField';
import { BadgeImageImport } from './BadgeImageImport';
import type { BadgeQrField, BadgeSide } from './badge-document';
import { badgeQrStyleIds, type BadgeQrAppearance, type BadgeQrStyle } from './badge-qr-styles';
import type { BadgeImages } from './use-badge-images';
import s from './workshop.module.scss';

const thumbnails = new Map<BadgeQrStyle, string>();

function thumbnail(style: BadgeQrStyle) {
  let url = thumbnails.get(style);
  if (!url) {
    const { revision } = styleRegistry[style];
    url = 'data:image/svg+xml,' + encodeURIComponent(renderStyleThumbnail({ id: style, revision }));
    thumbnails.set(style, url);
  }
  return url;
}

export function BadgeQrSettings({ label, setting, side, field, images, change, commit, locale, t, children }: {
  label: string; setting: BadgeQrAppearance; locale: string; t: Translate;
  side: BadgeSide; field: BadgeQrField; images: BadgeImages;
  change: (update: Partial<BadgeQrAppearance>, grouped?: boolean) => void; commit: () => void; children?: ReactNode;
}) {
  const paint = styleRegistry[setting.style].defaults().appearance.body;
  return <Popover.Root>
    <Tooltip content={label}><Popover.Trigger render={<IconButton label={label} size="compact" variant="ghost">
      <QrCodeIcon size={18} aria-hidden />
    </IconButton>} /></Tooltip>
    <Popover.Portal>
      <Popover.Positioner side="bottom" align="end" sideOffset={8} collisionPadding={12} className={s.positioner}>
        <Popover.Popup className={s.shapePopup}>
          <Popover.Title className={s.panelTitle}>{label}</Popover.Title>
          <div className={s.templateChoices} role="group" aria-label={label}>
            {badgeQrStyleIds.map(style => <Button key={style} className={s.artworkChoice} size="compact"
              aria-pressed={setting.style === style} onClick={() => {
                if (setting.style !== style) change({ style });
              }}>
              <span className={s.choiceContent}>
                <span className={s.qrThumbnail}><img src={thumbnail(style)} alt="" width={54} height={54} /></span>
                <span>{t(styleRegistry[style].title)}</span>
              </span>
            </Button>)}
          </div>
          {paint.kind === 'solid' ? <>
            <SwitchField label={t('fursona-badge-workshop.qrFollowText')} checked={setting.followText !== false}
              onCheckedChange={followText => change({ followText })} />
            {setting.followText === false && <BadgeColorField label={t('fursona-badge-workshop.qrInk')}
              color={setting.ink ?? paint.color} change={ink => change({ ink }, true)} commit={commit} locale={locale} t={t} />}
          </> : <>
            <BadgeColorField label={t('qr-code-generator.startColor')} color={setting.from ?? paint.from}
              change={from => change({ from }, true)} commit={commit} locale={locale} t={t} />
            <BadgeColorField label={t('qr-code-generator.endColor')} color={setting.to ?? paint.to}
              change={to => change({ to }, true)} commit={commit} locale={locale} t={t} />
          </>}
          {setting.style === 'c2' && <BadgeImageImport compact target={[side, field]} reference={setting.image}
            images={images} label="fursona-badge-workshop.importQrImage" t={t} />}
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
