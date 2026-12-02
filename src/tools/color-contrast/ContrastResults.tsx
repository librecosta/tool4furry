import { translate, translator } from '../../i18n/runtime';
import { CheckIcon, XIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { Button } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';

import { contrastTargets, suggestContrast, type ContrastTarget, type RGB } from './core';
import s from './color-contrast.module.scss';

const targetOptions = contrastTargets.map(target => ({ value: String(target), label: `${target}:1` }));

function Threshold({ ratio, minimum, locale }: { ratio: number; minimum?: number; locale: Locale }) {
  if (minimum === undefined) return <td aria-label={translate(locale, "color-contrast.notApplicable")}>—</td>;
  const pass = ratio >= minimum;
  const Icon = pass ? CheckIcon : XIcon;
  const status = pass ? translate(locale, "color-contrast.pass") : translate(locale, "color-contrast.fail");
  return <td data-pass={pass} aria-label={`${status} · ${minimum.toFixed(1)}:1`}>
    <span className={s.threshold}>
      <Icon size={14} weight="bold" aria-hidden /> {minimum.toFixed(1)}
    </span>
  </td>;
}

export function ContrastResults({ locale, ratio, foreground, background, target, onTarget, onApply }: {
  locale: Locale;
  ratio: number | undefined;
  foreground?: RGB;
  background?: RGB;
  target: ContrastTarget;
  onTarget: (target: ContrastTarget) => void;
  onApply: (side: 'foreground' | 'background', hex: string) => void;
}) {
  const t = translator(locale);
  const rows = [
    { name: t("color-contrast.normalText"), aa: 4.5, aaa: 7 },
    { name: t("color-contrast.largeText"), aa: 3, aaa: 4.5 },
    { name: t("color-contrast.uiComponentsAndEssentialGraphics"), aa: 3 },
  ];
  const needsFix = ratio !== undefined && ratio < target;
  const suggestions = needsFix && foreground && background ? [
    { side: 'foreground' as const, label: t("color-contrast.adjustForeground"), result: suggestContrast(foreground, background, target) },
    { side: 'background' as const, label: t("color-contrast.adjustBackground"), result: suggestContrast(background, foreground, target) },
  ] : [];
  const meetsAA = ratio !== undefined && ratio >= 4.5;
  const ratioText = ratio?.toFixed(2);
  const roundsUpToThreshold = ratio !== undefined &&
    contrastTargets.some(threshold => ratio < threshold && Number(ratioText) === threshold);

  return <section className={s.results} aria-label={t("color-contrast.contrastCheck")}>
    <h2>{t("color-contrast.contrast")} · WCAG 2.2</h2>
    <div className={s.score} role="status" aria-label={t("color-contrast.contrastRatioResult")}>
      <strong>{ratioText === undefined ? '—' : <>{roundsUpToThreshold && '< '}{ratioText} <span>: 1</span></>}</strong>
      {ratio !== undefined && <span data-pass={meetsAA}>
        {meetsAA ? t("color-contrast.normalTextPassesAa") : t("color-contrast.normalTextFailsAa")}
      </span>}
    </div>
    {ratio !== undefined && <table className={s.checks} aria-label={t("color-contrast.wcag22ColorContrastThresholds")}>
      <thead><tr><th scope="col">{t("color-contrast.check")}</th><th scope="col">AA</th><th scope="col">AAA</th></tr></thead>
      <tbody>
        {rows.map(({ name, aa, aaa }) => <tr key={name}>
          <th scope="row">{name}</th>
          <Threshold ratio={ratio} minimum={aa} locale={locale} />
          <Threshold ratio={ratio} minimum={aaa} locale={locale} />
        </tr>)}
      </tbody>
    </table>}
    <div className={s.correction}>
      <div className={s.correctionHeading}>
        <h3>{t("color-contrast.colorCorrection")}</h3>
        <div className={s.target}>
          <SelectField label={t("color-contrast.target")} appearance="quiet" options={targetOptions}
            value={String(target)} onValueChange={value => {
            const next = contrastTargets.find(target => String(target) === value);
            if (next !== undefined) onTarget(next);
          }} />
        </div>
      </div>
      {ratio === undefined ? <p className={s.note}>{t("color-contrast.enterTwoValidColors")}</p>
        : needsFix ? suggestions.map(({ side, label, result }) => result ? (
          <div key={side} className={s.suggestion}>
            <span className={s.swatch} style={{ backgroundColor: result.hex }} aria-hidden />
            <div className={s.suggestionInfo}><code>{result.hex}</code><span>{label} · {result.ratio.toFixed(2)}:1</span></div>
            <Button variant="primary" size="sm" aria-label={side === 'foreground'
              ? t("color-contrast.applyForegroundSuggestion") : t("color-contrast.applyBackgroundSuggestion")}
              onClick={() => onApply(side, result.hex)}>{t("color-contrast.apply")}</Button>
          </div>
        ) : <p className={s.note} key={side}>{label} · {t("color-contrast.targetIsOutOfReach")}</p>)
          : <p className={s.note} data-pass="true">{t("color-contrast.theseColorsMeetTheTarget")}</p>}
    </div>
  </section>;
}
