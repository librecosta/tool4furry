import { Popover } from '@base-ui/react/popover';
import { GearIcon, RepeatIcon, RulerIcon, SquareIcon } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import type { Translate } from '../../i18n/runtime';
import { CanvasToolButton } from '../image/CanvasToolButton';
import type { Lanyard, LanyardSide } from './badge-document';
import { effectiveLanyardPrint } from './badge-export-spec';
import s from './workshop.module.scss';

const settingsLabels = {
  size: 'fursona-badge-workshop.ribbonSpecs',
  outer: 'fursona-badge-workshop.outerPrintSettings',
  inner: 'fursona-badge-workshop.innerPrintSettings',
} as const;
const sideLabels = { outer: 'fursona-badge-workshop.outer', inner: 'fursona-badge-workshop.inner' } as const;
const settingsMenus = ['size', 'outer', 'inner'] as const;
type RibbonMenu = (typeof settingsMenus)[number];
export type RibbonPreviewMode = 'repeat' | 'unit';

function drawRibbon(canvas: HTMLCanvasElement | null, tile: HTMLCanvasElement | null,
  period: number, length: number, width: number) {
  if (!canvas || !tile) return;
  // Use the same pixel density for both sides and locate each tile in millimeters.
  const pixels = Math.round(length * 3);
  const height = Math.round(width * 3);
  if (canvas.width !== pixels) canvas.width = pixels;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext('2d', { alpha: false });
  const tileWidth = period * pixels / length;
  for (let index = 0; index * period < length; index++) {
    context?.drawImage(tile, index * tileWidth, 0, tileWidth, height);
  }
}

export function LanyardRibbon({ lanyard, outerTexture, innerTexture, repaint, mode, setMode, settings, commitPending, locale, t }: {
  lanyard: Lanyard;
  outerTexture: RefObject<HTMLCanvasElement | null>;
  innerTexture: RefObject<HTMLCanvasElement | null>;
  repaint: RefObject<((side: LanyardSide) => void) | null>;
  mode: RibbonPreviewMode;
  setMode: (mode: RibbonPreviewMode) => void;
  settings: Record<RibbonMenu, ReactNode>;
  commitPending: () => void;
  locale: string;
  t: Translate;
}) {
  const id = useId();
  const outer = useRef<HTMLCanvasElement>(null);
  const inner = useRef<HTMLCanvasElement>(null);
  const [menu, setMenu] = useState<RibbonMenu>();
  const { width, length, reuseOuter } = lanyard;
  const outerPeriod = lanyard.outer.period;
  const innerPeriod = effectiveLanyardPrint(lanyard, 'inner').period;
  const repeatLength = Math.min(length, 3 * Math.max(outerPeriod, innerPeriod));
  const outerLength = mode === 'repeat' ? repeatLength : outerPeriod;
  const innerLength = mode === 'repeat' ? repeatLength : innerPeriod;
  const triggerId = (value: RibbonMenu) => `${id}-${value}`;
  const format = new Intl.NumberFormat(locale);

  useEffect(() => {
    const paintOuter = () => drawRibbon(outer.current, outerTexture.current, outerPeriod, outerLength, width);
    const paintInner = () => drawRibbon(inner.current, (reuseOuter ? outerTexture : innerTexture).current, innerPeriod, innerLength, width);
    repaint.current = side => {
      if (side === 'outer') paintOuter();
      if (side === 'inner' || reuseOuter) paintInner();
    };
    paintOuter();
    paintInner();
    return () => { repaint.current = null; };
  }, [outerTexture, innerTexture, repaint, outerPeriod, innerPeriod, outerLength, innerLength, width, reuseOuter]);

  function trigger(value: RibbonMenu, icon: typeof GearIcon) {
    return <CanvasToolButton label={t(settingsLabels[value])} icon={icon}
      render={button => <Popover.Trigger id={triggerId(value)} render={button} />} />;
  }

  function row(side: LanyardSide, span: number, canvas: RefObject<HTMLCanvasElement | null>) {
    const label = t(sideLabels[side]);
    return <section className={s.ribbonRow} aria-label={label}>
      <header className={s.ribbonRowHeader}>
        <h2 className={s.panelTitle}>{label}</h2>
        {trigger(side, GearIcon)}
      </header>
      <canvas ref={canvas} className={s.ribbonCanvas} data-lanyard-print={side} role="img" aria-label={label}
        style={{ '--ribbon-span': span, '--ribbon-width': width } as CSSProperties} />
    </section>;
  }

  return <Popover.Root onOpenChange={(open, details) => {
    commitPending();
    if (open) setMenu(settingsMenus.find(value => triggerId(value) === details.trigger?.id));
  }}>
    <div className={`${s.viewportTools} ${s.shapeTools}`} role="group" aria-label={t('fursona-badge-workshop.lanyardPreview')}>
      <CanvasToolButton label={t('fursona-badge-workshop.repeatedPrint')} icon={RepeatIcon}
        pressed={mode === 'repeat'} onClick={() => setMode('repeat')} />
      <CanvasToolButton label={t('fursona-badge-workshop.printUnit')} icon={SquareIcon}
        pressed={mode === 'unit'} onClick={() => setMode('unit')} />
      {trigger('size', RulerIcon)}
    </div>
    <div className={s.ribbonStage}>
      <div className={s.ribbonScroll} tabIndex={0} role="region" aria-label={t('fursona-badge-workshop.lanyardPreview')}>
        <div className={s.ribbonTrack}>
          {row('outer', outerLength, outer)}
          {row('inner', innerLength, inner)}
        </div>
      </div>
      <p className={s.dimensions}>{t('fursona-badge-workshop.ribbonMeasurements', {
        width: format.format(width), length: format.format(length),
      })}</p>
    </div>
    <Popover.Portal>
      <Popover.Positioner side={menu === 'inner' ? 'top' : 'bottom'} align="end" sideOffset={8} collisionPadding={12}
        collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'none' }} className={s.positioner}>
        <Popover.Popup className={s.shapePopup}>
          {menu && <>
            <Popover.Title className={s.panelTitle}>{t(settingsLabels[menu])}</Popover.Title>
            {settings[menu]}
          </>}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
