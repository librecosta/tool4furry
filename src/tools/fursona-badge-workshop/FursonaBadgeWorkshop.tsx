import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowCounterClockwiseIcon, ArrowUUpLeftIcon, ArrowUUpRightIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { useToast } from '../../ui/Toast';
import { Tooltip } from '../../ui/Tooltip';
import qrEncoderNotice from '../qr-code-generator/qrcode.NOTICE.txt?url';
import type { ToolProps } from '../types';
import type { ArtworkSize } from './artwork';
import { BadgeRectangleSettings, BadgeSharedSettings, type PhysicalSlider } from './Badge3dSettings';
import { contourFromImage } from './badge-contour';
import {
  badgeSizes, contourSource, defaultBadgeCharacter, faceImageReference, imageComposition, initialBadge, placeBadgeImage,
  type BadgeContour, type BadgeDocument, type BadgeFace, type BadgePhysical, type BadgeShape, type BadgeSide,
  type Lanyard, type LanyardPrint, type LanyardSide, type WorkshopView,
} from './badge-document';
import { BadgeFaceSettings } from './BadgeFaceSettings';
import { BadgeFaceTools } from './BadgeFaceTools';
import { BadgeExportDialog } from './BadgeExportDialog';
import { BadgeContourSettings } from './BadgeContourSettings';
import { badgeHistory, initialHistory, type BadgeHistoryAction } from './badge-history';
import { faceDefinition, faceQrContent } from './badge-template-layout';
import { BadgePreview, type ProductCapture } from './BadgePreview';
import { encodeBadgeQr } from './badge-qr';
import { defaultBadgeQr } from './badge-qr-styles';
import { BadgeShapeTools } from './BadgeShapeTools';
import { initialObservation } from './badge-scene';
import { LanyardPrintSettings, LanyardSizeSettings } from './LanyardSettings';
import { useBadgeImages, type BadgeImages } from './use-badge-images';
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

function useFaceQrs(face: BadgeFace, hasContour: boolean, side: BadgeSide, images: BadgeImages) {
  const first = faceQrContent(face, hasContour, side, 'qr1');
  const second = faceQrContent(face, hasContour, side, 'qr2');
  const { qrAppearance, textColor } = face;
  const image1 = images.bitmap(qrAppearance?.qr1?.image);
  const image2 = images.bitmap(qrAppearance?.qr2?.image);
  const qr1 = useMemo(() => encodeBadgeQr(first, qrAppearance?.qr1, textColor, image1), [first, qrAppearance?.qr1, textColor, image1]);
  const qr2 = useMemo(() => encodeBadgeQr(second, qrAppearance?.qr2, textColor, image2), [second, qrAppearance?.qr2, textColor, image2]);
  return useMemo(() => ({ qr1, qr2 }), [qr1, qr2]);
}

export default function FursonaBadgeWorkshop({ locale }: ToolProps) {
  const t = translator(locale);
  const { notify } = useToast();
  const [history, setHistory] = useState(initialHistory);
  const latest = useRef(history);
  const workspace = useRef<HTMLElement>(null);
  const productCapture = useRef<ProductCapture>(null);
  const defaultContour = useRef<BadgeContour | null | undefined>(undefined);
  const [productViewport, setProductViewport] = useState<ArtworkSize>();
  const [view, setView] = useState<WorkshopView>('3d');
  const [observation, setObservation] = useState(initialObservation);
  const design = history.present;
  const { physical, lanyard } = design;

  function dispatch(action: BadgeHistoryAction) {
    const next = badgeHistory(latest.current, action);
    latest.current = next;
    setHistory(next);
  }

  function editFace(side: BadgeSide, change: (face: BadgeFace) => BadgeFace, group?: string) {
    const update = (current: BadgeDocument) => {
      const face = current[side];
      const next = change(face);
      const edited = { ...current, [side]: next };
      if (side === 'front' && current.physical.shape === 'silhouette' &&
        contourSource(face)?.id !== contourSource(next)?.id) {
        return updateContour(current, edited);
      }
      return edited;
    };
    dispatch(group ? { type: 'preview', key: faceGroup(side, group), update } : { type: 'edit', update });
  }

  const images = useBadgeImages(history, latest, ([side, slot], reference, asCharacter) => {
    if (slot === 'pattern') {
      editLanyardPrint(side, print => ({ ...print, image: reference }));
      return;
    }
    if (slot === 'qr1' || slot === 'qr2') {
      editFace(side, face => ({ ...face, qrAppearance: {
        ...face.qrAppearance, [slot]: { ...(face.qrAppearance?.[slot] ?? defaultBadgeQr), image: reference },
      } }));
      return;
    }
    if (slot === 'fullArtwork') {
      editFace(side, face => ({ ...face, fullArtwork: { image: reference },
        imageComposition: face.imageComposition.placement === 'full'
          ? { ...imageComposition('full'), fit: face.imageComposition.fit } : face.imageComposition,
        alternateComposition: face.alternateComposition?.placement === 'full'
          ? { ...imageComposition('full'), fit: face.alternateComposition.fit } : face.alternateComposition }));
      return;
    }
    if (slot !== 'image') {
      editFace(side, face => slot === 'backgroundImage'
        ? { ...face, backgroundImage: reference, backgroundOpacity: reference ? face.backgroundOpacity : undefined }
        : { ...face, [slot]: reference });
      return;
    }
    cutout.sourceChanged(side);
    editFace(side, face => {
      const placed = asCharacter ? placeBadgeImage(face, 'character') : face;
      const { placement, fit } = placed.imageComposition;
      return { ...placed, image: reference, imageComposition: { ...imageComposition(placement), fit },
        alternateComposition: placed.fullArtwork ? placed.alternateComposition : undefined, originalImage: undefined };
    });
  });
  const cutout = useBadgeCutout(images, latest, (side, previous, original, image) => {
    editFace(side, face => face.image?.id === previous.id ? { ...face, image, originalImage: original } : face);
  });
  const { defaultCharacter } = images;
  useEffect(() => {
    if (defaultCharacter === undefined || defaultContour.current !== undefined) return;
    let contour: BadgeContour | null = null;
    try {
      if (defaultCharacter) {
        const result = contourFromImage(defaultCharacter, initialBadge.physical.contourSettings, badgeSizes.art[1], defaultBadgeCharacter.id);
        if ('contour' in result) contour = result.contour;
      }
    } catch { /* Keep the workspace usable if the default image cannot be sampled. */ }
    defaultContour.current = contour;
    dispatch({ type: 'prepareDefaultContour', contour });
  }, [defaultCharacter]);

  const pendingContour = physical.shape === 'silhouette' && !physical.contour && !physical.contourIssue &&
    contourSource(design.front)?.id === defaultBadgeCharacter.id;
  const hasContour = physical.shape === 'silhouette' && (!!physical.contour || pendingContour);
  const frontQr = useFaceQrs(design.front, hasContour, 'front', images);
  const backQr = useFaceQrs(design.back, hasContour, 'back', images);
  const qrs = { front: frontQr, back: backQr };
  const imageArt = (side: BadgeSide) => ({
    image: images.bitmap(faceImageReference(design[side])), background: images.bitmap(design[side].backgroundImage),
    logo: images.bitmap(design[side].logo),
  });
  const canUndo = history.past.length > 0 || !!history.pending;
  const canRedo = history.future.length > 0 && !history.pending;

  function replay(type: 'undo' | 'redo' | 'reset') {
    images.cancelPending();
    cutout.cancel();
    const before = latest.current.present;
    dispatch(type === 'reset' ? { type, contour: defaultContour.current } : { type });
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

  function commitPhysical(group: PhysicalSlider) {
    dispatch({ type: 'commit', key: physicalGroup(group) });
  }

  function selectShape(next: BadgeShape) {
    if (latest.current.present.physical.shape === next) return;
    if (next === 'rectangle') {
      editPhysical(physical => ({ ...physical, shape: next, contour: undefined, contourIssue: undefined }));
      return;
    }
    editContour(physical => ({ ...physical, shape: next }));
  }

  function editContour(edit: (physical: BadgePhysical) => BadgePhysical) {
    dispatch({ type: 'edit', update: current => {
      const physical = edit(current.physical);
      return physical === current.physical ? current : updateContour(current, { ...current, physical });
    } });
  }

  function updateContour(previous: BadgeDocument, next: BadgeDocument): BadgeDocument {
    const { front, physical } = next;
    const source = contourSource(front);
    if (!source) return { ...next, physical: { ...physical, contour: undefined, contourIssue: undefined } };

    const bitmap = images.bitmap(source);
    if (!bitmap && source.id === defaultBadgeCharacter.id && images.defaultCharacter === undefined)
      return { ...next, physical: { ...physical, contour: undefined, contourIssue: undefined } };
    const length = physical.contourLength ?? Math.max(physical.width, physical.height);
    // Keep the source, settings and outline in the same history operation.
    // Decode and cutout apply against the latest document before reaching here.
    try {
      if (bitmap) {
        const result = contourFromImage(bitmap, physical.contourSettings, length, source.id);
        if ('contour' in result) return { ...next, physical: { ...physical, contour: result.contour,
          contourLength: length, contourIssue: undefined } };
        if (result.issue === 'opaque') return { ...next, physical: { ...physical, contourIssue: 'opaque' } };
      }
    } catch { /* Retain the usable design if the image cannot be read. */ }
    if (previous.physical.contour) {
      notify({ title: t('fursona-badge-workshop.contourInvalid'), type: 'error' });
      return previous;
    }
    return { ...next, physical: { ...physical, contour: undefined, contourIssue: 'unusable' } };
  }

  const undo = t('fursona-badge-workshop.undo');
  const redo = t('fursona-badge-workshop.redo');
  const reset = t('fursona-badge-workshop.resetDesign');
  const lanyardSettings = {
    lanyard, locale, t,
    edit: (changes: Partial<Lanyard>, group?: string) => editLanyard(current => ({ ...current, ...changes }), group),
    commit: (group: string) => dispatch({ type: 'commit', key: `lanyard:${group}` }),
  };
  const side = view === 'front' || view === 'back' ? view : undefined;
  const face = side ? design[side] : undefined;
  const definition = side && face && faceDefinition(face, hasContour, side);
  const showFaceContent = definition?.fields.some(field => field !== 'image' && field !== 'logo');
  const editCurrentFace = (update: (face: BadgeFace) => BadgeFace, group?: string) => {
    if (side) editFace(side, update, group);
  };
  const commitCurrentFace = (group: string) => {
    if (side) dispatch({ type: 'commit', key: faceGroup(side, group) });
  };

  return (
    <section ref={workspace} className={s.workshop} aria-label={t('general.toolWorkspace')} data-view={view}
      data-face-content={showFaceContent || undefined} data-three-license={threeLicense}
      data-qr-encoder-license={qrEncoderNotice}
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
          <BadgeExportDialog design={design} latest={latest} images={images} view={view} pendingContour={pendingContour}
            viewport={productViewport} capture={productCapture} fontSource={workspace} commitPending={commitPending} locale={locale} t={t} />
        </div>
      </header>

      <BadgePreview design={design} art={{ front: imageArt('front'), back: imageArt('back') }} qrs={qrs} activeView={view} pendingContour={pendingContour}
        observation={observation} locale={locale} t={t}
        productCapture={productCapture} onProductViewport={setProductViewport}
        faceTools={side && face && definition && <BadgeFaceTools side={side} face={face} definition={definition}
          orientation={physical.orientation} hasContour={hasContour} images={images} cutout={cutout}
          edit={editCurrentFace} commit={commitCurrentFace} commitPending={commitPending} locale={locale} t={t} />}
        editLanyard={lanyardSettings.edit} commitPending={commitPending} ribbonSettings={{
          size: <LanyardSizeSettings {...lanyardSettings} />,
          outer: <LanyardPrintSettings {...lanyardSettings} side="outer" images={images} editPrint={editLanyardPrint} />,
          inner: <LanyardPrintSettings {...lanyardSettings} side="inner" images={images} editPrint={editLanyardPrint} />,
        }}
        shapeTools={<BadgeShapeTools shape={physical.shape} selectShape={selectShape} commitPending={commitPending} t={t} settings={{
          rectangle: <BadgeRectangleSettings physical={physical} t={t} locale={locale} editPhysical={editPhysical} commitPhysical={commitPhysical} />,
          silhouette: <BadgeContourSettings physical={physical} front={design.front} images={images} cutout={cutout}
            useCharacter={() => editFace('front', face => placeBadgeImage(face, 'character'))}
            restoreOriginal={() => {
              cutout.sourceChanged('front');
              editFace('front', face => ({ ...face, image: face.originalImage ?? face.image, originalImage: undefined }));
            }}
            update={editContour} editPhysical={editPhysical} commitPhysical={commitPhysical} t={t} locale={locale} />,
          shared: <BadgeSharedSettings physical={physical} lanyardVisible={lanyard.visible}
            setLanyardVisible={visible => editLanyard(current => ({ ...current, visible }))}
            editPhysical={editPhysical} commitPhysical={commitPhysical} t={t} />,
        }} />}
        changeFinish={next => dispatch({ type: 'edit', update: current => ({ ...current, finish: next }) })}
        changeObservation={change => setObservation(current => ({ ...current, ...change }))}
        patterns={{ outer: images.bitmap(lanyard.outer.image), inner: images.bitmap(lanyard.inner.image) }}
        move={(side, offsetX, offsetY, preview) => editFace(side, face => ({
          ...face, imageComposition: { ...face.imageComposition, offsetX, offsetY },
        }), preview ? 'position' : undefined)}
        finishMove={(side, cancel) => dispatch({ type: cancel ? 'cancel' : 'commit', key: faceGroup(side, 'position') })} />

      {side && face && definition && showFaceContent && <BadgeFaceSettings key={side} face={face}
        definition={definition} qrs={qrs[side]} side={side} images={images} locale={locale}
        t={t} edit={editCurrentFace} commit={commitCurrentFace} />}
    </section>
  );
}
