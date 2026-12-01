import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { defaultTheme } from '../styles/theme';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { SegmentedControl } from '../ui/SegmentedControl';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { useToast } from '../ui/Toast';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import type { LabMessages } from './messages';
import gallery from './UILab.module.scss';
import s from './GalleryTokens.module.scss';

const accentSteps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const neutralSteps = [0, ...accentSteps];
const sampleSpaces = [4, 8, 12, 16, 24, 32];
const sampleRadii = ['sm', 'md', 'lg', 'xl'];
const sampleHeights = ['regular', 'compact'];

const paletteOptions = {
  lavender: 'galleryLavender', ocean: 'galleryOcean', mint: 'galleryMint',
  rose: 'galleryRose', amber: 'galleryAmber',
} as const satisfies Record<string, keyof LabMessages>;
type Palette = keyof typeof paletteOptions;

const surfaces = ['page', 'workspace', 'surface', 'surface-panel', 'surface-floating', 'surface-muted', 'surface-hover', 'input-surface'];
const mapping = [
  'action', 'action-hover', 'action-pressed', 'on-action', 'action-tint', 'control-selected', 'control-selected-text',
  'accent', 'focus', 'text-primary', 'text-secondary', 'text-tertiary', 'surface-panel', 'input-surface',
  'surface-floating', 'brand',
];
const statusOptions = [
  { token: 'positive', type: 'success', label: 'galleryStatusPositive' },
  { token: 'info', type: 'info', label: 'galleryStatusInfo' },
  { token: 'warning', type: 'warning', label: 'galleryStatusWarning' },
  { token: 'danger', type: 'error', label: 'galleryStatusDanger' },
] as const;
const cssName = (token: string) => `--t4f-${token}`;
const cssColor = (token: string) => `var(${cssName(token)})`;

type Reading = { declared: string; computed: string };
function formatOpaqueColor(color: string) {
  const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
  const srgb = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(color);
  const channels = rgb?.slice(1).map(Number) ?? srgb?.slice(1).map(value => Math.round(Number(value) * 255));
  return channels ? `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('').toUpperCase()}` : color;
}

export default function GalleryTokens(props: GalleryContext) {
  const { t } = props;
  const toast = useToast();
  const board = useRef<HTMLDivElement>(null);
  const [palette, setPalette] = useState<Palette>(defaultTheme.colorTheme);
  const [readings, setReadings] = useState<Record<string, Reading>>({});
  const [name, setName] = useState(t.sampleLabel);
  const [choice, setChoice] = useState('png');
  const [checked, setChecked] = useState(true);
  const [selected, setSelected] = useState(true);
  const tokenSource = ['src/styles/tokens.scss', 'src/styles/_chromatic-palettes.scss'];
  const consumers = [[t.galleryImageConverter, 'image-converter'], [t.galleryQrGenerator, 'qr-code-generator']] as const;

  useEffect(() => {
    const root = document.documentElement;
    const refresh = () => {
      const theme = getComputedStyle(root);
      const next: Record<string, Reading> = {};
      for (const sample of board.current?.querySelectorAll<HTMLElement>('[data-gallery-color], [data-gallery-foreground]') ?? []) {
        const token = sample.dataset.galleryColor ?? sample.dataset.galleryForeground;
        if (!token || next[token]) continue;
        const style = getComputedStyle(sample);
        next[token] = {
          declared: theme.getPropertyValue(cssName(token)).trim(),
          computed: formatOpaqueColor(sample.dataset.galleryColor ? style.backgroundColor : style.color),
        };
      }
      setReadings(next);
    };
    const observer = new MutationObserver(refresh);
    observer.observe(root, { attributes: true, attributeFilter: ['data-appearance', 'data-color-theme'] });
    const restore = () => { root.dataset.colorTheme = defaultTheme.colorTheme; };
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) setPalette(defaultTheme.colorTheme); };
    window.addEventListener('pagehide', restore);
    window.addEventListener('pageshow', onPageShow);
    refresh();
    return () => {
      observer.disconnect();
      window.removeEventListener('pagehide', restore);
      window.removeEventListener('pageshow', onPageShow);
      restore();
    };
  }, []);

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.notify({ type: 'success', title: t.galleryColorCopied });
    } catch {
      toast.notify({ type: 'error', title: t.galleryCopyUnavailable });
    }
  }

  const swatch = (token: string, name = token) => {
    const reading = readings[token];
    return (
      <li key={token}>
        <button type="button" className={s.color} disabled={!reading}
          title={reading ? `${cssName(token)} · ${reading.declared}` : cssName(token)}
          aria-label={reading ? `${t.galleryCopyColor} ${name} ${reading.computed}` : name}
          onClick={() => { if (reading) void copy(reading.computed); }}>
          <span aria-hidden className={s.colorSample} data-gallery-color={token}
            data-matches-panel={reading !== undefined && reading.computed === readings['surface-panel']?.computed ? '' : undefined}
            style={{ '--lab-color': cssColor(token) } as CSSProperties} />
          <span className={s.colorName}>{name}</span>
          <code className={s.value}>{reading?.computed}</code>
        </button>
      </li>
    );
  };

  return (
    <div ref={board} className={s.board} data-gallery-tokens>
      <GalleryExample {...props} wide title={t.galleryNeutralPalette} source={tokenSource} consumers={consumers}
        snippet={'background-color: var(--t4f-surface-panel);'}>
        <ul className={s.scale}>{neutralSteps.map(step => swatch(`palette-neutral-${step}`, `Slate ${step}`))}</ul>
        <h3 className={gallery.sampleLabel}>{t.gallerySurfaces}</h3>
        <ul className={s.mapping}>{surfaces.map(token => swatch(token))}</ul>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.galleryAccentPalette} source={[...tokenSource, 'src/lab/GalleryTokens.module.scss']}
        consumers={consumers} snippet={'color: var(--t4f-accent);\nbackground-color: var(--t4f-control-selected);'}>
        <SegmentedControl label={t.galleryAccentPalette} value={palette} density="compact" className={s.palettePicker}
          items={(Object.keys(paletteOptions) as Palette[]).map(value => ({ value, label: t[paletteOptions[value]] }))}
          onValueChange={value => {
            document.documentElement.dataset.colorTheme = value;
            setPalette(value);
          }} />
        <ul className={s.scale}>{accentSteps.map(step => swatch(`palette-accent-${step}`, String(step)))}</ul>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.gallerySemanticMapping} source={tokenSource} consumers={consumers}
        snippet={'color: var(--t4f-on-action);\nbackground-color: var(--t4f-action);'}>
        <ul className={s.mapping}>{mapping.map(token => swatch(token))}</ul>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.gallerySemanticColors} source={tokenSource} consumers={consumers}
        snippet={'color: var(--t4f-positive);\nbackground-color: var(--t4f-positive-surface);'}>
        <ul className={s.statuses}>
          {statusOptions.map(({ token, label, type }) => (
            <li key={token}>
              <Button className={s.statusPreview} variant="ghost"
                style={{ '--lab-status': cssColor(token), '--lab-status-surface': cssColor(`${token}-surface`) } as CSSProperties}
                onClick={() => toast.notify({ type, title: t[label] })}>
                <span data-gallery-foreground={token}>{t[label]}</span>
              </Button>
              <div className={s.statusValues}>
                <code>{t.galleryForeground} {readings[token]?.computed}</code>
                <code>
                  <span hidden data-gallery-color={`${token}-surface`} style={{ backgroundColor: cssColor(`${token}-surface`) }} />
                  {t.galleryBackground} {readings[`${token}-surface`]?.computed}
                </code>
              </div>
            </li>
          ))}
        </ul>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.galleryTypographyColors} source={tokenSource} consumers={consumers}
        snippet={'color: var(--t4f-text-primary);\ncolor: var(--t4f-text-secondary);\ncolor: var(--t4f-text-tertiary);'}>
        <ul className={s.typeSamples}>
          {['page', 'workspace', 'surface-floating'].map(token => (
            <li key={token} className={s.typeSample} style={{ '--lab-color': cssColor(token) } as CSSProperties}>
              <code className={gallery.sampleLabel}>{token}</code>
              <p>{t.galleryTypeBody}</p>
              <p className={s.secondaryText}>{t.galleryTypeSecondary}</p>
              <p className={s.tertiaryText}>{t.galleryTypeTertiary}</p>
              <p className={s.accentText}>{t.galleryTypeAccent}</p>
            </li>
          ))}
        </ul>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.galleryComponentPreview}
        source={['src/ui/controls.module.scss', 'src/ui/SelectField.tsx', 'src/ui/Toast.tsx']} consumers={consumers}
        snippet={'<Button variant="primary">Apply</Button>\n<Button aria-pressed={selected}>Select</Button>'}>
        <div className={gallery.row}>
          <Button variant="primary" onClick={() => toast.notify({ type: 'success', title: t.successToast })}>{t.primary}</Button>
          <Button onClick={() => toast.notify({ type: 'info', title: t.infoToast })}>{t.secondary}</Button>
          <Button aria-pressed={selected} onClick={() => setSelected(value => !value)}>{t.select}</Button>
        </div>
        <div className={gallery.fieldGrid}>
          <TextField label={t.demoName} value={name} onChange={setName} />
          <SelectField label={t.batchSetting} value={choice} onValueChange={setChoice}
            options={[{ value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' }, { value: 'webp', label: 'WebP' }]} />
          <CheckboxField label={t.enabled} checked={checked} onCheckedChange={setChecked} />
        </div>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.gallerySpacing}
        source={[...tokenSource, 'src/workbench/form-tool-layout.module.scss']} consumers={consumers}
        snippet={'display: grid;\ngap: var(--t4f-space-16);\nborder-radius: var(--t4f-radius-lg);'}>
        <ul className={gallery.spaces}>
          {sampleSpaces.map(space => (
            <li key={space}>
              <span aria-hidden style={{ inlineSize: `var(--t4f-space-${space})` }} />
              <code>{space} px</code>
            </li>
          ))}
        </ul>
        <ul className={gallery.swatches}>
          {sampleRadii.map(radius => (
            <li key={radius}>
              <span aria-hidden className={gallery.swatch} style={{ borderRadius: `var(--t4f-radius-${radius})` }} />
              <code>{`--t4f-radius-${radius}`}</code>
            </li>
          ))}
          {sampleHeights.map(density => (
            <li key={density}>
              <span aria-hidden className={gallery.swatch} style={{ blockSize: `var(--t4f-control-height-${density})`, minHeight: 0 }} />
              <code>{`--t4f-control-height-${density}`}</code>
            </li>
          ))}
        </ul>
      </GalleryExample>
    </div>
  );
}
