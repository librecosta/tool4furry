import { useState } from 'react';
import { Button } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { SliderField } from '../../ui/SliderField';
import { TextField } from '../../ui/TextField';
import type { ToolProps } from '../types';
import { tr } from '../general/ui';
import { moduleShapes, moduleSizeRanges, type ModuleBody, type ModuleSize } from './engines/module';
import type { CreativeQrRecipe } from './recipe/creative';
import { defaultGradient, type HexColor, type Paint } from './rendering/paint';
import styles from './qr-studio.module.scss';

type Props = {
  locale: ToolProps['locale'];
  body: ModuleBody;
  appearance: CreativeQrRecipe['appearance'];
  seed: number;
  onBody: (body: ModuleBody) => void;
  onAppearance: (value: CreativeQrRecipe['appearance']) => void;
  onSeed: (value: number) => void;
};

const shapeTitles = {
  square: ['方形', 'Square'], circle: ['圆形', 'Circle'], rounded: ['圆角方形', 'Rounded square'],
  connected: ['流线', 'Connected'], hexagon: ['六边形', 'Hexagon'],
} as const;

export function QrCreativeControls({ locale, body, appearance, seed, onBody, onAppearance, onSeed }: Props) {
  const t = (zh: string, en: string) => tr(locale, zh, en);
  const [min, max] = moduleSizeRanges[body.shape];
  const { size } = body;
  const paint = appearance.body;
  const setSize = (next: ModuleSize) => onBody({ ...body, size: next });
  const setPaint = (next: Paint) => onAppearance({ ...appearance, body: next });
  const sizeSlider = (label: string, value: number, change: (value: number) => void) =>
    <SliderField label={label} value={Math.round(value * 100)} min={Math.round(min * 100)} max={Math.round(max * 100)}
      unit="%" onValueChange={value => change(value / 100)} />;
  const color = (label: string, value: HexColor, change: (value: HexColor) => void) => (
    <label className={styles.paintColor}>{label}
      <input type="color" value={value} onChange={event => change(event.target.value as HexColor)} />
    </label>
  );

  return (
    <div className={styles.creativeControls}>
      <SelectField label={t('模块形状', 'Module shape')} value={body.shape}
        options={moduleShapes.map(value => {
          const [zh, en] = shapeTitles[value];
          return { value, label: t(zh, en) };
        })}
        onValueChange={value => {
          const shape = moduleShapes.find(candidate => candidate === value);
          if (!shape || body.shape === shape) return;
          const [lower, upper] = moduleSizeRanges[shape];
          const fit = (value: number) => Math.min(upper, Math.max(lower, value));
          onBody({ ...body, shape, pointExpansion: shape === 'square' || shape === 'circle' ? body.pointExpansion : 1,
            size: size.kind === 'fixed' ? { kind: 'fixed', value: fit(size.value) } : { kind: 'seeded', min: fit(size.min), max: fit(size.max) } });
        }} />
      <SelectField label={t('尺寸策略', 'Size strategy')} value={size.kind}
        options={[{ value: 'fixed', label: t('固定', 'Fixed') }, { value: 'seeded', label: t('随机区间', 'Seeded range') }]}
        onValueChange={kind => {
          if (kind === 'seeded' && size.kind === 'fixed') setSize({ kind, min: Math.max(min, size.value * 0.6), max: size.value });
          if (kind === 'fixed' && size.kind === 'seeded') setSize({ kind, value: size.max });
        }} />
      {size.kind === 'fixed' ? sizeSlider(t('模块尺寸', 'Module size'), size.value, value => setSize({ ...size, value })) : <>
        {sizeSlider(t('最小尺寸', 'Minimum size'), size.min, min => setSize({ ...size, min, max: Math.max(min, size.max) }))}
        {sizeSlider(t('最大尺寸', 'Maximum size'), size.max, max => setSize({ ...size, max, min: Math.min(max, size.min) }))}
        <SeedControls locale={locale} value={seed} onChange={onSeed} />
      </>}
      <SliderField label={t('主体不透明度', 'Body opacity')} value={Math.round(appearance.opacity * 100)}
        min={5} max={100} unit="%" onValueChange={value => onAppearance({ ...appearance, opacity: value / 100 })} />
      <SelectField label={t('填充材料', 'Fill material')} value={paint.kind}
        options={[{ value: 'solid', label: t('纯色', 'Solid') }, { value: 'linear', label: t('线性渐变', 'Linear gradient') },
          { value: 'radial', label: t('径向渐变', 'Radial gradient') }]}
        onValueChange={kind => {
          if (kind === paint.kind) return;
          const colors = paint.kind === 'solid' ? { from: defaultGradient.from, to: defaultGradient.to, space: 'primitive' as const }
            : { from: paint.from, to: paint.to, space: paint.space };
          if (kind === 'solid') setPaint({ kind, color: colors.from });
          if (kind === 'linear') setPaint({ ...colors, kind, angle: defaultGradient.angle });
          if (kind === 'radial') setPaint({ ...colors, kind, x: 0.5, y: 0.5, radius: 0.72 });
        }} />
      {paint.kind === 'solid' ? color(t('主体颜色', 'Body color'), paint.color, color => setPaint({ ...paint, color })) : <>
        <SelectField label={t('渐变空间', 'Gradient space')} value={paint.space}
          options={[{ value: 'primitive', label: t('逐图元', 'Per shape') }, { value: 'symbol', label: t('整张二维码', 'Whole symbol') }]}
          onValueChange={space => { if (space === 'symbol' || space === 'primitive') setPaint({ ...paint, space }); }} />
        <div className={styles.paintColors}>
          {color(t('起始颜色', 'Start color'), paint.from, from => setPaint({ ...paint, from }))}
          {color(t('结束颜色', 'End color'), paint.to, to => setPaint({ ...paint, to }))}
        </div>
        {paint.kind === 'linear' && <SliderField label={t('渐变方向', 'Gradient angle')} value={paint.angle}
          min={0} max={360} unit="°" onValueChange={angle => setPaint({ ...paint, angle })} />}
        {paint.kind === 'radial' && <>
          <SliderField label={t('中心 X', 'Center X')} value={paint.x * 100} min={0} max={100} unit="%"
            onValueChange={value => setPaint({ ...paint, x: value / 100 })} />
          <SliderField label={t('中心 Y', 'Center Y')} value={paint.y * 100} min={0} max={100} unit="%"
            onValueChange={value => setPaint({ ...paint, y: value / 100 })} />
          <SliderField label={t('渐变半径', 'Gradient radius')} value={paint.radius * 100} min={1} max={150} unit="%"
            onValueChange={value => setPaint({ ...paint, radius: value / 100 })} />
        </>}
      </>}
    </div>
  );
}

export function SeedControls({ locale, value, onChange }: Pick<Props, 'locale'> & { value: number; onChange: (value: number) => void }) {
  return <div className={styles.seedRow}>
    <SeedField locale={locale} value={value} onChange={onChange} />
    <Button onClick={() => onChange(crypto.getRandomValues(new Uint32Array(1))[0])}>{tr(locale, '换一个种子', 'New seed')}</Button>
  </div>;
}

function SeedField({ locale, value, onChange }: Pick<Props, 'locale'> & { value: number; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState<string>();
  const valid = draft === undefined || (/^\d{1,10}$/.test(draft) && Number(draft) <= 0xffffffff);
  return <TextField label={tr(locale, '随机种子', 'Seed')} value={draft ?? String(value)} inputMode="numeric" maxLength={10}
    error={!valid ? tr(locale, '请输入 0–4294967295 的整数。', 'Use an integer from 0 to 4294967295.') : undefined}
    onBlur={() => setDraft(undefined)} onChange={input => {
      setDraft(input);
      if (/^\d{1,10}$/.test(input) && Number(input) <= 0xffffffff) onChange(Number(input));
    }} />;
}
