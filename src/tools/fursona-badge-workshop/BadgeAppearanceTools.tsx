import { CircleDashedIcon, CircleHalfTiltIcon, CloudSunIcon, DotsSixIcon, FlashlightIcon, LassoIcon,
  LightbulbFilamentIcon, SparkleIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { CanvasToolButton } from '../image/CanvasToolButton';
import type { Finish } from './badge-document';
import { sceneBackgrounds, type BadgeObservation } from './badge-scene';
import s from './workshop.module.scss';

const finishes = [
  { value: 'glossy', label: 'fursona-badge-workshop.glossy', icon: SparkleIcon },
  { value: 'matte', label: 'fursona-badge-workshop.matte', icon: CircleHalfTiltIcon },
  { value: 'frosted', label: 'fursona-badge-workshop.frosted', icon: CircleDashedIcon },
  { value: 'grain', label: 'fursona-badge-workshop.grain', icon: DotsSixIcon },
] as const;

const lights = [
  { value: 'studio', label: 'fursona-badge-workshop.studio', icon: LightbulbFilamentIcon },
  { value: 'soft', label: 'fursona-badge-workshop.soft', icon: CloudSunIcon },
  { value: 'side', label: 'fursona-badge-workshop.side', icon: FlashlightIcon },
] as const;

const backgroundLabels = {
  light: 'fursona-badge-workshop.light', gray: 'fursona-badge-workshop.gray', dark: 'fursona-badge-workshop.dark',
} as const;

export function BadgeAppearanceTools({ finish, observation, lanyardVisible, changeFinish, changeObservation,
  toggleLanyard, t }: {
  finish: Finish;
  observation: BadgeObservation;
  lanyardVisible: boolean;
  changeFinish: (value: Finish) => void;
  changeObservation: (change: Partial<BadgeObservation>) => void;
  toggleLanyard: () => void;
  t: Translate;
}) {
  function backgroundTool(value: BadgeObservation['background']) {
    return <CanvasToolButton label={t(backgroundLabels[value])} pressed={observation.background === value}
      icon={<span className={s.sceneSwatch} style={{ backgroundColor: sceneBackgrounds[value] }} aria-hidden />}
      onClick={() => changeObservation({ background: value })} />;
  }

  return <div className={`${s.cornerTools} ${s.appearanceCorner}`} role="group" aria-label={t('fursona-badge-workshop.appearanceControls')}>
    {lights.map(({ value, label, icon }) => <CanvasToolButton key={value} label={t(label)} icon={icon}
      pressed={observation.lighting === value} onClick={() => changeObservation({ lighting: value })} />)}
    {backgroundTool('light')}
    {backgroundTool('gray')}
    <CanvasToolButton label={t('fursona-badge-workshop.showLanyard')} icon={LassoIcon}
      pressed={lanyardVisible} onClick={toggleLanyard} />
    {finishes.map(({ value, label, icon }) => <CanvasToolButton key={value} label={t(label)} icon={icon}
      pressed={finish === value} onClick={() => changeFinish(value)} />)}
    {backgroundTool('dark')}
  </div>;
}
