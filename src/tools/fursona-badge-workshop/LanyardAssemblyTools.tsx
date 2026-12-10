import { ArrowCounterClockwiseIcon, ArrowsClockwiseIcon, CircleIcon, CornersOutIcon, CubeFocusIcon, HandPalmIcon,
  LinkSimpleBreakIcon, PaperclipIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { hardwareColors, type HardwareColor, type Lanyard } from './badge-document';
import type { CameraMode, LanyardCameraView } from './badge-scene';
import s from './workshop.module.scss';

const typeTools = [
  { value: 'ring', label: 'fursona-badge-workshop.ring', icon: CircleIcon },
  { value: 'swivel', label: 'fursona-badge-workshop.swivel', icon: LinkSimpleBreakIcon },
  { value: 'lobster', label: 'fursona-badge-workshop.lobster', icon: PaperclipIcon },
] as const;
const colorLabels = {
  silver: 'fursona-badge-workshop.silver', black: 'fursona-badge-workshop.black', gold: 'fursona-badge-workshop.gold',
} as const;

export function LanyardAssemblyTools({ lanyard, edit, mode, chooseMode, view, chooseView, unavailable, t }: {
  lanyard: Lanyard;
  edit: (changes: Partial<Lanyard>) => void;
  mode: CameraMode;
  chooseMode: (mode: CameraMode) => void;
  view: LanyardCameraView;
  chooseView: (value: LanyardCameraView) => void;
  unavailable: boolean;
  t: Translate;
}) {
  return <>
    <div className={`${s.viewportTools} ${s.shapeTools}`} role="group" aria-label={t('fursona-badge-workshop.hardwareType')}>
      {typeTools.map(({ value, label, icon }) => <CanvasToolButton key={value} label={t(label)} icon={icon}
        pressed={lanyard.hardware === value} onClick={() => edit({ hardware: value })} />)}
    </div>
    <div className={`${s.viewportTools} ${s.lanyardCameraTools}`} role="group" aria-label={t('fursona-badge-workshop.cameraMode')}>
      <CanvasToolButton label={t('fursona-badge-workshop.rotate')} icon={ArrowsClockwiseIcon}
        pressed={mode === 'rotate'} disabled={unavailable} onClick={() => chooseMode('rotate')} />
      <CanvasToolButton label={t('fursona-badge-workshop.pan')} icon={HandPalmIcon}
        pressed={mode === 'pan'} disabled={unavailable} onClick={() => chooseMode('pan')} />
      <CanvasToolButton label={t('fursona-badge-workshop.reset')} icon={ArrowCounterClockwiseIcon} disabled={unavailable}
        onClick={() => chooseView(view)} />
      <CanvasToolButton label={t('fursona-badge-workshop.hardwareFocus')} icon={CubeFocusIcon}
        pressed={view === 'focus'} disabled={unavailable} onClick={() => chooseView('focus')} />
      <CanvasToolButton label={t('fursona-badge-workshop.fullLanyard')} icon={CornersOutIcon}
        pressed={view === 'full'} disabled={unavailable} onClick={() => chooseView('full')} />
    </div>
    <div className={`${s.viewportTools} ${s.viewportActions}`} role="group" aria-label={t('fursona-badge-workshop.hardwareColor')}>
      {(Object.keys(colorLabels) as HardwareColor[]).map(value => <CanvasToolButton key={value} label={t(colorLabels[value])}
        icon={<span className={s.sceneSwatch} style={{ backgroundColor: hardwareColors[value] }} aria-hidden />}
        pressed={lanyard.hardwareColor === value} onClick={() => edit({ hardwareColor: value })} />)}
    </div>
  </>;
}
