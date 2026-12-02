import { translator } from '../../i18n/runtime';
import type { Locale } from '../../i18n/locale';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';

import { compositionStrokeRange } from './engines/composition';
import { lineTypes, lineWidthRange } from './engines/lines';
import type { CreativeQrRecipe } from './recipe/creative';
import { QrPaintControls } from './QrPaintControls';
import { QrCreativeControls } from './QrCreativeControls';
import styles from './qr-parameters.module.scss';

const lineLabels = {
  horizontal: "qr-code-generator.horizontal",
  vertical: "qr-code-generator.vertical",
  interlock: "qr-code-generator.interlock",
  radial: "qr-code-generator.radial",
  'tl-br': "qr-code-generator.diagonalDown",
  'tr-bl': "qr-code-generator.diagonalUp",
  cross: "qr-code-generator.cross",
} as const;

export function QrBodyControls({ locale, recipe, onChange }: {
  locale: Locale;
  recipe: CreativeQrRecipe;
  onChange: (recipe: CreativeQrRecipe) => void;
}) {
  const t = translator(locale);
  const { body, appearance } = recipe;
  const onBody = (body: CreativeQrRecipe['body']) => onChange({ ...recipe, body });
  const onAppearance = (appearance: CreativeQrRecipe['appearance']) => onChange({ ...recipe, appearance });

  const width = (label: string, value: number, [min, max]: readonly [number, number], change: (value: number) => void) =>
    <SliderField label={label} value={Math.round(value * 100)} min={min * 100} max={max * 100}
      unit="%" onValueChange={value => change(value / 100)} />;

  return <div className={styles.bodyControls} data-qr-body={body.engine}>
    {body.engine === 'module' && body.strategy === 'grid' && <p className={styles.status}>
      {t("qr-code-generator.standardQrUsesSolidSquareModules")}
    </p>}
    {body.engine === 'halftone' && <p className={styles.status}>
      {t("qr-code-generator.adjustTheSourceImageInImageAnd")}
    </p>}
    {body.engine === 'module' && body.strategy === 'shape' && <QrCreativeControls key={recipe.style.id} locale={locale} body={body} appearance={appearance}
      onBody={onBody} onAppearance={onAppearance} />}
    {body.engine === 'line' && <div className={styles.creativeControls}>
      <SelectField label={t("qr-code-generator.linePattern")} value={body.lineType}
        options={lineTypes.map(value => ({ value, label: t(lineLabels[value]) }))}
        onValueChange={value => {
          const lineType = lineTypes.find(candidate => candidate === value);
          if (lineType) onBody({ ...body, lineType });
        }} />
      {width(t("qr-code-generator.lineWidth"), body.width, lineWidthRange, width => onBody({ ...body, width }))}
      {width(t("qr-code-generator.bodyOpacity"), appearance.opacity, [0.05, 1], opacity => onAppearance({ ...appearance, opacity }))}
      {body.lineType === 'cross' && <p className={styles.status}>
        {t("qr-code-generator.tryScanningTheCrossPatternWithYour")}
      </p>}
    </div>}
    {body.engine === 'composition' && <div className={styles.creativeControls}>
      <p className={styles.status}>{t("qr-code-generator.blueXMarksRedVerticalBarsAnd")}</p>
      {width(t("qr-code-generator.colorBlockWidth"), body.contentStroke, compositionStrokeRange, contentStroke => onBody({ ...body, contentStroke }))}
      {width(t("qr-code-generator.xStrokeWidth"), body.xStroke, compositionStrokeRange, xStroke => onBody({ ...body, xStroke }))}
    </div>}
    <QrPaintControls target="body" locale={locale} paint={appearance.body} syncFinder={appearance.syncFinder}
      authoredColors={body.engine === 'composition'}
      onPaint={paint => onAppearance({ ...appearance, body: paint,
        syncFinder: body.engine === 'composition' && paint.kind === 'solid' ? false : appearance.syncFinder })}
      onSyncFinder={syncFinder => onAppearance({ ...appearance, syncFinder })} />
  </div>;
}
