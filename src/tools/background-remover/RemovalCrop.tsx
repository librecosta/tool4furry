import { useLayoutEffect, useRef } from 'react';
import ReactCrop, { type PercentCrop } from 'react-image-crop';
import type { Translate } from '../../i18n/runtime';
import { fitScale } from '../image/preview-geometry';
import { fullCrop } from '../image-resize-crop/geometry';
import '../image-resize-crop/crop.css';
import { frameFor, type Composition } from './composition';
import type { Dimensions } from './protocol';
import type { RemovalImage } from './removal-image';
import s from './BackgroundRemover.module.scss';

export function RemovalCrop({ image, composition, background, viewport, t, selection, onChange }: {
  image: RemovalImage;
  composition: Composition;
  background?: ImageBitmap;
  viewport: Dimensions;
  t: Translate;
  selection?: PercentCrop;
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

  return <div className={s.cropPlane} data-image-resize-crop role="group" aria-label={t('background-remover.cropCanvas')}>
    <ReactCrop crop={selection} ruleOfThirds keepSelection onChange={(_, percent) => onChange(percent)}
      ariaLabels={{
        cropArea: t('image-resize-crop.handles.cropArea'),
        nwDragHandle: t('image-resize-crop.handles.nwDragHandle'), nDragHandle: t('image-resize-crop.handles.nDragHandle'),
        neDragHandle: t('image-resize-crop.handles.neDragHandle'), eDragHandle: t('image-resize-crop.handles.eDragHandle'),
        seDragHandle: t('image-resize-crop.handles.seDragHandle'), sDragHandle: t('image-resize-crop.handles.sDragHandle'),
        swDragHandle: t('image-resize-crop.handles.swDragHandle'), wDragHandle: t('image-resize-crop.handles.wDragHandle'),
      }}>
      <canvas ref={canvas} width={width} height={height} data-background="checker" />
    </ReactCrop>
  </div>;
}
