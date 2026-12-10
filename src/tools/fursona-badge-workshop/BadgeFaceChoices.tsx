import { ImageSquareIcon, PolygonIcon } from '@phosphor-icons/react';
import { useEffect, useRef } from 'react';
import type { PlainMessageKey, Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { renderFace } from './artwork';
import { encodeBadgeQr } from './badge-qr';
import {
  badgePhysical, badgeTemplates, badgeThemes, initialBadge, placeBadgeImage, posterInk,
  type BadgeColorFieldName, type BadgeFace, type BadgeSide, type BadgeTemplate, type Orientation,
} from './badge-document';
import { badgeSurface } from './badge-outline';
import { faceTextColor, templateDefinitions, type FaceDefinition } from './badge-template-layout';
import s from './workshop.module.scss';

const themeLabels = {
  paper: 'fursona-badge-workshop.themePaper',
  slate: 'fursona-badge-workshop.themeSlate',
  charcoal: 'fursona-badge-workshop.themeCharcoal',
  lavender: 'fursona-badge-workshop.themeLavender',
} as const satisfies Record<keyof typeof badgeThemes, PlainMessageKey>;

const sampleReference = { id: 'sample', name: 'sample' };
const example = {
  ...initialBadge.front,
  image: sampleReference,
  logo: sampleReference,
  content: {
    name: 'Kiri', text1: 'Forest courier', text2: 'Always taking the scenic route.',
    description: 'A fox who takes the scenic route.',
    qr1Title: 'Portfolio', qr2Title: 'Contact',
    qr1: 'https://example.org/kiri', qr2: 'https://example.org/contact',
  },
} satisfies BadgeFace;
const exampleQrs = {
  qr1: encodeBadgeQr(example.content.qr1, undefined, example.textColor),
  qr2: encodeBadgeQr(example.content.qr2, undefined, example.textColor),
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

function sampleDisplay(head: HTMLCanvasElement, poster: boolean, wide: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = poster && wide ? 288 : 144;
  canvas.height = 216;
  const context = canvas.getContext('2d');
  if (!context) return head;
  if (poster) {
    context.fillStyle = '#839499';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.translate((canvas.width - 144) / 2, 0);
  context.fillStyle = '#99593F';
  context.beginPath();
  context.moveTo(54, 95);
  context.quadraticCurveTo(29, 115, 25, 152);
  context.lineTo(42, 158);
  context.lineTo(51, 132);
  context.lineTo(47, 203);
  context.lineTo(65, 203);
  context.lineTo(72, 166);
  context.lineTo(82, 203);
  context.lineTo(99, 203);
  context.lineTo(95, 150);
  context.quadraticCurveTo(125, 145, 130, 115);
  context.quadraticCurveTo(137, 172, 98, 174);
  context.lineTo(90, 95);
  context.closePath();
  context.fill();
  context.drawImage(head, 15, 6, 114, 114);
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
    const controller = new AbortController();
    const physical = badgeSurface(badgePhysical('art', orientation));
    const image = sampleArtwork();
    for (const [template, canvas] of canvases.current) {
      const art = template === 'poster' || template === 'character'
        ? sampleDisplay(image, template === 'poster', orientation === 'landscape') : image;
      void renderFace(canvas, physical, { ...example, template }, { image: art, logo: image }, exampleQrs,
        getComputedStyle(canvas).fontFamily, 240, side, controller.signal).catch(() => {});
    }
    return () => controller.abort();
  }, [orientation, side, hasContour]);

  return <div className={s.templateChoices} data-side={side} role="group" aria-label={t('fursona-badge-workshop.template')}>
    {templates.map(template => <Button key={template} className={s.artworkChoice} size="compact"
      aria-pressed={!full && face.template === template}
      onClick={() => edit(current => {
        const face = placeBadgeImage(current, 'character');
        return face.template === template ? face : { ...face, template, imageComposition: { ...face.imageComposition, fit: undefined } };
      })}>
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

export function BadgeThemeChoices({ face, definition, edit, t }: {
  face: BadgeFace; definition: FaceDefinition;
  edit: (change: (current: BadgeFace) => BadgeFace) => void; t: Translate;
}) {
  type Theme = keyof typeof badgeThemes;
  const { colors, poster } = definition;
  const themes = Object.keys(badgeThemes) as Theme[];
  const swatch = (theme: Theme, field: BadgeColorFieldName) => poster && field === 'textColor' ? posterInk : badgeThemes[theme][field];
  const selected = themes.find(theme => colors.every(field => {
    const value = field === 'textColor' ? faceTextColor(face, definition) : face[field];
    return value.toUpperCase() === swatch(theme, field);
  }));
  return <SegmentedControl<Theme | 'custom'> label={t('fursona-badge-workshop.theme')} value={selected ?? 'custom'}
    density="compact" layout="fill"
    items={themes.map(theme => ({
      value: theme, tooltip: t(themeLabels[theme]),
      label: <span className={s.themeStrip} aria-hidden="true">
        {colors.map(field => <span key={field} style={{ backgroundColor: swatch(theme, field) }} />)}
      </span>,
    }))}
    onValueChange={theme => {
      if (theme !== 'custom') edit(current => ({ ...current, ...badgeThemes[theme],
        posterTextColor: poster ? undefined : current.posterTextColor,
      }));
    }} />;
}
