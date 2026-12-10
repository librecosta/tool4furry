import { useMemo, useRef, useState } from 'react';
import { ArrowCounterClockwiseIcon, ArrowUUpLeftIcon, ArrowUUpRightIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { useToast } from '../../ui/Toast';
import { Tooltip } from '../../ui/Tooltip';
import type { ToolProps } from '../types';
import { encodeBadgeQr, type ArtworkSize } from './artwork';
import { Badge3dSettings, type PhysicalSlider } from './Badge3dSettings';
import {
  imageComposition, type BadgeDocument, type BadgeFace, type BadgePhysical, type BadgeShape, type BadgeSide,
  type Lanyard, type LanyardPrint, type LanyardSide, type WorkshopView,
} from './badge-document';
import { BadgeFaceSettings } from './BadgeFaceSettings';
import { BadgeExportDialog } from './BadgeExportDialog';
import type { ContourStatus } from './BadgeContourSettings';
import { badgeHistory, initialHistory, type BadgeHistoryAction } from './badge-history';
import { BadgePreview } from './BadgePreview';
import { BadgeShapeTools } from './BadgeShapeTools';
import { initialObservation, type BadgeScene } from './badge-scene';
import { LanyardSettings } from './LanyardSettings';
import { useBadgeImages } from './use-badge-images';
import { useBadgeCutout } from './use-badge-cutout';
import threeLicense from './three.NOTICE.txt?url&no-inline';
import s from './workshop.module.scss';

const viewLabels = {
  '3d': 'fursona-badge-workshop.viewport',
  front: 'fursona-badge-workshop.front',
  back: 'fursona-badge-workshop.back',
  lanyard: 'fursona-badge-workshop.lanyard',
} as const;
const faceGroup = (side: BadgeSide, group: string) => `${side}:${group}`;
const physicalGroup = (group: PhysicalSlider) => `physical:${group}`;

export default function FursonaBadgeWorkshop({ locale }: ToolProps) {
  const t = translator(locale);
  const { notify } = useToast();
  const [history, setHistory] = useState(initialHistory);
  const latest = useRef(history);
  const workspace = useRef<HTMLElement>(null);
  const productCapture = useRef<BadgeScene['capture']>(null);
  const [productViewport, setProductViewport] = useState<ArtworkSize>();
  const [view, setView] = useState<WorkshopView>('3d');
  const [lanyardSide, setLanyardSide] = useState<LanyardSide>('outer');
  const [observation, setObservation] = useState(initialObservation);
  const [pendingSilhouette, setPendingSilhouette] = useState(false);
  const [contourStatus, setContourStatus] = useState<ContourStatus>();
  const contourRequest = useRef(0);
  const design = history.present;
  const { physical, lanyard } = design;
  const shape = pendingSilhouette ? 'silhouette' : physical.shape;
  const contourSource = design.front.imageComposition.placement === 'character' ? design.front.image?.id : undefined;

  function dispatch(action: BadgeHistoryAction) {
    const next = badgeHistory(latest.current, action);
    latest.current = next;
    setHistory(next);
  }

  function editFace(side: BadgeSide, change: (face: BadgeFace) => BadgeFace, group?: string) {
    const update = (current: BadgeDocument) => ({ ...current, [side]: change(current[side]) });
    dispatch(group ? { type: 'preview', key: faceGroup(side, group), update } : { type: 'edit', update });
  }

  const images = useBadgeImages(history, latest, ([side, slot], reference) => {
    if (slot === 'pattern') {
      editLanyardPrint(side, print => ({ ...print, image: reference }));
      return;
    }
    if (slot === 'image') {
      cutout.sourceChanged(side);
      if (side === 'front') cancelContour();
    }
    editFace(side, face => ({
      ...face, [slot]: reference,
      imageComposition: slot === 'image'
        ? { ...imageComposition(face.imageComposition.placement), fit: face.imageComposition.fit }
        : face.imageComposition,
      alternateComposition: slot === 'image' ? undefined : face.alternateComposition,
      originalImage: slot === 'image' ? undefined : face.originalImage,
    }));
  });
  const cutout = useBadgeCutout(images, latest, (side, previous, original, image) => {
    if (side === 'front') cancelContour();
    editFace(side, face => face.image?.id === previous.id ? { ...face, image, originalImage: original } : face);
  });
  const frontQr = useMemo(() => encodeBadgeQr(design.front.info.qrLink), [design.front.info.qrLink]);
  const backQr = useMemo(() => encodeBadgeQr(design.back.info.qrLink), [design.back.info.qrLink]);
  const qrs = { front: frontQr, back: backQr };
  const imageArt = (side: BadgeSide) => ({
    image: images.bitmap(design[side].image), background: images.bitmap(design[side].backgroundImage),
  });
  const canUndo = history.past.length > 0 || !!history.pending;
  const canRedo = history.future.length > 0 && !history.pending;

  function replay(type: 'undo' | 'redo' | 'reset') {
    images.cancelPending();
    cutout.cancel();
    cancelContour();
    if (type === 'reset') setPendingSilhouette(false);
    const before = latest.current.present;
    dispatch({ type });
    if (type === 'reset' && before !== latest.current.present)
      notify({ title: t('fursona-badge-workshop.resetDone'), type: 'success' });
  }

  function commitPending() {
    const pending = latest.current.pending;
    if (pending) dispatch({ type: 'commit', key: pending.key });
  }

  function editLanyard(change: (lanyard: Lanyard) => Lanyard, group?: string) {
    const update = (current: BadgeDocument) => ({ ...current, lanyard: change(current.lanyard) });
    dispatch(group ? { type: 'preview', key: `lanyard:${group}`, update } : { type: 'edit', update });
  }

  function editLanyardPrint(side: LanyardSide, change: (print: LanyardPrint) => LanyardPrint, group?: string) {
    editLanyard(current => ({ ...current, [side]: change(current[side]) }), group);
  }

  function editPhysical(change: (physical: BadgePhysical) => BadgePhysical, group?: PhysicalSlider) {
    const update = (current: BadgeDocument) => ({ ...current, physical: change(current.physical) });
    dispatch(group ? { type: 'preview', key: physicalGroup(group), update } : { type: 'edit', update });
  }

  function cancelContour() {
    contourRequest.current++;
    setContourStatus(undefined);
  }

  function selectShape(next: BadgeShape) {
    cancelContour();
    if (next === 'silhouette' && !latest.current.present.physical.contour) {
      setPendingSilhouette(true);
      return;
    }
    setPendingSilhouette(false);
    editPhysical(current => ({ ...current, shape: next }));
  }

  async function generateContour() {
    const start = latest.current.present.front;
    const source = start.image;
    if (!source || start.imageComposition.placement !== 'character' || images.replacing('front')) return;
    const request = ++contourRequest.current;
    setContourStatus('working');
    try {
      const { contourFromImage } = await import('./badge-contour');
      if (request !== contourRequest.current) return;
      const { physical, front } = latest.current.present;
      const bitmap = images.bitmap(source);
      if (!bitmap || front.image?.id !== source.id || front.imageComposition.placement !== 'character' || images.replacing('front')) {
        setContourStatus(undefined);
        return;
      }
      const contourLength = physical.contourLength ?? Math.max(physical.width, physical.height);
      const contour = contourFromImage(bitmap, physical.contourSettings, contourLength, source.id);
      if (!contour) { setContourStatus('unusable'); return; }
      editPhysical(current => ({ ...current, shape: 'silhouette', contour, contourLength }));
      setPendingSilhouette(false);
      setContourStatus(undefined);
    } catch {
      if (request === contourRequest.current) setContourStatus('unusable');
    }
  }

  const undo = t('fursona-badge-workshop.undo');
  const redo = t('fursona-badge-workshop.redo');
  const reset = t('fursona-badge-workshop.resetDesign');

  return (
    <section ref={workspace} className={s.workshop} aria-label={t('general.toolWorkspace')} data-view={view} data-three-license={threeLicense}
      onKeyDown={event => {
        if (!(event.ctrlKey || event.metaKey) || event.altKey ||
          (event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable="true"], [role="dialog"]'))) return;
        const key = event.key.toLowerCase();
        const operation = key === 'z' ? event.shiftKey ? 'redo' : 'undo' : key === 'y' ? 'redo' : undefined;
        if (!operation) return;
        event.preventDefault();
        if (operation === 'undo' ? canUndo : canRedo) replay(operation);
      }}>
      <header className={s.workspaceHeader}>
        <SegmentedControl label={t('fursona-badge-workshop.workView')} value={view}
          items={(Object.keys(viewLabels) as WorkshopView[]).map(value => ({ value, label: t(viewLabels[value]) }))}
          layout="fill" onValueChange={next => { commitPending(); setView(next); }} />
        <div className={s.actions}>
          <Tooltip content={undo}><IconButton label={undo} size="compact" variant="ghost" disabled={!canUndo}
            onClick={() => replay('undo')}><ArrowUUpLeftIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
          <Tooltip content={redo}><IconButton label={redo} size="compact" variant="ghost" disabled={!canRedo}
            onClick={() => replay('redo')}><ArrowUUpRightIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
          <Tooltip content={reset}><IconButton label={reset} size="compact" variant="ghost"
            onClick={() => replay('reset')}><ArrowCounterClockwiseIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
          <BadgeExportDialog design={design} latest={latest} images={images} view={view} lanyardSide={lanyardSide}
            viewport={productViewport} capture={productCapture} fontSource={workspace} commitPending={commitPending} locale={locale} t={t} />
        </div>
      </header>

      <BadgePreview design={design} art={{ front: imageArt('front'), back: imageArt('back') }} qrs={qrs} activeView={view}
        observation={observation} lanyardSide={lanyardSide} locale={locale} t={t}
        productCapture={productCapture} onProductViewport={setProductViewport}
        shapeTools={<BadgeShapeTools shape={shape} selectShape={selectShape} commitPending={commitPending} t={t}>
          <Badge3dSettings physical={physical} t={t} locale={locale} editPhysical={editPhysical}
            shape={shape} contourSource={contourSource} contourStatus={contourStatus} generateContour={() => void generateContour()}
            commitPhysical={group => dispatch({ type: 'commit', key: physicalGroup(group) })} />
        </BadgeShapeTools>}
        changeFinish={next => dispatch({ type: 'edit', update: current => ({ ...current, finish: next }) })}
        changeObservation={change => setObservation(current => ({ ...current, ...change }))}
        toggleLanyard={() => editLanyard(current => ({ ...current, visible: !current.visible }))}
        patterns={{ outer: images.bitmap(lanyard.outer.image), inner: images.bitmap(lanyard.inner.image) }}
        move={(side, offsetX, offsetY, preview) => editFace(side, face => ({
          ...face, imageComposition: { ...face.imageComposition, offsetX, offsetY },
        }), preview ? 'position' : undefined)}
        finishMove={(side, cancel) => dispatch({ type: cancel ? 'cancel' : 'commit', key: faceGroup(side, 'position') })} />

      {view !== '3d' && <aside key={view} className={s.settings} aria-label={t('fursona-badge-workshop.parameters')}>
        {(view === 'front' || view === 'back') && <BadgeFaceSettings key={view} side={view} face={design[view]}
          images={images} cutout={cutout} orientation={physical.orientation} qrError={qrs[view] === null} t={t} locale={locale}
          edit={(update, key) => editFace(view, update, key)}
          commit={key => dispatch({ type: 'commit', key: faceGroup(view, key) })} />}

        {view === 'lanyard' && <LanyardSettings lanyard={lanyard} side={lanyardSide} images={images} locale={locale} t={t}
          selectSide={side => { commitPending(); setLanyardSide(side); }}
          edit={(changes, group) => editLanyard(current => ({ ...current, ...changes }), group)}
          editPrint={editLanyardPrint}
          commit={group => dispatch({ type: 'commit', key: `lanyard:${group}` })} />}
      </aside>}
    </section>
  );
}
