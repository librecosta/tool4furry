import { ImageSquareIcon, PolygonIcon } from '@phosphor-icons/react';
import { useEffect, useRef } from 'react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { encodeBadgeQr, renderFace } from './artwork';
import {
  badgePhysical, badgeTemplates, badgeThemes, initialBadge, placeBadgeImage,
  type BadgeColorFieldName, type BadgeFace, type BadgeSide, type BadgeTemplate, type Orientation,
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

export function BadgeFaceChoices({ side, face, orientation, hasContour, edit, t }: {
  side: BadgeSide; face: BadgeFace; orientation: Orientation; hasContour: boolean;
  edit: (change: (current: BadgeFace) => BadgeFace) => void; t: Translate;
}) {
  const full = face.imageComposition.placement === 'full';
  const templates = hasContour ? [] : badgeTemplates.filter(template => templateDefinitions[template].recommended === side);
  const canvases = useRef(new Map<BadgeTemplate, HTMLCanvasElement>());
  useEffect(() => {
    const physical = badgeSurface(badgePhysical('art', orientation));
    const image = sampleArtwork();
    for (const [template, canvas] of canvases.current) {
      renderFace(canvas, physical, { ...example, template }, { image, logo: image }, exampleQrs, getComputedStyle(canvas).fontFamily, 240);
    }
  }, [orientation, side, hasContour]);

  return <div className={s.templateChoices} role="group" aria-label={t('fursona-badge-workshop.template')}>
    {templates.map(template => <Button key={template} className={s.artworkChoice} size="compact"
      aria-pressed={!full && face.template === template}
      onClick={() => edit(current => placeBadgeImage(current.template === template ? current : { ...current, template }, 'character'))}>
      <span className={s.choiceContent}>
        <span className={s.thumbnail}>
          <canvas ref={canvas => {
            if (canvas) canvases.current.set(template, canvas);
            else canvases.current.delete(template);
          }} aria-hidden="true" />
        </span>
        {t(templateDefinitions[template].label)}
      </span>
    </Button>)}
    {hasContour && <Button className={s.artworkChoice} size="compact" aria-pressed={!full}
      onClick={() => edit(current => placeBadgeImage(current, 'character'))}>
      <span className={s.choiceContent}>
        <span className={s.thumbnail}><PolygonIcon size={28} aria-hidden /></span>
        {t('fursona-badge-workshop.silhouette')}
      </span>
    </Button>}
    <Button className={s.artworkChoice} size="compact" aria-pressed={full}
      onClick={() => edit(current => placeBadgeImage(current, 'full'))}>
      <span className={s.choiceContent}>
        <span className={s.thumbnail}><ImageSquareIcon size={28} aria-hidden /></span>
        {t('fursona-badge-workshop.fullArtwork')}
      </span>
    </Button>
  </div>;
}

export function BadgeThemeChoices({ face, colors, edit, t }: {
  face: BadgeFace; colors: readonly BadgeColorFieldName[];
  edit: (change: (current: BadgeFace) => BadgeFace) => void; t: Translate;
}) {
  type Theme = keyof typeof badgeThemes;
  const themes = Object.keys(badgeThemes) as Theme[];
  const selected = themes.find(theme => colors.every(field => face[field].toUpperCase() === badgeThemes[theme][field]));
  return <SegmentedControl<Theme | 'custom'> label={t('fursona-badge-workshop.theme')} value={selected ?? 'custom'}
    density="compact" layout="fill"
    items={themes.map(theme => ({
      value: theme, tooltip: t(themeLabels[theme]),
      label: <span className={s.themeStrip} aria-hidden="true">
        {colors.map(field => <span key={field} style={{ backgroundColor: badgeThemes[theme][field] }} />)}
      </span>,
    }))}
    onValueChange={theme => {
      if (theme !== 'custom') edit(current => ({ ...current, ...badgeThemes[theme] }));
    }} />;
}
