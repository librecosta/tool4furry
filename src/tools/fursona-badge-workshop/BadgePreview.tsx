import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { renderFace, renderLanyard } from './artwork';
import type { BadgeDocument, BadgeFace, BadgePhysical, BadgeSide } from './badge-document';
import { cameraViews, createBadgeScene, type BadgeScene, type CameraView } from './badge-scene';
import { printPeriod } from './geometry';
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
  scene: RefObject<BadgeScene | null>, physical: BadgePhysical, face: BadgeFace, bitmap?: ImageBitmap) {
  useEffect(() => {
    const canvas = target.current;
    if (!canvas) return;
    return paint(canvas, face.text, font => {
      renderFace(canvas, physical, face, bitmap, font, 960);
      scene.current?.updateArtwork(side);
    });
  }, [side, target, scene, physical, face, bitmap]);
}

export function BadgePreview({ design, frontImage, backImage, t }: {
  design: BadgeDocument; frontImage?: ImageBitmap; backImage?: ImageBitmap; t: Translate;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const lanyard = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BadgeScene>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [view, setView] = useState<CameraView>('focus');
  const { physical, finish } = design;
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
  useFaceArtwork('front', front, scene, physical, design.front, frontImage);
  useFaceArtwork('back', back, scene, physical, design.back, backImage);
  useEffect(() => {
    const canvas = lanyard.current;
    if (!canvas) return;
    return paint(canvas, print, font => {
      renderLanyard(canvas, { color, print, printColor }, font, printPeriod, width);
      scene.current?.updateArtwork('lanyard', color);
    });
  }, [color, print, printColor, width]);

  function chooseView(next: CameraView) {
    setView(next);
    scene.current?.setView(next);
  }

  return (
    <div className={s.previews}>
      <section className={s.stage} aria-label={t('fursona-badge-workshop.viewport')}>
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
      <section className={s.flat} aria-label={t('fursona-badge-workshop.flat')}>
        <h2>{t('fursona-badge-workshop.flat')}</h2>
        <div className={s.pair}>
          <figure>
            <canvas ref={front} data-badge-face="front" aria-label={t('fursona-badge-workshop.front')} role="img" />
            <figcaption>{t('fursona-badge-workshop.front')}</figcaption>
          </figure>
          <figure>
            <canvas ref={back} data-badge-face="back" aria-label={t('fursona-badge-workshop.back')} role="img" />
            <figcaption>{t('fursona-badge-workshop.back')}</figcaption>
          </figure>
        </div>
      </section>
      <canvas ref={lanyard} hidden />
    </div>
  );
}
