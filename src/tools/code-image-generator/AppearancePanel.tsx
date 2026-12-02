import { locales, type Locale } from '../../i18n/locale-registry';
import { type Translate as MessageTranslator } from '../../i18n/runtime';
import { useId, type ReactNode } from 'react';
import { Switch } from '@base-ui/react/switch';
import { CaretDownIcon } from '@phosphor-icons/react';
import { NumberStepper } from '../../ui/NumberStepper';
import { SliderField } from '../../ui/SliderField';
import { TextField } from '../../ui/TextField';
import { families } from './fonts';
import { maxShadowOffset, palettes, presets, themes, type Background, type CodeImageSettings, type FontId, type Preset,
  type SyntaxTheme, type WindowLayers } from './settings';
import { StudioChoices } from './StudioChoices';
import { PhotoControls, type PhotoControlsProps } from './PhotoControls';
import s from './studio.module.scss';

export type Translate = MessageTranslator;
type Props = {
  locale: Locale;
  t: Translate;
  settings: CodeImageSettings;
  selected?: Preset;
  thumbnails: Record<Preset, string>;
  canvasPhoto: PhotoControlsProps;
  windowPhoto: PhotoControlsProps;
  windowLayers: WindowLayers;
  changeWindowLayers: (patch: Partial<WindowLayers>) => void;
  change: (settings: Partial<CodeImageSettings>) => void;
  selectPreset: (preset: Preset) => void;
};

export function StudioToggle({ label, checked, change }: { label: string; checked: boolean; change: (enabled: boolean) => void }) {
  const id = useId();
  return <div className={s.toggleRow}>
    <label htmlFor={id}>{label}</label>
    <Switch.Root id={id} aria-label={label} className={s.switch} checked={checked} onCheckedChange={change}>
      <Switch.Thumb className={s.thumb} />
    </Switch.Root>
  </div>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className={s.section}><h3>{title}</h3>{children}</section>;
}

const themeChoices = (Object.keys(themes) as SyntaxTheme[]).map(id => [id, themes[id]] as const);
const fontChoices = (Object.keys(families) as FontId[]).map(id => [id, families[id]] as const);
const swatch = (background: Background) =>
  background.kind === 'radial' ? `radial-gradient(circle, ${background.first}, ${background.second})` :
  `linear-gradient(${background.angle}deg, ${background.first}, ${background.second})`;

export function AppearancePanel({
  locale, t, settings, selected, thumbnails, canvasPhoto, windowPhoto, windowLayers, changeWindowLayers, change, selectPreset,
}: Props) {
  const numberLocale = locales[locale].intlLocale;
  const back = settings.background;
  const background = (patch: Partial<Background>) => change({ background: { ...back, ...patch } });
  const colors = back.kind === 'linear' || back.kind === 'radial';
  const number = (key: 'fontSize' | 'radius' | 'padding' | 'lineHeight' | 'tabWidth' | 'firstLine' | 'width' | 'height' | 'shadowX' | 'shadowY',
    label: string, min: number, max: number, step = 1) =>
    <NumberStepper label={label} value={settings[key]} min={min} max={max} step={step} fractionDigits={key === 'lineHeight' ? 2 : 0}
      locale={numberLocale} decreaseLabel={t("code-image-generator.decrease") + label}
      increaseLabel={t("code-image-generator.increase") + label} onValueChange={value => change({ [key]: value })} />;
  const canvasSize = <>
    <StudioChoices<CodeImageSettings['size']> label={t("code-image-generator.canvasSize")} value={settings.size}
      options={[[ 'auto', back.kind === 'image' ? t("code-image-generator.matchPhoto") : t("code-image-generator.fitCode")],
        ['custom', t("code-image-generator.custom")], ['1:1', '1:1'], ['4:3', '4:3'], ['16:9', '16:9'], ['4:5', '4:5']]}
      change={size => change({ size })} />
    {settings.size === 'custom' && <div className={s.pair}>
      {number('width', t("code-image-generator.widthPx"), 80, 8192)}
      {number('height', t("code-image-generator.heightPx"), 80, 8192)}
    </div>}
  </>;

  return <aside className={s.appearance} aria-label={t("code-image-generator.appearance")}>
    <Section title={t("code-image-generator.artPresets")}>
      <div className={s.presetGrid}>
        {(Object.keys(presets) as Preset[]).map(id =>
          <button type="button" key={id} className={s.preset} aria-pressed={selected === id} aria-label={id} title={id} onClick={() => selectPreset(id)}>
            <span className={s.presetArt} style={{ background: swatch(presets[id].background) }}>
              <img src={thumbnails[id]} alt="" />
            </span>
            <span className={s.presetName}>{id}</span>
          </button>)}
      </div>
    </Section>
    <Section title={t("code-image-generator.background")}>
      <StudioChoices<Background['kind']> label={t("code-image-generator.backgroundType")} value={back.kind}
        options={[[ 'solid', t("code-image-generator.solid")], ['linear', t("code-image-generator.linearGradient")],
          ['radial', t("code-image-generator.radialGradient")], ['transparent', t("code-image-generator.transparent")], ['image', t("code-image-generator.imageBackground")]]}
        change={kind => background({ kind })} />
      {(colors || back.kind === 'solid') && <div className={s.colorRow}>
        <label title={t("code-image-generator.startColor")}>
          <input aria-label={t("code-image-generator.startColor")} type="color" value={back.first} onChange={e => background({ first: e.target.value })} />
        </label>
        {colors && <label title={t("code-image-generator.endColor")}>
          <input aria-label={t("code-image-generator.endColor")} type="color" value={back.second} onChange={e => background({ second: e.target.value })} />
        </label>}
        <span className={s.swatchDivider} />
        {palettes.map(palette => <button key={palette.name} type="button" className={s.swatch}
          aria-label={t(palette.label)} title={t(palette.label)} style={{ background: swatch(palette.colors) }}
          onClick={() => change({ background: back.kind === 'solid' ? { ...back, first: palette.colors.first } :
            { ...palette.colors, kind: back.kind } })} />)}
      </div>}
      {back.kind === 'linear' && <SliderField label={t("code-image-generator.gradientAngle")} value={back.angle} min={0} max={360} unit="°"
        onValueChange={angle => background({ angle })} />}
      {back.kind === 'image' && <>
        <PhotoControls numberLocale={numberLocale} t={t} controls={canvasPhoto} outer />
        {canvasSize}
      </>}
      <SliderField label={t("code-image-generator.outerPadding")} value={settings.margin} min={0} max={160} unit=" px"
        onValueChange={margin => change({ margin })} />
    </Section>
    <Section title={t("code-image-generator.codeWindow")}>
      <TextField className={s.textField} label={t("code-image-generator.displayTitle")} maxLength={120}
        value={settings.title} onChange={title => change({ title })} />
      <StudioChoices label={t("code-image-generator.syntaxTheme")} value={settings.theme}
        options={themeChoices} change={theme => change({ theme })} />
      <StudioChoices<CodeImageSettings['style']> label={t("code-image-generator.windowStyle")} value={settings.style}
        options={[[ 'macos', 'macOS'], ['windows', 'Windows'], ['minimal', 'Minimal']]} change={style => change({ style })} />
      <StudioToggle label={t("code-image-generator.windowBaseColor")} checked={windowLayers.baseVisible}
        change={baseVisible => changeWindowLayers({ baseVisible })} />
      {windowLayers.baseVisible && <SliderField label={t("code-image-generator.baseColorOpacity")} value={windowLayers.baseOpacity}
        min={0} max={100} unit="%" onValueChange={baseOpacity => changeWindowLayers({ baseOpacity })} />}
      <PhotoControls numberLocale={numberLocale} t={t} controls={windowPhoto}>
        <StudioToggle label={t("code-image-generator.showWindowImage")} checked={windowLayers.photoVisible}
          change={photoVisible => changeWindowLayers({ photoVisible })} />
        {windowLayers.photoVisible && <SliderField label={t("code-image-generator.imageOpacity")} value={windowLayers.photoOpacity}
          min={0} max={100} unit="%" onValueChange={photoOpacity => changeWindowLayers({ photoOpacity })} />}
      </PhotoControls>
      <StudioChoices label={t("code-image-generator.font")} value={settings.font}
        options={fontChoices} change={font => change({ font })} />
      {number('fontSize', t("code-image-generator.size"), 8, 72)}
      <div className={s.toggles}>
        <StudioToggle label={t("code-image-generator.titleBar")} checked={settings.titleBar} change={titleBar => change({ titleBar })} />
        <StudioToggle label={t("code-image-generator.lineNumbers")} checked={settings.lines} change={lines => change({ lines })} />
        <StudioToggle label={t("code-image-generator.windowShadow")} checked={settings.shadow} change={shadow => change({ shadow })} />
      </div>
      {settings.shadow && <div className={s.pair}>
        {number('shadowX', t("code-image-generator.shadowXPx"), -maxShadowOffset, maxShadowOffset)}
        {number('shadowY', t("code-image-generator.shadowYPx"), -maxShadowOffset, maxShadowOffset)}
      </div>}
    </Section>
    <details className={s.more}>
      <summary>{t("code-image-generator.moreLayoutSettings")} <CaretDownIcon size={14} /></summary>
      <div className={s.moreContent}>
        <div className={s.pair}>
          {number('lineHeight', t("code-image-generator.lineHeight"), 1, 2.6, 0.05)}
          {number('tabWidth', t("code-image-generator.tabWidth"), 2, 12)}
          {number('radius', t("code-image-generator.windowRadiusPx"), 0, 80)}
          {number('padding', t("code-image-generator.innerPaddingPx"), 12, 160)}
          {number('firstLine', t("code-image-generator.firstLineNumber"), 1, 999999)}
        </div>
        <StudioToggle label={t("code-image-generator.wrapInArtwork")} checked={settings.wrap} change={wrap => change({ wrap })} />
        {back.kind !== 'image' && canvasSize}
        <div className={s.marks}>
          <h4>{t("code-image-generator.lineMarks")}</h4>
          <p>{t("code-image-generator.useSourceLineNumbersForExample2")}</p>
          {([['emphasized', t("code-image-generator.emphasis")], ['added', t("code-image-generator.addedLines")], ['removed', t("code-image-generator.removedLines")]] as const)
            .map(([key, label]) => <TextField key={key} className={s.textField} label={label} maxLength={256}
              value={settings[key]} onChange={value => change({ [key]: value })} />)}
          <StudioToggle label={t("code-image-generator.dimOtherLines")} checked={settings.dim} change={dim => change({ dim })} />
        </div>
      </div>
    </details>
  </aside>;
}
