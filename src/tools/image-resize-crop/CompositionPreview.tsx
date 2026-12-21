import { useEffect, useRef, useState } from 'react';
import { drawOutput } from './drawing';
import type { ResizeView } from './session';
import type { ResizeMessages } from './ParameterControls';
import s from './resize.styles.module.scss';

export function compositionBitmapSize(output: ResizeView['output'], width = 1200, height = 800) {
  const scale = Math.min(width / output.width, height / output.height, 1);
  return {
    width: Math.max(1, Math.round(output.width * scale)),
    height: Math.max(1, Math.round(output.height * scale)),
  };
}

/** Bounded display drawing from the existing oriented preview. Never encodes. */
export function CompositionPreview({ view, url, t, small }: {
  view: Pick<ResizeView, 'source' | 'crop' | 'output'>;
  small?: boolean;
  url: string;
  t: ResizeMessages;
}) {
  const image = useRef<HTMLImageElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [failed, setFailed] = useState(false);
  const { source, crop, output } = view;
  useEffect(() => setFailed(false), [url]);
  // Reuse the backing store while dragging and release it when this surface leaves.
  useEffect(() => {
    const canvas = preview.current;
    return () => {
      if (canvas) { canvas.width = 0; canvas.height = 0; }
    };
  }, [failed]);
  useEffect(() => {
    const img = image.current,
      canvas = preview.current;
    if (
      !img || !canvas || !img.complete || !img.naturalWidth ||
      !crop || !source || failed
    ) return;
    const size = compositionBitmapSize(output, small ? 128 : 1200, small ? 128 : 800);
    if (canvas.width !== size.width) canvas.width = size.width;
    if (canvas.height !== size.height) canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context) { setFailed(true); return; }
    context.clearRect(0, 0, size.width, size.height);
    drawOutput(context, img, source, crop, output, { width: img.naturalWidth, height: img.naturalHeight }, size);
  }, [crop, source, output, loaded, url, failed, small]);
  return (
    <div data-composition-preview className={s.compositionStage}>
      <img
        key={url}
        hidden
        ref={image}
        src={url}
        alt=""
        onLoad={() => setLoaded(n => n + 1)}
        onError={() => setFailed(true)}
      />
      {failed ? (
        <p role="alert" className={s.error}>{t.preview.viewer.error}</p>
      ) : (
        <canvas ref={preview} role="img" aria-label={t.composition} className={s.composition} />
      )}
    </div>
  );
}
