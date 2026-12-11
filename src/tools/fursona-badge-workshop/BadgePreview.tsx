import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowCounterClockwiseIcon, ArrowsClockwiseIcon, CornersOutIcon, CubeFocusIcon, FlipHorizontalIcon,
  HandPalmIcon, IdentificationBadgeIcon, LassoIcon, LinkSimpleIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { InlineAlert } from '../../ui/InlineAlert';
import { CanvasToolButton } from '../image/CanvasToolButton';
import { faceLayout, faceText, renderFace, renderLanyard, type ArtworkSize, type FaceArt, type PreviewQrTiles } from './artwork';
import { BadgeAppearanceTools } from './BadgeAppearanceTools';
import type { BadgeDocument, BadgeFace, BadgeSide, Finish,
  Lanyard, LanyardPrint, LanyardSide, WorkshopView } from './badge-document';
import { badgeSurface, faceCutoutCss, type BadgeSurface } from './badge-outline';
import type { BadgeQrs } from './badge-qr';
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

export type ProductCapture = (size: ArtworkSize, signal: AbortSignal) => Promise<HTMLCanvasElement>;

function scheduleArtwork(canvas: HTMLCanvasElement, sample: () => string, weights: number[],
  draw: (font: string, signal: AbortSignal) => void | Promise<void>, complete: (failed: boolean) => void) {
  const controller = new AbortController();
  const { signal } = controller;
  const ready = new Promise<boolean>(resolve => {
    const frame = requestAnimationFrame(() => {
      async function paint() {
        const font = getComputedStyle(canvas).fontFamily;
        const text = sample();
        if (text) {
          const missing = weights.map(weight => `${weight} 32px ${font}`).filter(weight => !document.fonts.check(weight, text));
          // Wait for any new glyph subsets, painting once with browser fallback if a font fails to load.
          if (missing.length) await Promise.allSettled(missing.map(weight => document.fonts.load(weight, text)));
        }
        signal.throwIfAborted();
        await draw(font, signal);
      }
      void paint().then(() => {
        if (!signal.aborted) complete(false);
        resolve(true);
      }, () => {
        if (signal.aborted) return;
        canvas.width = canvas.width;
        complete(true);
        resolve(false);
      });
    });
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(frame);
      resolve(true);
    }, { once: true });
  });
  return { ready, cancel: () => controller.abort() };
}

function useFaceArtwork(side: BadgeSide, target: RefObject<HTMLCanvasElement | null>,
  scene: RefObject<BadgeScene | null>, surface: BadgeSurface, face: BadgeFace, assets: FaceArt, qrs: BadgeQrs,
  pendingContour: boolean, contourColor?: string) {
  const pending = useRef<Promise<boolean>>(null);
  const [failed, setFailed] = useState(false);
  const [tiles] = useState<PreviewQrTiles>(() => new Map());
  const { image, background, logo } = assets;
  useEffect(() => () => {
    for (const tile of tiles.values()) tile.dispose();
    tiles.clear();
  }, [tiles]);
  useEffect(() => {
    const canvas = target.current;
    if (!canvas || pendingContour) return;
    const job = scheduleArtwork(canvas, () => faceText(surface, face, side).map(line => line.value).join(' '), [500, 700],
      (font, signal) => renderFace(canvas, surface, face, { image, background, logo }, qrs, font, 960, side, signal, contourColor, tiles),
      failed => {
        scene.current?.updateArtwork(side);
        setFailed(failed);
      });
    pending.current = job.ready;
    return job.cancel;
  }, [side, target, scene, surface, face, image, background, logo, pendingContour, contourColor, qrs, tiles]);
  return { pending, failed };
}

function useLanyardArtwork(side: LanyardSide, target: RefObject<HTMLCanvasElement | null>,
  repaint: RefObject<((side: LanyardSide) => void) | null>, scene: RefObject<BadgeScene | null>,
  width: number, print: LanyardPrint | null, image?: ImageBitmap) {
  const pending = useRef<Promise<boolean>>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const canvas = target.current;
    if (!canvas || !print) {
      pending.current = null;
      return;
    }
    const job = scheduleArtwork(canvas, () => print.mode === 'typography' ? print.text : '', [700],
      font => renderLanyard(canvas, print, width, image, font, 768), failed => {
        scene.current?.updateArtwork(side, print.period);
        repaint.current?.(side);
        setFailed(failed);
      });
    pending.current = job.ready;
    return job.cancel;
  }, [side, target, repaint, scene, width, print, image]);
  return { pending, failed: !!print && failed };
}

export function BadgePreview({ design, art, qrs, activeView, pendingContour, observation, move, finishMove, patterns, locale, t,
  productCapture, onProductViewport, changeFinish, changeObservation, shapeTools, faceTools, ribbonSettings, editLanyard,
  commitPending }: {
  design: BadgeDocument; art: Record<BadgeSide, FaceArt>; qrs: Record<BadgeSide, BadgeQrs>;
  activeView: WorkshopView; pendingContour: boolean;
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
}) {
  const mount = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const outer = useRef<HTMLCanvasElement>(null);
  const inner = useRef<HTMLCanvasElement>(null);
  const repaintRibbon = useRef<((side: LanyardSide) => void) | null>(null);
  const captureLanyard = useRef(true);
  const scene = useRef<BadgeScene>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [view, setView] = useState<CameraView>('focus');
  const [mode, setMode] = useState<CameraMode>('rotate');
  const [lanyardMode, setLanyardMode] = useState<CameraMode>('rotate');
  const [lanyardView, setLanyardView] = useState<LanyardCameraView>('focus');
  const [lanyardObject, setLanyardObject] = useState<'ribbon' | 'assembly'>('ribbon');
  const [ribbonMode, setRibbonMode] = useState<RibbonPreviewMode>('repeat');
  const assemblyView = activeView === 'lanyard' && lanyardObject === 'assembly';
  const showScene = (activeView === '3d' && !pendingContour) || assemblyView;
  const activeMode = assemblyView ? lanyardMode : mode;
  const { physical, finish } = design;
  const { width: badgeWidth, height: badgeHeight, orientation, shape, cornerRadius, thickness, hole, contour, contourLength } = physical;
  const surface = useMemo(() => badgeSurface({ width: badgeWidth, height: badgeHeight, orientation,
    shape, cornerRadius, hole, contour, contourLength }), [badgeWidth, badgeHeight, orientation, shape, cornerRadius, hole, contour, contourLength]);
  const cutouts = useMemo(() => ({ front: faceCutoutCss(surface, 'front'), back: faceCutoutCss(surface, 'back') }), [surface]);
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
        const artwork = [frontPaint.pending, backPaint.pending, outerPaint.pending, innerPaint.pending];
        const currentPaints = () => artwork.slice(0, captureLanyard.current ? 4 : 2).map(ref => ref.current);
        for (;;) {
          signal.throwIfAborted();
          const paints = currentPaints();
          const results = await Promise.all(paints);
          signal.throwIfAborted();
          const current = currentPaints();
          if (current.length !== paints.length || current.some((job, index) => job !== paints[index])) continue;
          if (results.includes(false)) throw new Error('Artwork is unavailable.');
          return instance.capture(size);
        }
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

  useEffect(() => {
    if (!pendingContour) scene.current?.setPhysical(surface, thickness);
  }, [surface, thickness, pendingContour]);
  useEffect(() => scene.current?.setLanyardShape(width, length), [width, length]);
  useEffect(() => scene.current?.setHardware(width, hardware, { radius: holeRadius, topInset }, thickness),
    [width, hardware, holeRadius, topInset, thickness]);
  useEffect(() => scene.current?.setHardwareColor(hardwareColor), [hardwareColor]);
  useEffect(() => scene.current?.setInsideReuse(reuseOuter), [reuseOuter]);
  useEffect(() => {
    captureLanyard.current = visible;
    scene.current?.setLanyardVisible(visible);
  }, [visible]);
  useEffect(() => scene.current?.setEdgeColor(contourColor), [contourColor]);
  useEffect(() => scene.current?.setFinish(finish), [finish]);
  useEffect(() => scene.current?.setLighting(lighting), [lighting]);
  useEffect(() => scene.current?.setBackground(background), [background]);
  const frontPaint = useFaceArtwork('front', front, scene, surface, design.front, art.front, qrs.front, pendingContour, contourColor);
  const backPaint = useFaceArtwork('back', back, scene, surface, design.back, art.back, qrs.back, pendingContour, contourColor);
  const outerPaint = useLanyardArtwork('outer', outer, repaintRibbon, scene, width, design.lanyard.outer, patterns.outer);
  const innerPaint = useLanyardArtwork('inner', inner, repaintRibbon, scene, width, reuseOuter ? null : design.lanyard.inner,
    reuseOuter ? undefined : patterns.inner);
  useEffect(() => {
    scene.current?.setLanyardPreview(assemblyView);
    scene.current?.setMode(activeMode);
    scene.current?.setActive(showScene);
  }, [assemblyView, activeMode, showScene]);
  const lanyardFailed = outerPaint.failed || innerPaint.failed;
  const artworkFailed = activeView === 'front' ? frontPaint.failed : activeView === 'back' ? backPaint.failed
    : activeView === 'lanyard' ? lanyardFailed : frontPaint.failed || backPaint.failed || (visible && lanyardFailed);

  function chooseView(next: CameraView) {
    setView(next);
    scene.current?.setView(next);
  }

  function dragFor(side: BadgeSide): ArtworkDrag | undefined {
    if (activeView !== side || pendingContour || !art[side].image) return;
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
      {artworkFailed && !(showScene && unavailable) && <div className={s.viewportError} data-artwork>
        <InlineAlert tone="danger" announce="polite">{t('fursona-badge-workshop.artworkError')}</InlineAlert>
      </div>}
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
        {!unavailable && showScene && <p className={s.viewportHint} data-camera>
          {mode === 'rotate' && <span>{t('fursona-badge-workshop.rotateHint')}</span>}
          <span>{t('fursona-badge-workshop.panHint')}</span>
          <span>{t('fursona-badge-workshop.zoomHint')}</span>
        </p>}
        {shapeTools}
      </>}
      <FlatArtwork id="front" canvas={front} label={t('fursona-badge-workshop.front')} active={activeView === 'front'} pending={pendingContour}
        width={surface.width} height={surface.height} clipPath={cutouts.front} drag={dragFor('front')}
        settings={activeView === 'front' ? faceTools : undefined} t={t} />
      <FlatArtwork id="back" canvas={back} label={t('fursona-badge-workshop.back')} active={activeView === 'back'} pending={pendingContour}
        width={surface.width} height={surface.height} clipPath={cutouts.back} drag={dragFor('back')}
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
