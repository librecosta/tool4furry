import { useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type RefObject, type SetStateAction } from 'react';
import { ArrowCounterClockwiseIcon, ArrowsClockwiseIcon, CornersOutIcon, CubeFocusIcon, FlipHorizontalIcon,
  HandPalmIcon, IdentificationBadgeIcon, LassoIcon, LinkSimpleIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { InlineAlert } from '../../ui/InlineAlert';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { faceLayout, faceText, renderFace, renderLanyard, type ArtworkSize, type FaceArt } from './artwork';
import { BadgeAppearanceTools } from './BadgeAppearanceTools';
import { badgeQrFields, type BadgeDocument, type BadgeFace, type BadgeQrField, type BadgeSide, type Finish,
  type Lanyard, type LanyardPrint, type LanyardSide, type WorkshopView } from './badge-document';
import { badgeSurface, faceCutoutCss, type BadgeSurface } from './badge-outline';
import { scanBadgeQrs, type BadgeQrs } from './badge-qr';
import { cameraViews, createBadgeScene, type BadgeObservation, type BadgeScene, type CameraMode, type CameraView,
  type LanyardCameraView } from './badge-scene';
import { FlatArtwork, type ArtworkDrag } from './FlatArtwork';
import { LanyardAssemblyTools } from './LanyardAssemblyTools';
import { LanyardRibbon, type RibbonPreviewMode } from './LanyardRibbon';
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
  lanyard: 'fursona-badge-workshop.lanyard',
} as const;

type SetScanFailures = Dispatch<SetStateAction<Record<BadgeSide, readonly BadgeQrField[]>>>;
export type ProductCapture = (size: ArtworkSize, signal: AbortSignal) => Promise<HTMLCanvasElement>;

function paint(canvas: HTMLCanvasElement, text: string, draw: (font: string) => void, weights = [700]) {
  const font = getComputedStyle(canvas).fontFamily;
  draw(font);
  // The artwork can introduce glyph subsets the page itself has never shown.
  const samples = weights.map(weight => `${weight} 32px ${font}`);
  let active = true;
  if (text && samples.some(sample => !document.fonts.check(sample, text))) {
    void Promise.all(samples.map(sample => document.fonts.load(sample, text))).then(() => {
      if (active) draw(font);
    }, () => { /* Keep the already-painted font fallback. */ });
  }
  return () => { active = false; };
}

function useFaceArtwork(side: BadgeSide, target: RefObject<HTMLCanvasElement | null>,
  scene: RefObject<BadgeScene | null>, surface: BadgeSurface, face: BadgeFace, assets: FaceArt, qrs: BadgeQrs,
  setScanFailures: SetScanFailures, contourColor?: string) {
  const pending = useRef<Promise<void>>(null);
  const { image, background, logo } = assets;
  useEffect(() => {
    const canvas = target.current;
    if (!canvas) return;
    let controller: AbortController | undefined;
    let scanTimer: ReturnType<typeof setTimeout> | undefined;
    function report(fields: readonly BadgeQrField[]) {
      setScanFailures(current => current[side].length === fields.length && fields.every((field, index) => current[side][index] === field)
        ? current : { ...current, [side]: fields });
    }
    const text = faceText(surface, face, side).map(line => line.value).join(' ');
    const stopFonts = paint(canvas, text, font => {
      controller?.abort();
      clearTimeout(scanTimer);
      controller = new AbortController();
      const { signal } = controller;
      pending.current = renderFace(canvas, surface, face, { image, background, logo }, qrs, font, 960, side, signal, contourColor)
        .then(tiles => {
          if (signal.aborted) return;
          scene.current?.updateArtwork(side);
          if (!tiles.length) {
            report([]);
            return;
          }
          scanTimer = setTimeout(() => {
            void scanBadgeQrs(canvas, tiles, signal).then(report, () => {});
          }, 250);
        }, () => {
          if (!signal.aborted) report(badgeQrFields.filter(field => !!qrs[field]));
        });
    }, [500, 700]);
    return () => {
      stopFonts();
      controller?.abort();
      clearTimeout(scanTimer);
    };
  }, [side, target, scene, surface, face, image, background, logo, contourColor, qrs, setScanFailures]);
  return pending;
}

function useLanyardArtwork(side: LanyardSide, target: RefObject<HTMLCanvasElement | null>,
  repaint: RefObject<(() => void) | null>, scene: RefObject<BadgeScene | null>,
  width: number, print: LanyardPrint | null, image?: ImageBitmap) {
  useEffect(() => {
    const canvas = target.current;
    if (!canvas || !print) return;
    return paint(canvas, print.mode === 'typography' ? print.text : '', font => {
      renderLanyard(canvas, print, width, image, font, 768);
      scene.current?.updateArtwork(side, print.period);
      repaint.current?.();
    });
  }, [side, target, repaint, scene, width, print, image]);
}

export function BadgePreview({ design, art, qrs, activeView, observation, move, finishMove, patterns, locale, t,
  productCapture, onProductViewport, changeFinish, changeObservation, shapeTools, faceTools, ribbonSettings, editLanyard,
  commitPending, setScanFailures }: {
  design: BadgeDocument; art: Record<BadgeSide, FaceArt>; qrs: Record<BadgeSide, BadgeQrs>;
  activeView: WorkshopView;
  observation: BadgeObservation;
  changeFinish: (value: Finish) => void;
  changeObservation: (change: Partial<BadgeObservation>) => void;
  shapeTools: ReactNode;
  faceTools: ReactNode;
  ribbonSettings: Record<'size' | LanyardSide, ReactNode>;
  editLanyard: (changes: Partial<Lanyard>) => void;
  commitPending: () => void;
  move: (side: BadgeSide, x: number, y: number, preview: boolean) => void;
  finishMove: (side: BadgeSide, cancel: boolean) => void;
  patterns: Record<LanyardSide, ImageBitmap | undefined>; locale: string; t: Translate;
  productCapture: RefObject<ProductCapture | null>; onProductViewport: (size?: ArtworkSize) => void;
  setScanFailures: SetScanFailures;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const outer = useRef<HTMLCanvasElement>(null);
  const inner = useRef<HTMLCanvasElement>(null);
  const repaintRibbon = useRef<(() => void) | null>(null);
  const scene = useRef<BadgeScene>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [view, setView] = useState<CameraView>('focus');
  const [mode, setMode] = useState<CameraMode>('rotate');
  const [lanyardMode, setLanyardMode] = useState<CameraMode>('rotate');
  const [lanyardView, setLanyardView] = useState<LanyardCameraView>('focus');
  const [lanyardObject, setLanyardObject] = useState<'ribbon' | 'assembly'>('ribbon');
  const [ribbonMode, setRibbonMode] = useState<RibbonPreviewMode>('repeat');
  const assemblyView = activeView === 'lanyard' && lanyardObject === 'assembly';
  const showScene = activeView === '3d' || assemblyView;
  const activeMode = assemblyView ? lanyardMode : mode;
  const { physical, finish } = design;
  const { width: badgeWidth, height: badgeHeight, orientation, shape, cornerRadius, thickness, hole, contour, contourLength } = physical;
  const surface = useMemo(() => badgeSurface({ width: badgeWidth, height: badgeHeight, orientation,
    shape, cornerRadius, hole, contour, contourLength }), [badgeWidth, badgeHeight, orientation, shape, cornerRadius, hole, contour, contourLength]);
  const contourColor = surface.contour ? physical.contourSettings.color : undefined;
  const { lighting, background } = observation;
  const { width, length, visible, hardware, hardwareColor, reuseOuter } = design.lanyard;
  const { radius: holeRadius, topInset } = surface.hole;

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
      productCapture.current = async (size, signal) => {
        await Promise.all([frontPaint.current, backPaint.current]);
        signal.throwIfAborted();
        return instance.capture(size);
      };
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
  useEffect(() => scene.current?.setHardware(width, hardware, { radius: holeRadius, topInset }, thickness),
    [width, hardware, holeRadius, topInset, thickness]);
  useEffect(() => scene.current?.setHardwareColor(hardwareColor), [hardwareColor]);
  useEffect(() => scene.current?.setInsideReuse(reuseOuter), [reuseOuter]);
  useEffect(() => scene.current?.setLanyardVisible(visible), [visible]);
  useEffect(() => scene.current?.setFinish(finish), [finish]);
  useEffect(() => scene.current?.setLighting(lighting), [lighting]);
  useEffect(() => scene.current?.setBackground(background), [background]);
  const frontPaint = useFaceArtwork('front', front, scene, surface, design.front, art.front, qrs.front, setScanFailures, contourColor);
  const backPaint = useFaceArtwork('back', back, scene, surface, design.back, art.back, qrs.back, setScanFailures, contourColor);
  useLanyardArtwork('outer', outer, repaintRibbon, scene, width, design.lanyard.outer, patterns.outer);
  useLanyardArtwork('inner', inner, repaintRibbon, scene, width, reuseOuter ? null : design.lanyard.inner,
    reuseOuter ? undefined : patterns.inner);
  useEffect(() => {
    scene.current?.setLanyardPreview(assemblyView);
    scene.current?.setMode(activeMode);
    scene.current?.setActive(showScene);
  }, [assemblyView, activeMode, showScene]);

  function chooseView(next: CameraView) {
    setView(next);
    scene.current?.setView(next);
  }

  function dragFor(side: BadgeSide): ArtworkDrag | undefined {
    if (!art[side].image) return;
    const face = design[side];
    const { image: frame, imageRadius } = faceLayout(surface, face, side);
    if (!frame) return undefined;
    return {
      frame, radius: imageRadius, x: face.imageComposition.offsetX, y: face.imageComposition.offsetY,
      move: (x, y, preview) => move(side, x, y, preview),
      finish: cancel => finishMove(side, cancel),
    };
  }

  return (
    <section className={s.viewport} aria-label={t(viewportLabels[activeView])}>
      <div ref={mount} className={s.renderer} data-badge-viewport data-mode={activeMode} data-inactive={!showScene || undefined} />
      <div hidden><canvas ref={outer} /><canvas ref={inner} /></div>
      {showScene && unavailable && <div className={s.viewportError}><InlineAlert tone="danger" announce="polite">
        {t('fursona-badge-workshop.webgl')}
      </InlineAlert></div>}
      {activeView === '3d' && <>
        <div className={`${s.cornerTools} ${s.cameraCorner}`} role="group" aria-label={t('fursona-badge-workshop.cameraMode')}>
          <CanvasToolButton label={t('fursona-badge-workshop.rotate')} icon={ArrowsClockwiseIcon}
            pressed={mode === 'rotate'} disabled={unavailable} onClick={() => setMode('rotate')} />
          <CanvasToolButton label={t('fursona-badge-workshop.pan')} icon={HandPalmIcon}
            pressed={mode === 'pan'} disabled={unavailable} onClick={() => setMode('pan')} />
          {cameraViews.map(next => <CanvasToolButton key={next} label={t(cameraActions[next].label)} icon={cameraActions[next].icon}
            pressed={view === next} disabled={unavailable} onClick={() => chooseView(next)} />)}
          <CanvasToolButton label={t('fursona-badge-workshop.reset')} icon={ArrowCounterClockwiseIcon}
            disabled={unavailable} onClick={() => scene.current?.setView(view)} />
        </div>
        <BadgeAppearanceTools finish={finish} observation={observation}
          changeFinish={changeFinish} changeObservation={changeObservation} t={t} />
        {shapeTools}
      </>}
      <FlatArtwork id="front" canvas={front} label={t('fursona-badge-workshop.front')} active={activeView === 'front'}
        width={surface.width} height={surface.height} clipPath={faceCutoutCss(surface, 'front')} drag={dragFor('front')}
        settings={activeView === 'front' ? faceTools : undefined} t={t} />
      <FlatArtwork id="back" canvas={back} label={t('fursona-badge-workshop.back')} active={activeView === 'back'}
        width={surface.width} height={surface.height} clipPath={faceCutoutCss(surface, 'back')} drag={dragFor('back')}
        settings={activeView === 'back' ? faceTools : undefined} t={t} />
      {activeView === 'lanyard' && <>
        <div className={`${s.viewportTools} ${s.lanyardObjects}`} role="group" aria-label={t('fursona-badge-workshop.lanyardObject')}>
          <CanvasToolButton label={t('fursona-badge-workshop.ribbon')} icon={LassoIcon}
            pressed={!assemblyView} onClick={() => { commitPending(); setLanyardObject('ribbon'); }} />
          <CanvasToolButton label={t('fursona-badge-workshop.lanyardAssembly')} icon={LinkSimpleIcon}
            pressed={assemblyView} onClick={() => { commitPending(); setLanyardObject('assembly'); }} />
        </div>
        {assemblyView ? <LanyardAssemblyTools lanyard={design.lanyard} edit={editLanyard} mode={lanyardMode}
          chooseMode={setLanyardMode} view={lanyardView} chooseView={next => {
            setLanyardView(next);
            scene.current?.setLanyardView(next);
          }} unavailable={unavailable} t={t} />
          : <LanyardRibbon lanyard={design.lanyard} outerTexture={outer} innerTexture={inner} repaint={repaintRibbon}
            mode={ribbonMode} setMode={setRibbonMode} settings={ribbonSettings} commitPending={commitPending} locale={locale} t={t} />}
      </>}
    </section>
  );
}
