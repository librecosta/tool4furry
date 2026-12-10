import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { ArrowCounterClockwiseIcon, ArrowsClockwiseIcon, CornersOutIcon, CubeFocusIcon, FlipHorizontalIcon,
  HandPalmIcon, IdentificationBadgeIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { InlineAlert } from '../../ui/InlineAlert';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { faceLayout, faceText, renderFace, renderLanyard, type ArtworkSize, type BadgeQr, type FaceArt } from './artwork';
import { BadgeAppearanceTools } from './BadgeAppearanceTools';
import type { BadgeDocument, BadgeFace, BadgeSide, Finish, LanyardPrint, LanyardSide, WorkshopView } from './badge-document';
import { badgeSurface, faceCutoutCss, type BadgeSurface } from './badge-outline';
import { cameraViews, createBadgeScene, type BadgeObservation, type BadgeScene, type CameraMode, type CameraView } from './badge-scene';
import { FlatArtwork, type ArtworkDrag } from './FlatArtwork';
import s from './workshop.module.scss';

const cameraActions = {
  front: { label: 'fursona-badge-workshop.frontView', icon: IdentificationBadgeIcon },
  back: { label: 'fursona-badge-workshop.backView', icon: FlipHorizontalIcon },
  focus: { label: 'fursona-badge-workshop.focus', icon: CubeFocusIcon },
  full: { label: 'fursona-badge-workshop.full', icon: CornersOutIcon },
} as const;

const viewportLabels = {
  '3d': 'fursona-badge-workshop.viewport',
  front: 'fursona-badge-workshop.front',
  back: 'fursona-badge-workshop.back',
  lanyard: 'fursona-badge-workshop.lanyardPreview',
} as const;

function paint(canvas: HTMLCanvasElement, text: string, draw: (font: string) => void) {
  const font = getComputedStyle(canvas).fontFamily;
  draw(font);
  // The artwork can introduce glyph subsets the page itself has never shown.
  const sample = `700 32px ${font}`;
  let active = true;
  if (text && !document.fonts.check(sample, text)) {
    void document.fonts.load(sample, text).then(() => {
      if (active) draw(font);
    }, () => { /* Keep the already-painted font fallback. */ });
  }
  return () => { active = false; };
}

function useFaceArtwork(side: BadgeSide, target: RefObject<HTMLCanvasElement | null>,
  scene: RefObject<BadgeScene | null>, surface: BadgeSurface, face: BadgeFace, assets: FaceArt, contourColor?: string,
  qr?: BadgeQr | null) {
  const { image, background } = assets;
  useEffect(() => {
    const canvas = target.current;
    if (!canvas) return;
    const text = face.image && face.imageComposition.placement === 'full' ? '' : faceText(face.info).map(line => line.value).join(' ');
    return paint(canvas, text, font => {
      renderFace(canvas, surface, face, { image, background }, qr, font, 960, side, contourColor);
      scene.current?.updateArtwork(side);
    });
  }, [side, target, scene, surface, face, image, background, contourColor, qr]);
}

const repeatCount = 3;

function previewRepeats(unit: HTMLCanvasElement | null, output: HTMLCanvasElement | null) {
  if (!unit || !output) return;
  output.width = unit.width * repeatCount;
  output.height = unit.height;
  const context = output.getContext('2d', { alpha: false });
  if (!context) return;
  for (let index = 0; index < repeatCount; index++) context.drawImage(unit, unit.width * index, 0);
}

function useLanyardArtwork(side: LanyardSide, target: RefObject<HTMLCanvasElement | null>,
  repeats: RefObject<HTMLCanvasElement | null>, shown: RefObject<LanyardSide>, scene: RefObject<BadgeScene | null>,
  width: number, print: LanyardPrint | null, image?: ImageBitmap) {
  useEffect(() => {
    const canvas = target.current;
    if (!canvas) return;
    if (!print) {
      canvas.width = canvas.height = 1;
      return;
    }
    return paint(canvas, print.mode === 'typography' ? print.text : '', font => {
      renderLanyard(canvas, print, width, image, font, 768);
      scene.current?.updateArtwork(side, print.period);
      if (shown.current === side) previewRepeats(canvas, repeats.current);
    });
  }, [side, target, repeats, shown, scene, width, print, image]);
}

export function BadgePreview({ design, art, qrs, activeView, observation, move, finishMove, lanyardSide, patterns, locale, t,
  productCapture, onProductViewport, changeFinish, changeObservation, toggleLanyard, shapeTools }: {
  design: BadgeDocument; art: Record<BadgeSide, FaceArt>; qrs: Record<BadgeSide, BadgeQr | null | undefined>;
  activeView: WorkshopView;
  observation: BadgeObservation;
  changeFinish: (value: Finish) => void;
  changeObservation: (change: Partial<BadgeObservation>) => void;
  toggleLanyard: () => void;
  shapeTools: ReactNode;
  move: (side: BadgeSide, x: number, y: number, preview: boolean) => void;
  finishMove: (side: BadgeSide, cancel: boolean) => void;
  lanyardSide: LanyardSide; patterns: Record<LanyardSide, ImageBitmap | undefined>; locale: string; t: Translate;
  productCapture: RefObject<BadgeScene['capture'] | null>; onProductViewport: (size?: ArtworkSize) => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const outer = useRef<HTMLCanvasElement>(null);
  const inner = useRef<HTMLCanvasElement>(null);
  const repeats = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BadgeScene>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [view, setView] = useState<CameraView>('focus');
  const [mode, setMode] = useState<CameraMode>('rotate');
  const { physical, finish } = design;
  const { width: badgeWidth, height: badgeHeight, orientation, shape, cornerRadius, thickness, hole, contour, contourLength } = physical;
  const surface = useMemo(() => badgeSurface({ width: badgeWidth, height: badgeHeight, orientation,
    shape, cornerRadius, hole, contour, contourLength }), [badgeWidth, badgeHeight, orientation, shape, cornerRadius, hole, contour, contourLength]);
  const contourColor = surface.contour ? physical.contourSettings.color : undefined;
  const { lighting, background } = observation;
  const { width, length, visible, hardware, hardwareColor, reuseOuter } = design.lanyard;
  const { topInset } = surface.hole;
  const effectiveSide = reuseOuter ? 'outer' : lanyardSide;
  const shown = useRef<LanyardSide>(effectiveSide);
  const { period } = design.lanyard[effectiveSide];
  const unitRatio = period / width;
  const format = new Intl.NumberFormat(locale);

  useEffect(() => {
    const viewport = mount.current;
    if (!viewport || !front.current || !back.current || !outer.current || !inner.current) return;
    try {
      const instance = createBadgeScene(viewport, { front: front.current, back: back.current,
        outer: outer.current, inner: inner.current },
        () => {
          setUnavailable(true);
          onProductViewport(undefined);
        }, onProductViewport);
      scene.current = instance;
      productCapture.current = instance.capture;
      return () => {
        instance.dispose();
        scene.current = null;
        productCapture.current = null;
      };
    } catch {
      setUnavailable(true);
    }
  }, [onProductViewport, productCapture]);

  useEffect(() => scene.current?.setPhysical(surface, thickness), [surface, thickness]);
  useEffect(() => scene.current?.setLanyardShape(width, length), [width, length]);
  useEffect(() => scene.current?.setHardware(width, hardware, topInset), [width, hardware, topInset]);
  useEffect(() => scene.current?.setHardwareColor(hardwareColor), [hardwareColor]);
  useEffect(() => scene.current?.setInsideReuse(reuseOuter), [reuseOuter]);
  useEffect(() => scene.current?.setLanyardVisible(visible), [visible]);
  useEffect(() => scene.current?.setFinish(finish), [finish]);
  useEffect(() => scene.current?.setLighting(lighting), [lighting]);
  useEffect(() => scene.current?.setBackground(background), [background]);
  useFaceArtwork('front', front, scene, surface, design.front, art.front, contourColor, qrs.front);
  useFaceArtwork('back', back, scene, surface, design.back, art.back, contourColor, qrs.back);
  useEffect(() => {
    shown.current = effectiveSide;
    previewRepeats((effectiveSide === 'outer' ? outer : inner).current, repeats.current);
  }, [effectiveSide]);
  useLanyardArtwork('outer', outer, repeats, shown, scene, width, design.lanyard.outer, patterns.outer);
  useLanyardArtwork('inner', inner, repeats, shown, scene, width, reuseOuter ? null : design.lanyard.inner,
    reuseOuter ? undefined : patterns.inner);
  useEffect(() => scene.current?.setActive(activeView === '3d'), [activeView]);

  function chooseView(next: CameraView) {
    setView(next);
    scene.current?.setView(next);
  }

  function chooseMode(next: CameraMode) {
    setMode(next);
    scene.current?.setMode(next);
  }

  function dragFor(side: BadgeSide): ArtworkDrag | undefined {
    const face = design[side];
    const frame = faceLayout(surface, face, qrs[side], side).image;
    if (!frame) return undefined;
    return {
      frame, x: face.imageComposition.offsetX, y: face.imageComposition.offsetY,
      move: (x, y, preview) => move(side, x, y, preview),
      finish: cancel => finishMove(side, cancel),
    };
  }

  return (
    <section className={s.viewport} aria-label={t(viewportLabels[activeView])}>
      <div ref={mount} className={s.renderer} data-badge-viewport data-mode={mode} data-inactive={activeView !== '3d' || undefined} />
      {activeView === '3d' && <>
        {unavailable && <div className={s.viewportError}><InlineAlert tone="danger" announce="polite">
          {t('fursona-badge-workshop.webgl')}
        </InlineAlert></div>}
        <div className={`${s.cornerTools} ${s.cameraCorner}`} role="group" aria-label={t('fursona-badge-workshop.cameraMode')}>
          <CanvasToolButton label={t('fursona-badge-workshop.rotate')} icon={ArrowsClockwiseIcon}
            pressed={mode === 'rotate'} disabled={unavailable} onClick={() => chooseMode('rotate')} />
          <CanvasToolButton label={t('fursona-badge-workshop.pan')} icon={HandPalmIcon}
            pressed={mode === 'pan'} disabled={unavailable} onClick={() => chooseMode('pan')} />
          {cameraViews.map(next => <CanvasToolButton key={next} label={t(cameraActions[next].label)} icon={cameraActions[next].icon}
            pressed={view === next} disabled={unavailable} onClick={() => chooseView(next)} />)}
          <CanvasToolButton label={t('fursona-badge-workshop.reset')} icon={ArrowCounterClockwiseIcon}
            disabled={unavailable} onClick={() => scene.current?.setView(view)} />
        </div>
        <BadgeAppearanceTools finish={finish} observation={observation} lanyardVisible={visible}
          changeFinish={changeFinish} changeObservation={changeObservation} toggleLanyard={toggleLanyard} t={t} />
        {shapeTools}
      </>}
      <FlatArtwork id="front" canvas={front} label={t('fursona-badge-workshop.front')} active={activeView === 'front'}
        width={surface.width} height={surface.height} clipPath={faceCutoutCss(surface, 'front')} drag={dragFor('front')} t={t} />
      <FlatArtwork id="back" canvas={back} label={t('fursona-badge-workshop.back')} active={activeView === 'back'}
        width={surface.width} height={surface.height} clipPath={faceCutoutCss(surface, 'back')} drag={dragFor('back')} t={t} />
      <div className={s.viewportLayer} hidden={activeView !== 'lanyard'}>
        <div className={s.printPanel}>
          <h2 className={s.panelTitle}>{t('fursona-badge-workshop.printUnit')}</h2>
          <div className={s.printUnit} style={{ '--tile-ratio': unitRatio } as CSSProperties}>
            <canvas ref={outer} hidden={effectiveSide !== 'outer'} data-lanyard-print="outer" role="img"
              aria-label={t('fursona-badge-workshop.printUnit')} />
            <canvas ref={inner} hidden={effectiveSide !== 'inner'} data-lanyard-print="inner" role="img"
              aria-label={t('fursona-badge-workshop.printUnit')} />
          </div>
          <h2 className={s.panelTitle}>{t('fursona-badge-workshop.repeatedPrint')}</h2>
          <div className={s.printRepeats} style={{ '--strip-ratio': unitRatio * repeatCount } as CSSProperties}>
            <canvas ref={repeats} data-lanyard-repeat role="img" aria-label={t('fursona-badge-workshop.repeatedPrint')} />
          </div>
          <p className={s.dimensions}>{t('fursona-badge-workshop.printMeasurements', {
            period: format.format(period), width: format.format(width), length: format.format(length),
          })}</p>
        </div>
      </div>
    </section>
  );
}
