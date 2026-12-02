import { translator } from '../../i18n/runtime';
import { lazy, Suspense, useEffect, useState } from 'react';
import type { ToolProps } from '../types';
import { Frame } from '../general/ui';
import { resolveImageLimits } from '../image/limits';
import { createSvgNamer } from './core';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Rasterize } from './Rasterize';
import notice from './svg-converter.NOTICE.txt?url&no-inline';
import s from './studio.module.scss';

const BitmapStudio = lazy(() => import('./BitmapStudio'));
type Mode = 'rasterize' | 'vectorize' | 'embed';

export default function SvgConverter({ locale }: ToolProps) {
  const [mode, setMode] = useState<Mode>('rasterize');
  const [visited, setVisited] = useState<ReadonlySet<Mode>>(new Set(['rasterize']));
  const [nameOutput] = useState(createSvgNamer);
  const [limits, setLimits] = useState(resolveImageLimits);
  useEffect(() => {
    setLimits(resolveImageLimits({
      userAgent: navigator.userAgent,
      mobile: (navigator as Navigator & { userAgentData?: { mobile: boolean } }).userAgentData?.mobile,
      coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    }));
  }, []);
  const t = translator(locale);
  const items: { value: Mode; label: string }[] = [
    { value: 'rasterize', label: t("svg-converter.rasterize") },
    { value: 'vectorize', label: t("svg-converter.vectorize2") },
    { value: 'embed', label: t("svg-converter.embed") },
  ];
  return <Frame locale={locale}>
    <div className={s.stack} data-svg-converter-studio data-svg-license={notice}>
      <SegmentedControl unstyled buttonFeedback density="compact" className={`${s.choice} ${s.modeNav}`} label={t("svg-converter.conversionMode")} value={mode} items={items}
        onValueChange={next => { setMode(next); setVisited(previous => previous.has(next) ? previous : new Set([...previous, next])); }}/>
      <div hidden={mode !== 'rasterize'}><Rasterize locale={locale} t={t} imageLimits={limits} nameOutput={nameOutput}/></div>
      {(['vectorize', 'embed'] as const).map(kind => visited.has(kind) &&
        <div key={kind} hidden={mode !== kind}>
          <Suspense fallback={<p role="status" className={s.status}>{t("svg-converter.loadingWorkspace")}</p>}>
            <BitmapStudio embed={kind === 'embed'} locale={locale} t={t} limits={limits} nameOutput={nameOutput}/>
          </Suspense>
        </div>)}
    </div>
  </Frame>;
}
