import { useEffect, useId, useRef } from 'react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { encodeBadgeQr, renderFace } from './artwork';
import {
  badgePhysical, badgeTemplates, badgeThemes, initialBadge, type BadgeColorFieldName, type BadgeFace, type BadgeTemplate, type Orientation,
} from './badge-document';
import { badgeSurface } from './badge-outline';
import { templateDefinitions } from './badge-template-layout';
import s from './workshop.module.scss';

const themeLabels = {
  classic: 'fursona-badge-workshop.themeClassic',
  ocean: 'fursona-badge-workshop.themeOcean',
  twilight: 'fursona-badge-workshop.themeTwilight',
  crimson: 'fursona-badge-workshop.themeCrimson',
  royal: 'fursona-badge-workshop.themeRoyal',
  candy: 'fursona-badge-workshop.themeCandy',
} as const;

const sampleReference = { id: 'sample', name: 'sample' };
const example = {
  ...initialBadge.front,
  image: sampleReference,
  logo: sampleReference,
  content: {
    name: 'Kiri', subtitle: 'Forest courier', species: 'Red fox', shortLabel: 'Trail runner',
    description: 'A fox who takes the scenic route.', qrNote: 'Scan to say hello',
    social1: '@kiri', social2: 'kiri.example', cardNumber: '014',
    qr1Title: 'Portfolio', qr2Title: 'Contact',
    qr1: 'https://example.org/kiri', qr2: 'https://example.org/contact',
  },
} satisfies BadgeFace;
const exampleQrs = {
  qr1: encodeBadgeQr(example.content.qr1),
  qr2: encodeBadgeQr(example.content.qr2),
};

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
  const canvases = useRef(new Map<BadgeTemplate, HTMLCanvasElement>());
  useEffect(() => {
    const physical = badgeSurface(badgePhysical('art', orientation));
    const image = sampleArtwork();
    for (const [template, canvas] of canvases.current) {
      renderFace(canvas, physical, { ...example, template }, { image, logo: image }, exampleQrs, getComputedStyle(canvas).fontFamily, 240);
    }
  }, [orientation]);

  return <>
    <h2 id={templateTitle} className={s.panelTitle}>{t('fursona-badge-workshop.template')}</h2>
    <div className={s.templateGroups} role="group" aria-labelledby={templateTitle}>
      {(['front', 'back'] as const).map(side => {
        const label = t(side === 'front' ? 'fursona-badge-workshop.templatesFront' : 'fursona-badge-workshop.templatesBack');
        return <div key={side} className={s.templateGroup} role="group" aria-label={label}>
          <span className={s.dimensions} aria-hidden="true">{label}</span>
          <div className={s.templateChoices} data-side={side}>
            {badgeTemplates.filter(template => templateDefinitions[template].recommended === side).map(template => (
              <Button key={template} className={s.artworkChoice} size="compact" aria-pressed={face.template === template}
                onClick={() => edit(current => ({ ...current, template }))}>
                <span className={s.choiceContent}>
                  <span className={s.thumbnail}>
                    <canvas ref={canvas => {
                      if (canvas) canvases.current.set(template, canvas);
                      else canvases.current.delete(template);
                    }} aria-hidden="true" />
                  </span>
                  {t(templateDefinitions[template].label)}
                </span>
              </Button>
            ))}
          </div>
        </div>;
      })}
    </div>
  </>;
}

export function BadgeThemeChoices({ face, colors, edit, t }: {
  face: BadgeFace; colors: readonly BadgeColorFieldName[];
  edit: (change: (current: BadgeFace) => BadgeFace) => void; t: Translate;
}) {
  const themeTitle = useId();
  return <>
    <h2 id={themeTitle} className={s.panelTitle}>{t('fursona-badge-workshop.theme')}</h2>
    <div className={s.themeChoices} role="group" aria-labelledby={themeTitle}>
      {(Object.keys(badgeThemes) as (keyof typeof badgeThemes)[]).map(theme => {
        const palette = badgeThemes[theme];
        const selected = colors.every(field => face[field].toUpperCase() === palette[field]);
        return (
          <Button key={theme} className={s.artworkChoice} size="compact" aria-pressed={selected}
            onClick={() => edit(current => ({ ...current, ...palette }))}>
            <span className={s.choiceContent}>
              <span className={s.themeStrip} style={{ gridTemplateColumns: 'repeat(' + colors.length + ', minmax(0, 1fr))' }} aria-hidden="true">
                {colors.map(field => <span key={field} style={{ backgroundColor: palette[field] }} />)}
              </span>
              {t(themeLabels[theme])}
            </span>
          </Button>
        );
      })}
    </div>
  </>;
}
