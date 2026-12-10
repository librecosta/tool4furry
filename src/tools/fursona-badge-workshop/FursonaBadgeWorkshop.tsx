import { useId, useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { translator } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import { FileDropzone } from '../../ui/FileDropzone';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SwitchField } from '../../ui/SwitchField';
import { TextAreaField, TextField } from '../../ui/TextField';
import { normalizeHex } from '../image/color';
import type { ToolProps } from '../types';
import {
  badgePhysical, badgeSizes, initialBadge, type BadgeDocument, type BadgeFace, type BadgeSide,
  type BadgeSize, type Finish, type ImageReference, type Orientation,
} from './badge-document';
import { BadgePreview } from './BadgePreview';
import { badgeImageAccept, useBadgeImages } from './use-badge-images';
import threeLicense from './three.NOTICE.txt?url&no-inline';
import s from './workshop.module.scss';

const sides = ['front', 'back'] as const;
const sizes = Object.keys(badgeSizes) as BadgeSize[];
const orientationLabels = {
  portrait: 'fursona-badge-workshop.portrait', landscape: 'fursona-badge-workshop.landscape',
} as const;
const sizeLabels = {
  standard: 'fursona-badge-workshop.standard', art: 'fursona-badge-workshop.art', large: 'fursona-badge-workshop.large',
} as const;
const finishLabels = {
  glossy: 'fursona-badge-workshop.glossy', matte: 'fursona-badge-workshop.matte',
} as const;

function ColorField({ label, hexLabel, color, onChange, locale }: {
  label: string; hexLabel: string; color: string; onChange: (color: string) => void; locale: string;
}) {
  const [draft, setDraft] = useState<string>();
  return (
    <div className={s.colorField}>
      <span>{label}</span>
      <Popover.Root onOpenChange={open => { if (!open) setDraft(undefined); }}>
        <Popover.Trigger render={
          <Button variant="secondary" size="compact" aria-label={label}>
            <span className={s.swatch} style={{ backgroundColor: color }} aria-hidden="true" />
            <span className={s.hex}>{color.toUpperCase()}</span>
          </Button>
        } />
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" className={s.positioner}>
            <Popover.Popup className={s.colorPopup}>
              <HexColorPicker label={label} color={color} lang={locale} onChange={next => {
                setDraft(undefined);
                onChange(next);
              }} />
              <TextField label={hexLabel} value={draft ?? color.toUpperCase()} onChange={next => {
                setDraft(next);
                const valid = normalizeHex(next);
                if (valid) onChange(valid);
              }} onBlur={() => setDraft(undefined)} spellCheck={false} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}

export default function FursonaBadgeWorkshop({ locale }: ToolProps) {
  const t = translator(locale);
  const [design, setDesign] = useState(initialBadge);
  const [side, setSide] = useState<BadgeSide>('front');
  const imageInput = useId();
  const { physical, finish, lanyard } = design;
  const face = design[side];
  const images = useBadgeImages((target: BadgeSide, image?: ImageReference) => {
    setDesign(current => ({ ...current, [target]: { ...current[target], image } }));
  });
  const imageStatus = images.status[side];
  const updateFace = (changes: Partial<BadgeFace>) => {
    setDesign(current => ({ ...current, [side]: { ...current[side], ...changes } }));
  };
  const updateLanyard = (changes: Partial<BadgeDocument['lanyard']>) => {
    setDesign(current => ({ ...current, lanyard: { ...current.lanyard, ...changes } }));
  };
  const setOrientation = (orientation: Orientation) => {
    setDesign(current => current.physical.orientation === orientation ? current :
      { ...current, physical: badgePhysical(current.physical.preset, orientation) });
  };
  const setSize = (size: BadgeSize) => {
    setDesign(current => current.physical.preset === size ? current :
      { ...current, physical: badgePhysical(size, current.physical.orientation) });
  };
  const setFinish = (finish: Finish) => setDesign(current => ({ ...current, finish }));
  const dimensions = new Intl.NumberFormat(locale);
  const colorProps = { locale, hexLabel: t('fursona-badge-workshop.hex') };

  return (
    <section className={s.workshop} aria-label={t('general.toolWorkspace')} data-three-license={threeLicense}>
      <BadgePreview design={design} frontImage={images.bitmap('front', design.front.image)}
        backImage={images.bitmap('back', design.back.image)} t={t} />

      <div className={s.settings}>
        <section className={s.panel} aria-labelledby="badge-shape">
          <h2 id="badge-shape">{t('fursona-badge-workshop.badge')}</h2>
          <SegmentedControl label={t('fursona-badge-workshop.orientation')} value={physical.orientation}
            layout="fill" items={(Object.keys(orientationLabels) as Orientation[]).map(value => ({ value, label: t(orientationLabels[value]) }))}
            onValueChange={setOrientation} />
          <SegmentedControl label={t('fursona-badge-workshop.size')} value={physical.preset}
            layout="fill" items={sizes.map(value => ({
              value, label: t(sizeLabels[value]),
            }))} onValueChange={setSize} />
          <output className={s.dimensions} aria-label={t('fursona-badge-workshop.size')}>
            {dimensions.format(physical.width)} × {dimensions.format(physical.height)} mm
          </output>
        </section>

        <section className={s.panel} aria-labelledby="badge-side">
          <h2 id="badge-side">{t('fursona-badge-workshop.editSide')}</h2>
          <SegmentedControl label={t('fursona-badge-workshop.editSide')} value={side} layout="fill"
            items={sides.map(value => ({ value, label: t(`fursona-badge-workshop.${value}`) }))}
            onValueChange={setSide} />
          <div className={s.faceControls} key={side}>
            <FileDropzone id={imageInput} appearance="condensed" accept={badgeImageAccept}
              label={t(face.image ? 'fursona-badge-workshop.replaceImage' : 'fursona-badge-workshop.importImage')}
              hint={t('fursona-badge-workshop.imageFormats')}
              issueMessages={{
                type: t('general.unsupportedFileType'), count: t('general.tooManyFiles'), size: t('general.fileIsTooLarge'),
              }}
              onFilesSelected={([file]) => { if (file) void images.load(side, file); }} />
            {face.image && <div className={s.filename}>
              <span title={face.image.name}>{face.image.name}</span>
              <Button size="compact" variant="ghost" onClick={() => {
                images.remove(side);
                document.getElementById(`${imageInput}-button`)?.focus();
              }}>
                {t('fursona-badge-workshop.removeImage')}
              </Button>
            </div>}
            {imageStatus === 'reading' && <p className={s.dimensions} role="status">{t('fursona-badge-workshop.reading')}</p>}
            {imageStatus === 'imageError' && <InlineAlert tone="danger" announce="polite">
              {t('fursona-badge-workshop.imageError')}
            </InlineAlert>}
            {side === 'front' ? (
              <TextField label={t('fursona-badge-workshop.name')} value={face.text} onChange={text => updateFace({ text })} />
            ) : (
              <TextAreaField label={t('fursona-badge-workshop.backText')} value={face.text} rows={2}
                onChange={text => updateFace({ text })} />
            )}
            <ColorField {...colorProps} label={t('fursona-badge-workshop.background')}
              color={face.background} onChange={background => updateFace({ background })} />
          </div>
        </section>

        <section className={s.panel} aria-labelledby="badge-finish">
          <h2 id="badge-finish">{t('fursona-badge-workshop.finish')}</h2>
          <SegmentedControl label={t('fursona-badge-workshop.finish')} value={finish} layout="fill"
            items={(Object.keys(finishLabels) as Finish[]).map(value => ({ value, label: t(finishLabels[value]) }))}
            onValueChange={setFinish} />
        </section>

        <section className={s.panel} aria-labelledby="badge-lanyard">
          <h2 id="badge-lanyard">{t('fursona-badge-workshop.lanyard')}</h2>
          <SwitchField label={t('fursona-badge-workshop.showLanyard')} checked={lanyard.visible}
            onCheckedChange={visible => updateLanyard({ visible })} />
          {lanyard.visible && <>
            <ColorField {...colorProps} label={t('fursona-badge-workshop.lanyardColor')}
              color={lanyard.color} onChange={color => updateLanyard({ color })} />
            <TextField label={t('fursona-badge-workshop.printText')} value={lanyard.print}
              onChange={print => updateLanyard({ print })} />
            <ColorField {...colorProps} label={t('fursona-badge-workshop.printColor')}
              color={lanyard.printColor} onChange={printColor => updateLanyard({ printColor })} />
          </>}
        </section>
      </div>
    </section>
  );
}
