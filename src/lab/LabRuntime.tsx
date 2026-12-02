import { type Locale } from '../i18n/locale';
import { lazy, Suspense } from 'react';
import type { ToolChromeMessages } from '../i18n/messages';
import { installMessages } from '../i18n/runtime';
import type { MessageProjection } from '../i18n/translator';
import type { Region } from '../config/region';
import type { LabMode } from './routes';
import { UiProvider } from '../ui/UiProvider';
import type { LanguageMenuData } from '../site/language';
import type { ToolboxDisclosureData } from '../site/toolbox-navigation';
// Build cannot reach demo implementations, even when Astro scans island entries.
const Lab = import.meta.env.DEV ? lazy(() => import('./WorkbenchLab')) : null;
export default function LabRuntime({
  mode,
  region,
  locale,
  navigation,
  toolbox,
  labels,
  messageProjection,
}: {
  mode: LabMode;
  region: Region; locale: Locale;
  navigation: LanguageMenuData;
  toolbox: ToolboxDisclosureData;
  labels: ToolChromeMessages;
  messageProjection: MessageProjection;
}) {
  if (Lab) installMessages(locale, messageProjection);
  return Lab ? (
    <UiProvider labels={labels}>
      <Suspense fallback={<p role="status">{labels.loading}</p>}>
        <Lab mode={mode} region={region} locale={locale} navigation={navigation} toolbox={toolbox} labels={labels} />
      </Suspense>
    </UiProvider>
  ) : null;
}
