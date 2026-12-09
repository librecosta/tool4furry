import { translator } from '../../i18n/runtime';
import { Fragment, useState } from 'react';
import { ArrowsLeftRightIcon, ArrowCounterClockwiseIcon, CheckCircleIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '../../ui/Button';
import { useToast } from '../../ui/Toast';
import { Tooltip } from '../../ui/Tooltip';
import { Frame } from '../general/ui';
import { useScreenColorPicker } from '../image/use-screen-color-picker';
import type { ToolProps } from '../types';
import { ColorEditor, readColor } from './ColorEditor';
import { ContrastResults } from './ContrastResults';
import { contrast, type ContrastTarget } from './core';
import notice from '../../ui/color-picker/react-colorful.NOTICE.txt?url';
import s from './color-contrast.module.scss';

const sides = ['foreground', 'background'] as const;
type Side = typeof sides[number];
const defaults = { foreground: '#F7CDAD', background: '#383131' };
const defaultTarget: ContrastTarget = 4.5;

export default function ColorContrast({ locale }: ToolProps) {
  const [values, setValues] = useState(defaults);
  const [target, setTarget] = useState<ContrastTarget>(defaultTarget);
  const { available: screenPickerAvailable, picking, pick, cancel: cancelPick } = useScreenColorPicker<Side>();
  const { notify } = useToast();
  const t = translator(locale);
  const foreground = readColor(values.foreground, locale);
  const background = readColor(values.background, locale);
  const ratio = foreground.color && background.color ? contrast(foreground.color.channels, background.color.channels) : undefined;

  function edit(side: Side, value: string) {
    cancelPick();
    setValues(previous => ({ ...previous, [side]: value }));
  }

  return <Frame locale={locale}>
    <span hidden data-color-license={notice} />
    <div data-color-contrast-workspace className={s.workspace}>
      <div className={s.heading}>
        <h2>{t("color-contrast.colorSettings")}</h2>
        <Button variant="ghost" size="sm" onClick={() => {
          cancelPick();
          setValues(defaults);
          setTarget(defaultTarget);
        }}>
          {t("color-contrast.reset")} <ArrowCounterClockwiseIcon size={16} aria-hidden />
        </Button>
      </div>
      <div className={s.editors}>
        {sides.map(side => <Fragment key={side}>
          <ColorEditor side={side} locale={locale} value={values[side]}
            parsed={side === 'foreground' ? foreground : background} onChange={value => edit(side, value)}
            onPick={screenPickerAvailable ? () => void pick(side,
              hex => setValues(previous => ({ ...previous, [side]: hex })),
              () => notify({ title: t("color-contrast.couldNotPickAScreenColor"), type: 'error' }),
            ) : undefined} picking={picking === side} />
          {side === 'foreground' && <Tooltip borderless content={t("color-contrast.swapForegroundAndBackground")}>
            <IconButton className={s.swap} variant="ghost" label={t("color-contrast.swapColors")} onClick={() => {
              cancelPick();
              setValues(({ foreground, background }) => ({ foreground: background, background: foreground }));
            }}>
              <ArrowsLeftRightIcon size={23} aria-hidden />
            </IconButton>
          </Tooltip>}
        </Fragment>)}
      </div>
      <div className={s.resultsGrid}>
        <section aria-label={t("color-contrast.livePreview")} className={s.previewSection}>
          <h2>{t("color-contrast.livePreview")}</h2>
          {foreground.color && background.color ? (
            <div lang="en" className={s.preview} style={{ color: foreground.color.hex, backgroundColor: background.color.hex }}>
              <p className={s.eyebrow}>DESIGN &amp; ACCESSIBILITY</p>
              <p className={s.headline}>Good design starts here.</p>
              <p className={s.sampleText}>The quick brown fox jumps over the lazy dog. Every detail matters.</p>
              <div className={s.sampleActions}>
                <span className={s.sampleButton} style={{ color: background.color.hex, backgroundColor: foreground.color.hex }}>Button preview</span>
                <CheckCircleIcon size={24} aria-hidden />
              </div>
            </div>
          ) : <p className={s.noPreview}>{t("color-contrast.enterTwoValidColorsToSeeThe")}</p>}
        </section>
        <ContrastResults locale={locale} ratio={ratio} foreground={foreground.color?.channels} background={background.color?.channels}
          target={target} onTarget={setTarget} onApply={edit} />
      </div>
    </div>
  </Frame>;
}
