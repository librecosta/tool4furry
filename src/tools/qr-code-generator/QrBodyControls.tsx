import type { Locale } from '../../i18n/locale';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { tr } from '../general/ui';
import { compositionStrokeRange } from './engines/composition';
import { lineTypes, lineWidthRange } from './engines/lines';
import type { CreativeQrRecipe } from './recipe/creative';
import type { HexColor } from './rendering/paint';
import { QrCreativeControls, SeedControls } from './QrCreativeControls';
import { QrImageControls, type useQrImageSource } from './QrImageControls';
import styles from './qr-studio.module.scss';

const lineLabels = {
  horizontal: ['横线', 'Horizontal'],
  vertical: ['竖线', 'Vertical'],
  interlock: ['交错', 'Interlock'],
  radial: ['放射', 'Radial'],
  'tl-br': ['右下斜线', 'Diagonal Down'],
  'tr-bl': ['右上斜线', 'Diagonal Up'],
  cross: ['交叉', 'Cross'],
} as const;

export function QrBodyControls({ locale, recipe, image, onChange }: {
  locale: Locale;
  recipe: CreativeQrRecipe;
  image: ReturnType<typeof useQrImageSource>;
  onChange: (recipe: CreativeQrRecipe) => void;
}) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const { body, appearance, seed } = recipe;
  const onBody = (body: CreativeQrRecipe['body']) => onChange({ ...recipe, body });
  const onAppearance = (appearance: CreativeQrRecipe['appearance']) => onChange({ ...recipe, appearance });
  const onSeed = (seed: number) => onChange({ ...recipe, seed });

  if (body.engine === 'module' && body.strategy === 'grid') return null;

  const width = (label: string, value: number, [min, max]: readonly [number, number], change: (value: number) => void) =>
    <SliderField label={label} value={Math.round(value * 100)} min={min * 100} max={max * 100}
      unit="%" onValueChange={value => change(value / 100)} />;

  return <details className={styles.creativeDetails} data-qr-body={body.engine} open>
    <summary>{body.engine === 'halftone' ? t('图像与半调', 'Image and halftone')
      : t('内容图形与颜色', 'Body geometry and color')}</summary>
    {body.engine === 'module' && <QrCreativeControls key={recipe.style.id} locale={locale} body={body} appearance={appearance}
      seed={seed} onBody={onBody} onAppearance={onAppearance} onSeed={onSeed} />}
    {body.engine === 'line' && <div className={styles.creativeControls}>
      <SelectField label={t('线型', 'Line pattern')} value={body.lineType}
        options={lineTypes.map(value => ({ value, label: t(lineLabels[value][0], lineLabels[value][1]) }))}
        onValueChange={value => {
          const lineType = lineTypes.find(candidate => candidate === value);
          if (lineType) onBody({ ...body, lineType });
        }} />
      {width(t('线宽', 'Line width'), body.width, lineWidthRange, width => onBody({ ...body, width }))}
      {width(t('主体不透明度', 'Body opacity'), appearance.opacity, [0.05, 1], opacity => onAppearance({ ...appearance, opacity }))}
      {appearance.body.kind === 'solid' && <label className={styles.paintColor}>{t('线条颜色', 'Line color')}
        <input type="color" value={appearance.body.color}
          onChange={event => onAppearance({ ...appearance, body: { kind: 'solid', color: event.target.value as HexColor } })} />
      </label>}
      {body.lineType === 'cross' && <>
        <p className={styles.status}>{t('研发线型，扫码表现以文件验码为准。', 'Research pattern. Check the exported file’s scan result.')}</p>
        <SeedControls locale={locale} value={seed} onChange={onSeed} />
      </>}
    </div>}
    {body.engine === 'composition' && <div className={styles.creativeControls}>
      {width(t('色块宽度', 'Color block width'), body.contentStroke, compositionStrokeRange, contentStroke => onBody({ ...body, contentStroke }))}
      {width(t('X 笔画宽度', 'X stroke width'), body.xStroke, compositionStrokeRange, xStroke => onBody({ ...body, xStroke }))}
    </div>}
    {body.engine === 'halftone' && <div className={styles.creativeControls}>
      <QrImageControls locale={locale} body={body} source={image} onBody={onBody} />
      <SeedControls locale={locale} value={seed} onChange={onSeed} />
    </div>}
  </details>;
}
