import { type Locale } from '../i18n/locale';
import type { Region } from '../config/region';
import type { LabMode } from './routes';
import { getLabMessages } from './messages';
import ToolPageFrame from '../tools/ToolPageFrame';
import LabMenu from './LabMenu';
import CanvasDemo from './CanvasDemo';
import FormDemo from './FormDemo';
import BatchDemo from './BatchDemo';
import FilesLab from './FilesLab';
import HeroEffectsLab from './hero-effects/HeroEffectsLab';
import { lazy, Suspense } from 'react';
import type { ToolChromeMessages } from '../i18n/messages';
import type { LanguageMenuData } from '../site/language';
import type { ToolboxDisclosureData } from '../site/toolbox-navigation';

const UILab = lazy(() => import('./UILab'));
const BackgroundRemovalLab = lazy(() => import('./BackgroundRemovalLab'));
const ImageFusionLab = lazy(() => import('./image-fusion/ImageFusionLab'));

export default function WorkbenchLab({
  mode,
  region,
  locale,
  navigation,
  toolbox,
  labels,
}: {
  mode: LabMode;
  region: Region; locale: Locale;
  navigation: LanguageMenuData;
  toolbox: ToolboxDisclosureData;
  labels: ToolChromeMessages;
}) {
  const t = getLabMessages(locale);
  return (
    <ToolPageFrame
      region={region} locale={locale}
      mode={mode === 'canvas' || mode === 'form' || mode === 'batch' ? mode : 'custom'}
      title={mode === 'image-fusion' || mode === 'ui' ? t[mode] : `DEMO · ${t[mode]}`}
      intro={mode === 'ui' ? <></> : undefined}
      debug={<LabMenu mode={mode} t={t} />}
      navigation={navigation}
      toolbox={toolbox}
      labels={labels}
    >
      {mode === 'canvas' ? (
        <CanvasDemo t={t} header={null} />
      ) : mode === 'form' ? (
        <FormDemo t={t} header={null} />
      ) : mode === 'batch' ? (
        <BatchDemo t={t} header={null} />
      ) : mode === 'ui' ? (
        <Suspense fallback={<p role="status">{labels.loading}</p>}>
          <UILab t={t} header={null} locale={locale} region={region} />
        </Suspense>
      ) : mode === 'files' ? (
        <FilesLab t={t} header={null} />
      ) : mode === 'background-remover' ? (
        <Suspense fallback={<p role="status">{labels.loading}</p>}>
          <BackgroundRemovalLab locale={locale} />
        </Suspense>
      ) : mode === 'image-fusion' ? (
        <Suspense fallback={<p role="status">{labels.loading}</p>}>
          <ImageFusionLab locale={locale} />
        </Suspense>
      ) : (
        <HeroEffectsLab locale={locale} />
      )}
    </ToolPageFrame>
  );
}
