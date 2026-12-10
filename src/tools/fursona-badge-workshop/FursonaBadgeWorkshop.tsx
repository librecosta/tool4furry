import { useMemo, useRef, useState } from 'react';
import { ArrowCounterClockwiseIcon, ArrowUUpLeftIcon, ArrowUUpRightIcon } from '@phosphor-icons/react';
import { translator } from '../../i18n/runtime';
import { IconButton } from '../../ui/Button';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { SwitchField } from '../../ui/SwitchField';
import { TextField } from '../../ui/TextField';
import { useToast } from '../../ui/Toast';
import { Tooltip } from '../../ui/Tooltip';
import type { ToolProps } from '../types';
import { encodeBadgeQr } from './artwork';
import { BadgeColorField } from './BadgeColorField';
import {
  badgePhysical, badgeSizes, imageComposition, type BadgeDocument, type BadgeFace, type BadgeSide,
  type BadgeSize, type Finish, type Orientation, type WorkshopView,
} from './badge-document';
import { BadgeFaceSettings } from './BadgeFaceSettings';
import { badgeHistory, initialHistory, type BadgeHistoryAction } from './badge-history';
import { BadgePreview } from './BadgePreview';
import { useBadgeImages } from './use-badge-images';
import threeLicense from './three.NOTICE.txt?url&no-inline';
import s from './workshop.module.scss';

const viewLabels = {
  '3d': 'fursona-badge-workshop.viewport',
  front: 'fursona-badge-workshop.front',
  back: 'fursona-badge-workshop.back',
  lanyard: 'fursona-badge-workshop.lanyard',
} as const;
const orientationLabels = {
  portrait: 'fursona-badge-workshop.portrait', landscape: 'fursona-badge-workshop.landscape',
} as const;
const sizeLabels = {
  standard: 'fursona-badge-workshop.standard', art: 'fursona-badge-workshop.art', large: 'fursona-badge-workshop.large',
} as const;
const finishLabels = {
  glossy: 'fursona-badge-workshop.glossy', matte: 'fursona-badge-workshop.matte',
} as const;
const faceGroup = (side: BadgeSide, group: string) => `${side}:${group}`;

export default function FursonaBadgeWorkshop({ locale }: ToolProps) {
  const t = translator(locale);
  const { notify } = useToast();
  const [history, setHistory] = useState(initialHistory);
  const latest = useRef(history);
  const [view, setView] = useState<WorkshopView>('3d');
  const design = history.present;
  const { physical, finish, lanyard } = design;

  function dispatch(action: BadgeHistoryAction) {
    const next = badgeHistory(latest.current, action);
    latest.current = next;
    setHistory(next);
  }

  function editFace(side: BadgeSide, change: (face: BadgeFace) => BadgeFace, group?: string) {
    const update = (current: BadgeDocument) => ({ ...current, [side]: change(current[side]) });
    dispatch(group ? { type: 'preview', key: faceGroup(side, group), update } : { type: 'edit', update });
  }

  const images = useBadgeImages(history, latest, (side, slot, reference) => {
    editFace(side, face => ({
      ...face, [slot]: reference,
      imageComposition: slot === 'image'
        ? { ...imageComposition(face.imageComposition.placement), fit: face.imageComposition.fit }
        : face.imageComposition,
    }));
  });
  const frontQr = useMemo(() => encodeBadgeQr(design.front.info.qrLink), [design.front.info.qrLink]);
  const backQr = useMemo(() => encodeBadgeQr(design.back.info.qrLink), [design.back.info.qrLink]);
  const qrs = { front: frontQr, back: backQr };
  const imageArt = (side: BadgeSide) => ({
    image: images.bitmap(design[side].image), background: images.bitmap(design[side].backgroundImage),
  });
  const dimensions = new Intl.NumberFormat(locale);
  const canUndo = history.past.length > 0 || !!history.pending;
  const canRedo = history.future.length > 0 && !history.pending;

  function replay(type: 'undo' | 'redo' | 'reset') {
    images.cancelPending();
    const before = latest.current.present;
    dispatch({ type });
    if (type === 'reset' && before !== latest.current.present)
      notify({ title: t('fursona-badge-workshop.resetDone'), type: 'success' });
  }

  function switchView(next: WorkshopView) {
    const pending = latest.current.pending;
    if (pending) dispatch({ type: 'commit', key: pending.key });
    setView(next);
  }

  function editLanyard(changes: Partial<BadgeDocument['lanyard']>, group?: string) {
    const update = (current: BadgeDocument) => ({ ...current, lanyard: { ...current.lanyard, ...changes } });
    dispatch(group ? { type: 'preview', key: group, update } : { type: 'edit', update });
  }

  const undo = t('fursona-badge-workshop.undo');
  const redo = t('fursona-badge-workshop.redo');
  const reset = t('fursona-badge-workshop.resetDesign');

  return (
    <section className={s.workshop} aria-label={t('general.toolWorkspace')} data-three-license={threeLicense}
      onKeyDown={event => {
        if (!(event.ctrlKey || event.metaKey) || event.altKey ||
          (event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable="true"]'))) return;
        const key = event.key.toLowerCase();
        const operation = key === 'z' ? event.shiftKey ? 'redo' : 'undo' : key === 'y' ? 'redo' : undefined;
        if (!operation) return;
        event.preventDefault();
        if (operation === 'undo' ? canUndo : canRedo) replay(operation);
      }}>
      <div className={s.toolbar}>
        <SegmentedControl label={t('fursona-badge-workshop.workView')} value={view}
          items={(Object.keys(viewLabels) as WorkshopView[]).map(value => ({ value, label: t(viewLabels[value]) }))}
          layout="fill" onValueChange={switchView} />
        <div className={s.actions}>
          <Tooltip content={undo}><IconButton label={undo} size="compact" variant="ghost" disabled={!canUndo}
            onClick={() => replay('undo')}><ArrowUUpLeftIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
          <Tooltip content={redo}><IconButton label={redo} size="compact" variant="ghost" disabled={!canRedo}
            onClick={() => replay('redo')}><ArrowUUpRightIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
          <Tooltip content={reset}><IconButton label={reset} size="compact" variant="ghost"
            onClick={() => replay('reset')}><ArrowCounterClockwiseIcon size={18} aria-hidden="true" /></IconButton></Tooltip>
        </div>
      </div>

      <BadgePreview design={design} art={{ front: imageArt('front'), back: imageArt('back') }} qrs={qrs} activeView={view} t={t}
        move={(side, offsetX, offsetY, preview) => editFace(side, face => ({
          ...face, imageComposition: { ...face.imageComposition, offsetX, offsetY },
        }), preview ? 'position' : undefined)}
        finishMove={(side, cancel) => dispatch({ type: cancel ? 'cancel' : 'commit', key: faceGroup(side, 'position') })} />

      <div className={s.settings}>
        {view === '3d' && <section className={s.panel} aria-label={t('fursona-badge-workshop.badge')}>
          <SegmentedControl label={t('fursona-badge-workshop.orientation')} value={physical.orientation} layout="fill"
            items={(Object.keys(orientationLabels) as Orientation[]).map(value => ({ value, label: t(orientationLabels[value]) }))}
            onValueChange={orientation => dispatch({
              type: 'edit', update: current => ({ ...current, physical: badgePhysical(current.physical.preset, orientation) }),
            })} />
          <SegmentedControl label={t('fursona-badge-workshop.size')} value={physical.preset} layout="fill"
            items={(Object.keys(badgeSizes) as BadgeSize[]).map(value => ({ value, label: t(sizeLabels[value]) }))}
            onValueChange={size => dispatch({
              type: 'edit', update: current => ({ ...current, physical: badgePhysical(size, current.physical.orientation) }),
            })} />
          <output className={s.dimensions} aria-label={t('fursona-badge-workshop.size')}>
            {dimensions.format(physical.width)} × {dimensions.format(physical.height)} mm
          </output>
          <SegmentedControl label={t('fursona-badge-workshop.finish')} value={finish} layout="fill"
            items={(Object.keys(finishLabels) as Finish[]).map(value => ({ value, label: t(finishLabels[value]) }))}
            onValueChange={next => dispatch({ type: 'edit', update: current => ({ ...current, finish: next }) })} />
          <SwitchField label={t('fursona-badge-workshop.showLanyard')} checked={lanyard.visible}
            onCheckedChange={visible => editLanyard({ visible })} />
        </section>}

        {(view === 'front' || view === 'back') && <BadgeFaceSettings key={view} side={view} face={design[view]}
          images={images} qrError={qrs[view] === null} t={t} locale={locale}
          edit={(update, key) => editFace(view, update, key)}
          commit={key => dispatch({ type: 'commit', key: faceGroup(view, key) })} />}

        {view === 'lanyard' && <section className={s.panel} aria-label={t('fursona-badge-workshop.lanyard')}>
          <BadgeColorField label={t('fursona-badge-workshop.lanyardColor')} locale={locale} t={t} color={lanyard.color}
            change={color => editLanyard({ color }, 'lanyard-color')}
            commit={() => dispatch({ type: 'commit', key: 'lanyard-color' })} />
          <TextField label={t('fursona-badge-workshop.printText')} value={lanyard.print}
            onChange={print => editLanyard({ print }, 'lanyard-print')}
            onBlur={() => dispatch({ type: 'commit', key: 'lanyard-print' })} />
          <BadgeColorField label={t('fursona-badge-workshop.printColor')} locale={locale} t={t} color={lanyard.printColor}
            change={printColor => editLanyard({ printColor }, 'lanyard-print-color')}
            commit={() => dispatch({ type: 'commit', key: 'lanyard-print-color' })} />
        </section>}
      </div>
    </section>
  );
}
