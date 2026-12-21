import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Button } from '../../ui/Button';
import { SliderField } from '../../ui/SliderField';
import { centered, moveFrame, placement, type Framing } from '../image/placement';
import { PositionGrid } from '../image/PositionGrid';
import { fitScale, type PreviewPoint as Point } from '../image/preview-geometry';
import { usePreviewWheel } from '../image/use-preview-wheel';
import type { ImageSource } from '../image/types';
import type { CropRect } from './geometry';
import type { Output } from './render';
import type { ResizeMessages } from './messages';
import { CompositionPreview } from './CompositionPreview';
import s from './resize.styles.module.scss';
import c from './crop-workspace.styles.module.scss';

type Props = {
  source: ImageSource; crop: CropRect; output: Output; url: string; t: ResizeMessages;
  naturalPad: boolean;
  batchDefault?: Framing;
  followsBatch?: boolean;
  close: () => void;
  commit: (frame?: Framing) => void;
};

export function FrameDialog(props: Props) {
  return <Dialog.Root open onOpenChange={open => { if (!open) props.close(); }}>
    <Dialog.Portal>
      <Dialog.Backdrop className={c.backdrop}/>
      <FrameEditor {...props}/>
    </Dialog.Portal>
  </Dialog.Root>;
}

function FrameEditor({source, crop, output, url, t, naturalPad, batchDefault, followsBatch, close, commit}: Props) {
  const initial = output.placement!;
  const [draft, setDraft] = useState<Framing | undefined>(followsBatch ? undefined : initial.focus);
  const focus = draft ?? batchDefault!;
  const options = {...initial, focus};
  const {range} = placement(crop, output, options);
  const fill = initial.fit === 'fill';
  const region = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const start = useRef<{center: Point; distance: number; focus: Framing}>(undefined);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const element = region.current!;
    const resize = () => setScale(fitScale(output, {width: element.clientWidth, height: element.clientHeight}));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [output.width, output.height]);

  function local({clientX, clientY}: {clientX: number; clientY: number}) {
    const box = stage.current!.getBoundingClientRect();
    return { x: (clientX - box.left) * output.width / box.width, y: (clientY - box.top) * output.height / box.height };
  }
  usePreviewWheel(stage, (factor, _, event) => {
    if (naturalPad) return false;
    const anchor = local(event);
    setDraft(previous => {
      const focus = previous ?? batchDefault!;
      return moveFrame(crop, output, {...initial, focus}, focus.zoom * factor, anchor);
    });
    return true;
  });
  const gesture = () => {
    const [a, b = a] = pointers.current.values();
    return a && {center: {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2},
      distance: Math.hypot(a.x - b.x, a.y - b.y), focus};
  };
  const finish = (event: PointerEvent) => {
    if (pointers.current.delete(event.pointerId)) start.current = gesture();
  };
  const done = () => {
    if (draft !== (followsBatch ? undefined : initial.focus)) commit(draft);
    close();
  };
  return <Dialog.Popup initialFocus={stage} className={c.dialog} data-image-resize-crop onKeyDown={event => {
    if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button')) {
      event.preventDefault();
      done();
    }
  }}>
    <header className={c.dialogHeader}>
      <div className={c.identity}>
        <Dialog.Title className={c.title}>{t.frame} · {output.width} × {output.height}</Dialog.Title>
        <Dialog.Description className={c.filename}>{source.file.name}</Dialog.Description>
      </div>
      <div className={s.actions}>
        <Button onClick={close}>{t.cancel}</Button>
        <Button variant="primary" onClick={done}>{t.done}</Button>
      </div>
    </header>
    <div className={s.frameLayout}>
      <div className={s.frameRegion} ref={region}>
        <div ref={stage} className={s.frameStage} tabIndex={0} role="region" aria-label={t.frame}
          style={{ width: output.width * scale, height: output.height * scale }}
          onPointerDown={event => {
            if (event.button !== 0 || pointers.current.size >= 2) return;
            event.preventDefault();
            event.currentTarget.focus({preventScroll:true});
            event.currentTarget.setPointerCapture(event.pointerId);
            pointers.current.set(event.pointerId, local(event));
            start.current = gesture();
          }}
          onPointerMove={event => {
            const origin = start.current;
            if (!origin || !pointers.current.has(event.pointerId)) return;
            pointers.current.set(event.pointerId, local(event));
            const next = gesture()!;
            const factor = !naturalPad && origin.distance ? next.distance / origin.distance : 1;
            setDraft(moveFrame(crop, output, {...initial, focus: origin.focus}, origin.focus.zoom * factor, origin.center, next.center));
          }}
          onPointerUp={finish} onLostPointerCapture={finish} onPointerCancel={finish}>
          <CompositionPreview view={{source, crop, output: {...output, placement: options}}} t={t} url={url}/>
        </div>
      </div>
      <aside className={s.frameSidebar}>
        {!naturalPad && <>
          <span>{t.frameHint}</span>
          <SliderField label={t.zoom} min={fill ? 100 : 10} max={fill ? 500 : 100} unit="%"
            value={Math.round(focus.zoom * 100)} onValueChange={v => setDraft(moveFrame(crop, output, options, v / 100))}/>
        </>}
        <div className={s.actions}>
          <PositionGrid labels={t} focus={focus} range={range} onChange={point => setDraft({...focus,...point})}/>
          <div className={s.stack}>
            <Button variant="ghost" size="sm" onClick={() => setDraft(centered)}>{t.resetFrame}</Button>
            {batchDefault && <Button size="sm" aria-pressed={!draft} onClick={() => setDraft(undefined)}>{t.follow}</Button>}
          </div>
        </div>
      </aside>
    </div>
  </Dialog.Popup>;
}
