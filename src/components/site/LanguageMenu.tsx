import { ArrowUpRightIcon, CaretDownIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { LanguageMenuData } from '../../site/language';
import n from './NavigationControls.module.scss';
import s from './LanguageMenu.module.scss';

export function LanguageMenu({ navigation, inPopover }: {
  navigation: LanguageMenuData;
  inPopover?: boolean;
}) {
  const { labels, region: target } = navigation;
  return (
    <details data-language-menu suppressHydrationWarning className={[s.root, inPopover && s.inPopover].filter(Boolean).join(' ')}>
      <summary data-language-trigger suppressHydrationWarning aria-label={labels.currentLanguage} className={[n.control, n.controlMotion, s.trigger].join(' ')}>
        <span aria-hidden="true">{navigation.abbreviation}</span>
        <CaretDownIcon size={12} weight="bold" aria-hidden className={s.caret} />
      </summary>
      <div data-language-panel suppressHydrationWarning className={s.panel}>
        <ul aria-label={labels.switchLanguage} className={s.list}>
          {navigation.options.map(option => (
            <li key={option.locale}>
              <a
                data-language-link data-language-choice href={option.href} hrefLang={option.hreflang}
                aria-current={option.current ? 'true' : undefined} className={s.link}
              >
                <span lang={option.htmlLang}>{option.nativeName}</span>
                {option.current && <CheckIcon size={15} weight="bold" aria-hidden />}
              </a>
            </li>
          ))}
        </ul>
        <div className={s.site}>
          <p className={s.caption}>{labels.switchSite}</p>
          <a data-language-region-link data-language-choice href={target.href} hrefLang={target.hreflang} className={s.link}>
            <span>{labels.regionName}</span>
            <ArrowUpRightIcon size={15} aria-hidden />
            {labels.regionFallback && <small className={s.fallback}>{labels.regionFallback}</small>}
          </a>
        </div>
      </div>
    </details>
  );
}
