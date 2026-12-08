import { useLayoutEffect, useRef } from 'react';
import ReactCrop, { type PercentCrop } from 'react-image-crop';
import type { Translate } from '../../i18n/runtime';
import { fitScale, type PreviewView } from '../image/preview-geometry';
import { fullCrop } from '../image-resize-crop/geometry';
import '../image-resize-crop/crop.css';
import type { PreviewBackdrop } from './BackgroundControls';
import { frameFor } from '../image/orientation';
import type { Composition } from './composition';
import type { Dimensions } from './protocol';
import type { RemovalImage } from './removal-image';
import s from './BackgroundRemover.module.scss';

export function RemovalCrop({ image, composition, background, viewport, view, t, backdrop, selection, onChange }: {
  image: RemovalImage;
  composition: Composition;
  background?: ImageBitmap;
  viewport: Dimensions;
  view: PreviewView;
  t: Translate;
  backdrop: PreviewBackdrop;
  selection: PercentCrop;
  onChange: (crop: PercentCrop) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const full = { ...composition, crop: fullCrop(image.size) };
  const frame = frameFor(full);
  const scale = fitScale(frame, { width: Math.max(1, viewport.width - 44), height: Math.max(1, viewport.height - 44) });
  const width = Math.max(1, Math.round(frame.width * scale));
  const height = Math.max(1, Math.round(frame.height * scale));

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    image.paint(ctx, 'result', full, background, image.editor.mask, { x: 0, y: 0, scale });
  });

  const display = { width: frame.width * view.scale, height: frame.height * view.scale };
  return <div className={s.cropPlane} data-image-resize-crop role="group" aria-label={t('background-remover.cropCanvas')}>
    <ReactCrop style={{ ...display, position: 'absolute', left: '50%', top: '50%', maxWidth: 'none',
      transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px)` }}
      crop={selection} ruleOfThirds keepSelection onChange={(_, percent) => onChange(percent)}
      ariaLabels={{
        cropArea: t('background-remover.cropCanvas'),
        nwDragHandle: t('background-remover.cropHandle.nw'), nDragHandle: t('background-remover.cropHandle.n'),
        neDragHandle: t('background-remover.cropHandle.ne'), eDragHandle: t('background-remover.cropHandle.e'),
        seDragHandle: t('background-remover.cropHandle.se'), sDragHandle: t('background-remover.cropHandle.s'),
        swDragHandle: t('background-remover.cropHandle.sw'), wDragHandle: t('background-remover.cropHandle.w'),
      }}>
      <canvas ref={canvas} width={width} height={height} style={display} data-background={backdrop} />
    </ReactCrop>
  </div>;
}
