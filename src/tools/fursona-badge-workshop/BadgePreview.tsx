import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { faceLayout, faceText, renderFace, renderLanyard, type BadgeQr, type FaceArt } from './artwork';
import type { BadgeDocument, BadgeFace, BadgePhysical, BadgeSide, WorkshopView } from './badge-document';
import { cameraViews, createBadgeScene, type BadgeObservation, type BadgeScene, type CameraView } from './badge-scene';
import { printPeriod } from './geometry';
import { FlatArtwork, type ArtworkDrag } from './FlatArtwork';
import s from './workshop.module.scss';

const viewLabels = {
  front: 'fursona-badge-workshop.frontView',
  back: 'fursona-badge-workshop.backView',
  focus: 'fursona-badge-workshop.focus',
  full: 'fursona-badge-workshop.full',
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
  scene: RefObject<BadgeScene | null>, physical: BadgePhysical, face: BadgeFace, assets: FaceArt, qr?: BadgeQr | null) {
  const { image, background } = assets;
  const { width, height, orientation, hole } = physical;
  useEffect(() => {
    const canvas = target.current;
    if (!canvas) return;
    const text = face.image && face.imageComposition.placement === 'full' ? '' : faceText(face.info).map(line => line.value).join(' ');
    return paint(canvas, text, font => {
      renderFace(canvas, { width, height, orientation, hole }, face, { image, background }, qr, font, 960);
      scene.current?.updateArtwork(side);
    });
  }, [side, target, scene, width, height, orientation, hole, face, image, background, qr]);
}

export function BadgePreview({ design, art, qrs, activeView, observation, move, finishMove, t }: {
  design: BadgeDocument; art: Record<BadgeSide, FaceArt>; qrs: Record<BadgeSide, BadgeQr | null | undefined>;
  activeView: WorkshopView;
  observation: BadgeObservation;
  move: (side: BadgeSide, x: number, y: number, preview: boolean) => void;
  finishMove: (side: BadgeSide, cancel: boolean) => void;
  t: Translate;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const lanyard = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BadgeScene>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [view, setView] = useState<CameraView>('focus');
  const { physical, finish } = design;
  const { lighting, background } = observation;
  const { width, length, visible, color, print, printColor } = design.lanyard;

  useEffect(() => {
    const viewport = mount.current;
    if (!viewport || !front.current || !back.current || !lanyard.current) return;
    try {
      const instance = createBadgeScene(viewport, { front: front.current, back: back.current, lanyard: lanyard.current },
        () => setUnavailable(true));
      scene.current = instance;
      return () => {
        instance.dispose();
        scene.current = null;
      };
    } catch {
      setUnavailable(true);
    }
  }, []);

  useEffect(() => scene.current?.setPhysical(physical), [physical]);
  useEffect(() => scene.current?.setLanyardShape(width, length), [width, length]);
  useEffect(() => scene.current?.setLanyardVisible(visible), [visible]);
  useEffect(() => scene.current?.setFinish(finish), [finish]);
  useEffect(() => scene.current?.setLighting(lighting), [lighting]);
  useEffect(() => scene.current?.setBackground(background), [background]);
  useFaceArtwork('front', front, scene, physical, design.front, art.front, qrs.front);
  useFaceArtwork('back', back, scene, physical, design.back, art.back, qrs.back);
  useEffect(() => {
    const canvas = lanyard.current;
    if (!canvas) return;
    return paint(canvas, print, font => {
      renderLanyard(canvas, { color, print, printColor }, font, printPeriod, width);
      scene.current?.updateArtwork('lanyard', color);
    });
  }, [color, print, printColor, width]);
  useEffect(() => scene.current?.setActive(activeView === '3d'), [activeView]);

  function chooseView(next: CameraView) {
    setView(next);
    scene.current?.setView(next);
  }

  function dragFor(side: BadgeSide): ArtworkDrag | undefined {
    const face = design[side];
    const frame = faceLayout(physical, face, qrs[side]).image;
    if (!frame) return undefined;
    return {
      frame, x: face.imageComposition.offsetX, y: face.imageComposition.offsetY,
      move: (x, y, preview) => move(side, x, y, preview),
      finish: cancel => finishMove(side, cancel),
    };
  }

  return (
    <div className={s.previews}>
      <section className={s.stage} hidden={activeView !== '3d'} aria-label={t('fursona-badge-workshop.viewport')}>
        <div className={s.viewport}>
          <div ref={mount} className={s.renderer} data-badge-viewport />
          {unavailable && <div className={s.viewportError}><InlineAlert tone="danger" announce="polite">
            {t('fursona-badge-workshop.webgl')}
          </InlineAlert></div>}
        </div>
        <div className={s.camera} role="group" aria-label={t('fursona-badge-workshop.camera')}>
          {cameraViews.map(next => (
            <Button key={next} size="compact" variant={view === next ? 'secondary' : 'ghost'}
              aria-pressed={view === next} disabled={unavailable} onClick={() => chooseView(next)}>
              {t(viewLabels[next])}
            </Button>
          ))}
          <Button size="compact" variant="ghost" disabled={unavailable} onClick={() => scene.current?.setView(view)}>
            <ArrowCounterClockwiseIcon size={16} aria-hidden="true" />
            {t('fursona-badge-workshop.reset')}
          </Button>
        </div>
      </section>
      <FlatArtwork id="front" canvas={front} label={t('fursona-badge-workshop.front')} active={activeView === 'front'}
        width={physical.width} height={physical.height} drag={dragFor('front')} t={t} />
      <FlatArtwork id="back" canvas={back} label={t('fursona-badge-workshop.back')} active={activeView === 'back'}
        width={physical.width} height={physical.height} drag={dragFor('back')} t={t} />
      <FlatArtwork id="lanyard" canvas={lanyard} label={t('fursona-badge-workshop.lanyard')} active={activeView === 'lanyard'}
        width={printPeriod} height={width} t={t} />
    </div>
  );
}
