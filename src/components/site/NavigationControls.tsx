import { useSyncExternalStore } from 'react';
import { SunIcon, MoonIcon, UserIcon, GithubLogoIcon } from '@phosphor-icons/react';
import type { LanguageMenuData } from '../../site/language';
import type { ToolChromeMessages } from '../../i18n/messages';
import {
  currentAppearance, subscribeAppearance, toggleAppearance,
} from '../../styles/appearance';
import { LanguageMenu } from './LanguageMenu';
import n from './NavigationControls.module.scss';

const serverAppearance = () => undefined;

export function NavigationControls({ navigation, labels: t, inPopover }: {
  navigation: LanguageMenuData;
  labels: ToolChromeMessages;
  inPopover?: boolean;
}) {
  const appearance = useSyncExternalStore(
    subscribeAppearance, currentAppearance, serverAppearance,
  );
  const label = appearance === undefined
    ? t.appearanceControl
    : appearance === 'light' ? t.switchDark : t.switchLight;
  return (
    <div data-navigation-controls className={n.actions}>
      <LanguageMenu navigation={navigation} inPopover={inPopover} />
      <a href="https://github.com/librecosta/tool4furry" target="_blank" rel="noopener noreferrer" aria-label={t.github} className={[n.control, n.controlMotion, n.github].filter(Boolean).join(' ')}>
        <GithubLogoIcon size={20} aria-hidden />
      </a>
      <button
        type="button" data-appearance-toggle="react" aria-label={label} title={label}
        aria-pressed={appearance === undefined ? undefined : appearance === 'light'}
        disabled={appearance === undefined}
        onClick={event => toggleAppearance(event.currentTarget)} className={[n.control, n.controlMotion].filter(Boolean).join(' ')}
      >
        <span data-appearance-icon="light" className={n.appearanceIcon}><SunIcon size={20} aria-hidden className={n.svg} /></span>
        <span data-appearance-icon="dark" className={n.appearanceIcon}><MoonIcon size={20} aria-hidden className={n.svg} /></span>
      </button>
      <span
        data-account-slot role="img" aria-label={t.accountReserved}
        className={n.account}
      >
        <UserIcon size={20} aria-hidden />
      </span>
    </div>
  );
}
