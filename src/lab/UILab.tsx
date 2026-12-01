import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Region } from '../config/region';
import { localizedPath, type Locale } from '../i18n/locale';
import { Button } from '../ui/Button';
import { SegmentedControl } from '../ui/SegmentedControl';
import WorkbenchShell from '../workbench/WorkbenchShell';
import form from '../workbench/form-tool-layout.module.scss';
import {
  Buttons, ColorControls, Feedback, Inputs, Motion, Overlays, Selection,
} from './GalleryControls';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import GalleryFiles from './GalleryFiles';
import type { LabMessages } from './messages';
import s from './UILab.module.scss';

const groups = [
  { label: 'galleryFoundation', ids: ['tokens', 'typography', 'motion'] },
  { label: 'galleryComponents', ids: ['buttons', 'selection', 'inputs', 'color', 'overlays', 'files', 'feedback'] },
  { label: 'galleryPatterns', ids: ['workbench'] },
] as const;
type SectionId = (typeof groups)[number]['ids'][number];

const sections = {
  tokens: { title: 'galleryTokens', summary: 'galleryTokensSummary' },
  typography: { title: 'galleryTypography', summary: 'galleryTypographySummary' },
  motion: { title: 'galleryMotion', summary: 'galleryMotionSummary' },
  buttons: { title: 'galleryButtons', summary: 'galleryButtonsSummary' },
  selection: { title: 'gallerySelection', summary: 'gallerySelectionSummary' },
  inputs: { title: 'galleryInputs', summary: 'galleryInputsSummary' },
  color: { title: 'galleryColor', summary: 'galleryColorSummary' },
  overlays: { title: 'galleryOverlays', summary: 'galleryOverlaysSummary' },
  files: { title: 'galleryFiles', summary: 'galleryFilesSummary' },
  feedback: { title: 'galleryFeedback', summary: 'galleryFeedbackSummary' },
  workbench: { title: 'galleryWorkbench', summary: 'galleryWorkbenchSummary' },
} as const satisfies Record<SectionId, { title: keyof LabMessages; summary: keyof LabMessages }>;

function selectedSection(): SectionId {
  const hash = window.location.hash.slice(1);
  return Object.hasOwn(sections, hash) ? hash as SectionId : 'selection';
}

const sampleTokens = [
  'page', 'workspace', 'surface', 'surface-panel', 'surface-floating', 'surface-hover', 'input-surface', 'border',
  'action', 'accent', 'focus', 'danger', 'positive', 'warning', 'info',
] as const;
const sampleSpaces = [4, 8, 12, 16, 24, 32] as const;
const sampleRadii = ['sm', 'md', 'lg', 'xl'] as const;
const sampleHeights = ['regular', 'compact'] as const;

function Tokens(props: GalleryContext) {
  return (
    <>
      <GalleryExample {...props} wide title={props.t.gallerySurfaces} source={['src/styles/tokens.scss']}
        consumers={[[props.t.galleryImageConverter, 'image-converter'], [props.t.galleryQrGenerator, 'qr-code-generator']]}
        snippet={'color: var(--t4f-text-primary);\nbackground-color: var(--t4f-surface-panel);'}>
        <ul className={s.swatches}>
          {sampleTokens.map(token => (
            <li key={token}>
              <span aria-hidden className={s.swatch} style={{ backgroundColor: `var(--t4f-${token})` }} />
              <code>{`--t4f-${token}`}</code>
            </li>
          ))}
        </ul>
      </GalleryExample>
      <GalleryExample {...props} wide title={props.t.gallerySpacing} source={['src/styles/tokens.scss', 'src/workbench/form-tool-layout.module.scss']}
        consumers={[[props.t.galleryImageConverter, 'image-converter']]}
        snippet={'display: grid;\ngap: var(--t4f-space-16);\nborder-radius: var(--t4f-radius-lg);'}>
        <ul className={s.spaces}>
          {sampleSpaces.map(space => (
            <li key={space}>
              <span aria-hidden style={{ inlineSize: `var(--t4f-space-${space})` }} />
              <code>{space} px</code>
            </li>
          ))}
        </ul>
        <ul className={s.swatches}>
          {sampleRadii.map(radius => (
            <li key={radius}>
              <span aria-hidden className={s.swatch} style={{ borderRadius: `var(--t4f-radius-${radius})` }} />
              <code>{`--t4f-radius-${radius}`}</code>
            </li>
          ))}
          {sampleHeights.map(density => (
            <li key={density}>
              <span aria-hidden className={s.swatch} style={{ blockSize: `var(--t4f-control-height-${density})`, minHeight: 0 }} />
              <code>{`--t4f-control-height-${density}`}</code>
            </li>
          ))}
        </ul>
      </GalleryExample>
    </>
  );
}

function Typography(props: GalleryContext) {
  const { t } = props;
  return (
    <GalleryExample {...props} wide title={t.galleryTypography} source={['src/styles/global.scss', 'src/components/site/ToolIntro.module.scss']}
      consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryRegexTester, 'regex-tester']]}
      snippet={'<h2>Preview</h2>\n<p>Design tools for the furry community.</p>\n<code>const quality = 80;</code>'}>
      <div className={s.typography}>
        <p className={s.typeTitle}>{t.galleryTypeTitle}</p>
        <p>{t.galleryTypeBody}</p>
        <p className={s.description}>{t.galleryTypeSecondary}</p>
        <code>const quality = 80;</code>
        <p lang="de">Vorschau der Dateiformate und Ausgabegrößen</p>
        <p lang="zh-Hant">預覽檔案格式與輸出大小</p>
        <p lang="ja">画像の出力サイズとファイル形式</p>
      </div>
    </GalleryExample>
  );
}

const workbenchHints = { form: 'galleryFormHint', batch: 'galleryBatchHint', canvas: 'galleryCanvasHint' } as const;

function Workbench(props: GalleryContext) {
  const { t } = props;
  const [advanced, setAdvanced] = useState(false);
  const [preview, setPreview] = useState<boolean>();
  return (
    <>
      <GalleryExample {...props} wide title="WorkbenchShell / TextWorkbench"
        source={['src/workbench/WorkbenchShell.tsx', 'src/workbench/form-tool-layout.module.scss', 'src/ui/text-editor/TextWorkbench.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryTextCleaner, 'text-cleaner']]}
        snippet={'<WorkbenchShell mode="form" formWidth="wide" labels={labels} right={settings}>\n  {preview}\n</WorkbenchShell>'}>
        <ul className={s.patterns}>
          {(['form', 'batch', 'canvas'] as const).map(mode => (
            <li key={mode}>
              <h3>{t[mode]}</h3>
              <p className={s.description}>{t[workbenchHints[mode]]}</p>
              <a className={s.link} href={`/lab/${mode}/`}>{t.galleryOpenExample} · {t[mode]}</a>
            </li>
          ))}
          <li>
            <h3>{t.galleryTextWorkbench}</h3>
            <p className={s.description}>{t.galleryTextHint}</p>
            <a className={s.link} href={localizedPath('/tools/text-cleaner/', props.region, props.locale)}>{t.galleryTextCleaner}</a>
          </li>
        </ul>
      </GalleryExample>
      <GalleryExample {...props} wide title={t.gallerySettingsPanel}
        source={['src/workbench/form-tool-layout.module.scss', 'src/styles/_workbench-recipes.scss']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryZipManager, 'zip-manager']]}
        snippet={'<section className={form.settingsPanel}>\n  <header className={form.settingsHeader}>\n    <h3 className={form.settingsTitle}>Settings</h3>\n    <SegmentedControl {...modeProps} />\n  </header>\n  <div className={styles.row}>{actions}</div>\n</section>'}>
        <section className={form.settingsPanel} aria-labelledby="gallery-settings-title">
          <header className={form.settingsHeader}>
            <h3 id="gallery-settings-title" className={form.settingsTitle}>{t.gallerySettings}</h3>
            <SegmentedControl label={t.gallerySettings} value={advanced} onValueChange={setAdvanced}
              items={[{ value: false, label: t.galleryQuick }, { value: true, label: t.galleryAdvanced }]} />
          </header>
          <div className={s.row}>
            <Button variant="primary" onClick={() => setPreview(advanced)}>{t.preview}</Button>
            <Button variant="ghost" onClick={() => { setAdvanced(false); setPreview(undefined); }}>{t.reset}</Button>
          </div>
          {preview !== undefined && <p className={s.description} role="status">
            {t.galleryPreview} · {preview ? t.galleryAdvanced : t.galleryQuick}
          </p>}
        </section>
      </GalleryExample>
    </>
  );
}

const content = {
  tokens: Tokens, typography: Typography, motion: Motion, buttons: Buttons, selection: Selection, inputs: Inputs,
  color: ColorControls, overlays: Overlays, files: GalleryFiles, feedback: Feedback, workbench: Workbench,
} satisfies Record<SectionId, (props: GalleryContext) => ReactNode>;

export default function UILab({
  t, header, locale = 'zh', region = 'cn',
}: { t: LabMessages; header: ReactNode; locale?: Locale; region?: Region }) {
  const [active, setActive] = useState<SectionId>('selection');
  const panel = useRef<HTMLElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    setActive(selectedSection());
    const onHashChange = () => {
      setActive(selectedSection());
      panel.current?.scrollIntoView?.({ block: 'start' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const menu = navigation.current;
    const selected = menu?.querySelector('[aria-current="location"]');
    if (!menu || !selected || menu.scrollWidth <= menu.clientWidth) return;
    const itemBounds = selected.getBoundingClientRect();
    const menuBounds = menu.getBoundingClientRect();
    if (itemBounds.left < menuBounds.left || itemBounds.right > menuBounds.right)
      menu.scrollLeft += itemBounds.left - menuBounds.left;
  }, [active]);

  const section = sections[active];
  const Section = content[active];
  return (
    <WorkbenchShell mode="custom" labels={t} header={header}>
      <div data-ui-lab className={s.layout}>
        <aside className={s.sidebar}>
          <p className={s.galleryName}>{t.ui}</p>
          <nav ref={navigation} aria-label={t.galleryNavigation} className={s.navigation}>
            {groups.map(({ label, ids }) => (
              <div className={s.navGroup} key={label} role="group" aria-label={t[label]}>
                <p className={s.navLabel} aria-hidden="true">{t[label]}</p>
                <ul className={s.navList}>
                  {ids.map(id => (
                    <li key={id}>
                      <a href={`#${id}`} aria-current={active === id ? 'location' : undefined} className={s.navLink}>
                        {t[sections[id].title]}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>
        <section ref={panel} id={active} data-gallery-section={active} aria-labelledby="gallery-section-title" className={s.panel}>
          <header className={s.sectionHeader}>
            <h1 id="gallery-section-title">{t[section.title]}</h1>
            <p className={s.description}>{t[section.summary]}</p>
          </header>
          <div className={s.examples}>
            <Section key={active} t={t} locale={locale} region={region} />
          </div>
        </section>
      </div>
    </WorkbenchShell>
  );
}
