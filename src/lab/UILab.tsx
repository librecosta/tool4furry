import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Region } from '../config/region';
import { localizedPath, type Locale } from '../i18n/locale';
import { defaultTheme } from '../styles/theme';
import { Button } from '../ui/Button';
import { ComparisonDivider } from '../ui/ComparisonDivider';
import { SegmentedControl } from '../ui/SegmentedControl';
import WorkbenchShell from '../workbench/WorkbenchShell';
import form from '../workbench/form-tool-layout.module.scss';
import {
  Buttons, ColorControls, Feedback, Inputs, Motion, Overlays, Selection,
} from './GalleryControls';
import { GalleryExample, type GalleryContext } from './GalleryExample';
import GalleryCatalog from './GalleryCatalog';
import { ComboboxDemo } from './GalleryChoices';
import { DisclosureExamples } from './GalleryDisclosure';
import { GalleryFeedback } from './GalleryFeedback';
import { GalleryCanvasPreview, GalleryMediaControls } from './GalleryMediaControls';
import GalleryFiles from './GalleryFiles';
import { MenuExamples } from './GalleryMenus';
import { GalleryIconography, GalleryNative } from './GalleryNative';
import GalleryTokens, { type GalleryPalette } from './GalleryTokens';
import type { LabMessages } from './messages';
import s from './UILab.module.scss';

const groups = [
  { label: 'galleryFoundation', ids: ['tokens', 'typography', 'iconography', 'motion', 'native'] },
  { label: 'galleryActions', ids: ['buttons', 'menus'] },
  { label: 'gallerySelectionGroup', ids: ['selection'] },
  { label: 'galleryInputsGroup', ids: ['inputs', 'combobox', 'color'] },
  { label: 'galleryDisclosureGroup', ids: ['disclosure'] },
  { label: 'galleryOverlaysGroup', ids: ['overlays'] },
  { label: 'galleryFeedbackGroup', ids: ['feedback'] },
  { label: 'galleryDataNavigation', ids: ['catalog'] },
  { label: 'galleryPatterns', ids: ['files', 'workbench'] },
] as const;
type SectionId = (typeof groups)[number]['ids'][number];

const sections = {
  tokens: { title: 'galleryTokens', summary: 'galleryTokensSummary' },
  typography: { title: 'galleryTypography', summary: 'galleryTypographySummary' },
  iconography: { title: 'galleryIconography', summary: 'galleryIconographySummary' },
  motion: { title: 'galleryMotion', summary: 'galleryMotionSummary' },
  native: { title: 'galleryNative', summary: 'galleryNativeSummary' },
  buttons: { title: 'galleryButtons', summary: 'galleryButtonsSummary' },
  menus: { title: 'galleryMenus', summary: 'galleryMenusSummary' },
  selection: { title: 'gallerySelection', summary: 'gallerySelectionSummary' },
  inputs: { title: 'galleryInputs', summary: 'galleryInputsSummary' },
  combobox: { title: 'galleryCombobox', summary: 'galleryComboboxSummary' },
  color: { title: 'galleryColor', summary: 'galleryColorSummary' },
  disclosure: { title: 'galleryDisclosure', summary: 'galleryDisclosureSummary' },
  overlays: { title: 'galleryOverlays', summary: 'galleryOverlaysSummary' },
  files: { title: 'galleryFiles', summary: 'galleryFilesSummary' },
  feedback: { title: 'galleryFeedback', summary: 'galleryFeedbackSummary' },
  catalog: { title: 'galleryCatalog', summary: 'galleryCatalogSummary' },
  workbench: { title: 'galleryWorkbench', summary: 'galleryWorkbenchSummary' },
} as const satisfies Record<SectionId, { title: keyof LabMessages; summary: keyof LabMessages }>;

function selectedSection(): SectionId {
  const hash = window.location.hash.slice(1);
  return Object.hasOwn(sections, hash) ? hash as SectionId : 'selection';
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

function ComparisonExample(props: GalleryContext) {
  const { locale, t } = props;
  const zh = locale === 'zh';
  const host = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [value, setValue] = useState(50);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setViewport({ width, height });
    });
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return <GalleryExample {...props} title={zh ? '前后对比分隔线' : 'Before / After Divider'}
    source={['src/ui/ComparisonDivider.tsx', 'src/ui/ComparisonDivider.module.scss']}
    consumers={[[t.galleryBackgroundRemover, 'background-remover'],
      [zh ? 'Telegram 贴纸制作' : 'Telegram Sticker Maker', 'telegram-sticker-maker']]}
    snippet={'<ComparisonDivider label="Comparison position" beforeLabel="Before" afterLabel="After"\n  frame={frame} viewport={viewport} value={value} onChange={setValue} />'}>
    <div ref={host} className={s.comparisonStage}>
      <div className={s.comparisonAfter} style={{ clipPath: `inset(0 0 0 ${value}%)` }} aria-hidden />
      {viewport.width > 0 && <ComparisonDivider label={zh ? '对比分隔线位置' : 'Comparison position'}
        beforeLabel={zh ? '之前' : 'Before'} afterLabel={zh ? '之后' : 'After'}
        viewport={viewport} frame={{ ...viewport, left: 0, top: 0 }} value={value} onChange={setValue} />}
    </div>
  </GalleryExample>;
}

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
      <GalleryExample {...props} wide title={t.gallerySettingsPanel + ' · ' + t.galleryQuick + ' / ' + t.galleryAdvanced}
        source={['src/workbench/form-tool-layout.module.scss', 'src/styles/_workbench-recipes.scss', 'src/ui/SegmentedControl.tsx']}
        consumers={[[t.galleryImageConverter, 'image-converter'], [t.galleryZipManager, 'zip-manager'],
          [t.galleryVideoToAudio, 'video-to-audio'], [t.galleryAudioVideoToText, 'audio-video-to-text']]}
        snippet={'<section className={form.settingsPanel}>\n  <header className={form.settingsHeader}>\n    <h3 className={form.settingsTitle}>Settings</h3>\n    <SegmentedControl {...modeProps} density="compact" />\n  </header>\n  <div className={styles.row}>{actions}</div>\n</section>'}>
        <section className={form.settingsPanel} aria-labelledby="gallery-settings-title">
          <header className={form.settingsHeader}>
            <h3 id="gallery-settings-title" className={form.settingsTitle}>{t.gallerySettings}</h3>
            <SegmentedControl label={t.gallerySettings} density="compact" value={advanced} onValueChange={setAdvanced}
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
      <ComparisonExample {...props} />
      <GalleryCanvasPreview {...props} />
      <GalleryMediaControls {...props} />
    </>
  );
}

function FeedbackSection(props: GalleryContext) {
  return <><Feedback {...props} /><GalleryFeedback {...props} /></>;
}

const content = {
  typography: Typography, iconography: GalleryIconography, motion: Motion, native: GalleryNative,
  buttons: Buttons, menus: MenuExamples, selection: Selection, inputs: Inputs, combobox: ComboboxDemo,
  color: ColorControls, disclosure: DisclosureExamples, overlays: Overlays, files: GalleryFiles,
  feedback: FeedbackSection, catalog: GalleryCatalog, workbench: Workbench,
} satisfies Record<Exclude<SectionId, 'tokens'>, (props: GalleryContext) => ReactNode>;

export default function UILab({
  t, header, locale = 'zh', region = 'cn',
}: { t: LabMessages; header: ReactNode; locale?: Locale; region?: Region }) {
  const [active, setActive] = useState<SectionId>('selection');
  const [palette, setPalette] = useState<GalleryPalette>(defaultTheme.colorTheme);
  const panel = useRef<HTMLElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const restore = () => { root.dataset.colorTheme = defaultTheme.colorTheme; };
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) setPalette(defaultTheme.colorTheme); };
    window.addEventListener('pagehide', restore);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.removeEventListener('pagehide', restore);
      window.removeEventListener('pageshow', onPageShow);
      restore();
    };
  }, []);

  useEffect(() => { document.documentElement.dataset.colorTheme = palette; }, [palette]);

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
    if (!menu || !selected) return;
    const itemBounds = selected.getBoundingClientRect();
    const menuBounds = menu.getBoundingClientRect();
    if (menu.scrollWidth > menu.clientWidth && (itemBounds.left < menuBounds.left || itemBounds.right > menuBounds.right))
      menu.scrollLeft += itemBounds.left - menuBounds.left;

    const sidebar = menu.parentElement;
    if (sidebar && sidebar.scrollHeight > sidebar.clientHeight) {
      const sidebarBounds = sidebar.getBoundingClientRect();
      if (itemBounds.top < sidebarBounds.top || itemBounds.bottom > sidebarBounds.bottom)
        sidebar.scrollTop += itemBounds.top - sidebarBounds.top;
    }
  }, [active]);

  const section = sections[active];
  const Section = active === 'tokens' ? undefined : content[active];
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
            {Section ? <Section key={active} t={t} locale={locale} region={region} /> : (
              <GalleryTokens t={t} locale={locale} region={region} palette={palette} onPaletteChange={setPalette} />
            )}
          </div>
        </section>
      </div>
    </WorkbenchShell>
  );
}
