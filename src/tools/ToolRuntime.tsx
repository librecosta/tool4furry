import s from './ToolRuntime.module.scss';
import { type Locale } from '../i18n/locale';
import { Component, lazy, Suspense, useMemo, type ReactNode } from 'react';
import type { Region } from '../config/region';
import type { ToolChromeMessages } from '../i18n/messages';
import { installMessages } from '../i18n/runtime';
import type { MessageProjection } from '../i18n/translator';
import { toolLoaders } from './loaders';
import { UiProvider } from '../ui/UiProvider';
import ToolPageFrame from './ToolPageFrame';
import type { LanguageMenuData } from '../site/language';
import type { ToolboxDisclosureData } from '../site/toolbox-navigation';
import type { WorkspaceMode } from './types';
class LoadBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export default function ToolRuntime({
  toolId,
  region,
  locale,
  intro,
  navigation,
  toolbox,
  labels: t,
  title,
  mode,
  messageProjection,
}: {
  toolId: string;
  region: Region; locale: Locale;
  intro?: ReactNode;
  navigation: LanguageMenuData;
  toolbox: ToolboxDisclosureData;
  labels: ToolChromeMessages;
  title: string;
  mode: WorkspaceMode;
  messageProjection: MessageProjection;
}) {
  const Tool = useMemo(() => {
    installMessages(locale, messageProjection);
    const loader = toolLoaders[toolId];
    return loader ? lazy(loader) : null;
  }, [toolId, locale, messageProjection]);
  const statusStyle = [
    s.status,
    mode === 'canvas' && !intro && s.canvasStatus,
  ].filter(Boolean).join(' ');
  const fallback = (
    <p role="alert" className={statusStyle}>
      {t.unavailable}
    </p>
  );
  return (
    <UiProvider labels={t}>
      <ToolPageFrame
        region={region} locale={locale}
        mode={mode}
        title={title}
        currentToolId={toolId}
        intro={intro}
        navigation={navigation}
        toolbox={toolbox}
        labels={t}
      >
        <div data-tool-runtime={toolId}>
          <LoadBoundary key={toolId} fallback={fallback}>
            <Suspense
              fallback={
                <p role="status" className={`${statusStyle} ${s.loading}`}>
                  {t.loading}
                </p>
              }
            >
              {Tool ? <Tool region={region} locale={locale} /> : fallback}
            </Suspense>
          </LoadBoundary>
        </div>
      </ToolPageFrame>
    </UiProvider>
  );
}
