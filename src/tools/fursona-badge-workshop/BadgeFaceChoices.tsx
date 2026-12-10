import { useEffect, useId, useRef } from 'react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { encodeBadgeQr, renderFace } from './artwork';
import {
  badgeColorFields, badgePhysical, badgeTemplates, badgeThemes, initialBadge, type BadgeFace, type BadgeTemplate, type Orientation,
} from './badge-document';
import s from './workshop.module.scss';
import { badgeSurface } from './badge-outline';

const templateLabels = {
  portrait: 'fursona-badge-workshop.templatePortrait',
  showcase: 'fursona-badge-workshop.templateShowcase',
  profile: 'fursona-badge-workshop.templateProfile',
  contact: 'fursona-badge-workshop.templateContact',
} as const;
const themeLabels = {
  classic: 'fursona-badge-workshop.themeClassic',
  ocean: 'fursona-badge-workshop.themeOcean',
  twilight: 'fursona-badge-workshop.themeTwilight',
  crimson: 'fursona-badge-workshop.themeCrimson',
  royal: 'fursona-badge-workshop.themeRoyal',
  candy: 'fursona-badge-workshop.themeCandy',
} as const;

const example: BadgeFace = {
  ...initialBadge.front,
  image: { id: 'sample', name: 'sample' },
  info: { name: 'Kiri', species: 'Fox', pronouns: '', description: 'Trail runner', social: '@kiri', qrLink: 'https://example.org/kiri' },
};
const exampleQr = encodeBadgeQr(example.info.qrLink);

function sampleArtwork() {
  const canvas = document.createElement('canvas');
  canvas.width = 144;
  canvas.height = 144;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  context.fillStyle = '#99593F';
  context.beginPath();
  context.moveTo(17, 14);
  context.lineTo(55, 51);
  context.lineTo(89, 51);
  context.lineTo(127, 14);
  context.lineTo(116, 103);
  context.quadraticCurveTo(72, 152, 28, 103);
  context.closePath();
  context.fill();
  context.fillStyle = '#F5D7BC';
  context.beginPath();
  context.moveTo(24, 85);
  context.quadraticCurveTo(51, 86, 72, 109);
  context.quadraticCurveTo(93, 86, 120, 85);
  context.quadraticCurveTo(113, 120, 72, 133);
  context.quadraticCurveTo(31, 120, 24, 85);
  context.fill();
  context.fillStyle = '#3F302B';
  for (const [x, y, r] of [[52, 83, 5], [92, 83, 5], [72, 114, 6]]) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
  }
  return canvas;
}

export function BadgeFaceChoices({ face, orientation, edit, t }: {
  face: BadgeFace; orientation: Orientation; edit: (change: (current: BadgeFace) => BadgeFace) => void; t: Translate;
}) {
  const templateTitle = useId();
  const themeTitle = useId();
  const canvases = useRef(new Map<BadgeTemplate, HTMLCanvasElement>());
  useEffect(() => {
    const physical = badgeSurface(badgePhysical('art', orientation));
    const image = sampleArtwork();
    for (const [template, canvas] of canvases.current) {
      renderFace(canvas, physical, { ...example, template }, { image }, exampleQr, getComputedStyle(canvas).fontFamily, 192);
    }
  }, [orientation]);

  return (
    <section className={s.panel} aria-labelledby={templateTitle}>
      <h2 id={templateTitle} className={s.panelTitle}>{t('fursona-badge-workshop.template')}</h2>
      <div className={s.templateChoices} role="group" aria-labelledby={templateTitle}>
        {badgeTemplates.map(template => (
          <Button key={template} className={s.artworkChoice} size="compact" aria-pressed={face.template === template}
            onClick={() => edit(current => ({ ...current, template }))}>
            <span className={s.choiceContent}>
              <span className={s.thumbnail}>
                <canvas ref={canvas => {
                  if (canvas) canvases.current.set(template, canvas);
                  else canvases.current.delete(template);
                }} aria-hidden="true" />
              </span>
              {t(templateLabels[template])}
            </span>
          </Button>
        ))}
      </div>
      <h2 id={themeTitle} className={s.panelTitle}>{t('fursona-badge-workshop.theme')}</h2>
      <div className={s.themeChoices} role="group" aria-labelledby={themeTitle}>
        {(Object.keys(badgeThemes) as (keyof typeof badgeThemes)[]).map(theme => {
          const palette = badgeThemes[theme];
          const selected = badgeColorFields.every(field => face[field].toUpperCase() === palette[field]);
          return (
            <Button key={theme} className={s.artworkChoice} size="compact" aria-pressed={selected}
              onClick={() => edit(current => ({ ...current, ...palette }))}>
              <span className={s.choiceContent}>
                <span className={s.themeStrip} aria-hidden="true">
                  {badgeColorFields.map(field => <span key={field} style={{ backgroundColor: palette[field] }} />)}
                </span>
                {t(themeLabels[theme])}
              </span>
            </Button>
          );
        })}
      </div>
    </section>
  );
}
