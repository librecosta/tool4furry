import { useEffect, useState, type ReactNode } from 'react';
import { CheckCircleIcon, LightningIcon, SparkleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { removalAssetBytes } from './asset-sizes.mjs';
import { removalElapsed, type InferenceState } from './inference-client';
import type { Backend, DeviceCapabilities, Failure, Model } from './protocol';
import s from './BackgroundRemover.module.scss';

const modelOptions = {
  u2netp: { icon: LightningIcon, name: 'background-remover.quick', hint: 'background-remover.quickHint' },
  birefnet: { icon: SparkleIcon, name: 'background-remover.detailed', hint: 'background-remover.detailedHint' },
} as const;
const modelIds = Object.keys(modelOptions) as Model[];

export const phaseLabels = {
  idle: 'background-remover.idle', 'preparing-resources': 'background-remover.resources',
  'initializing-model': 'background-remover.initializing', 'removing-background': 'background-remover.running',
  'preparing-result': 'background-remover.resultPreparing', completed: 'background-remover.completed',
  cancelled: 'background-remover.cancelled', failed: 'background-remover.failed',
} as const;

const failures = {
  unsupported: 'background-remover.error.unsupported', image: 'background-remover.error.image',
  resource: 'background-remover.error.resource', initialization: 'background-remover.error.initialization',
  inference: 'background-remover.error.inference', result: 'background-remover.error.result',
  'device-lost': 'background-remover.error.device', memory: 'background-remover.error.memory',
  worker: 'background-remover.error.inference',
} as const satisfies Record<Failure['code'], string>;

export function ProcessingNotice({ t, locale, state, retained, onCancel }: {
  t: Translate; locale: string; state: InferenceState; retained: boolean; onCancel: () => void;
}) {
  const [now, setNow] = useState(() => performance.now());
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const timer = window.setInterval(() => setNow(performance.now()), 200);
    return () => window.clearInterval(timer);
  }, []);
  const progress = state.progress;
  const phase = t(phaseLabels[state.phase]);
  const size = (bytes: number) => new Intl.NumberFormat(locale, {
    style: 'unit', unit: bytes < 1_000_000 ? 'kilobyte' : 'megabyte', maximumFractionDigits: 1,
  }).format(bytes / (bytes < 1_000_000 ? 1_000 : 1_000_000));
  const elapsed = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    .format(Math.max(0, removalElapsed(state, now).totalMs) / 1000);

  return <div className={s.processingLayer} data-retained={retained || undefined}>
    <motion.section className={s.processing} initial={reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} aria-label={phase}>
      <div className={s.processingHeading}>
        <div><p className={s.processingModel}>{t(modelOptions[state.selection.model].name)}</p><strong>{phase}</strong></div>
        <span className={s.elapsed}>{t('background-remover.elapsed', { time: elapsed })}</span>
      </div>
      <Progress label={phase} value={progress?.totalBytesRead} max={progress?.totalBytes} showLabel={false} showValue={false} />
      {progress && <>
        <div className={s.processingReadout}>
          <span>{t('background-remover.bytes', { read: size(progress.totalBytesRead), total: size(progress.totalBytes) })}</span>
          <strong>{new Intl.NumberFormat(locale, { style: 'percent' }).format(progress.totalBytesRead / progress.totalBytes)}</strong>
        </div>
        <p className={s.resourceReadout}>
          {t(progress.current === 'model' ? 'background-remover.modelResource' : 'background-remover.runtimeResource')} · {' '}
          {t('background-remover.bytes', { read: size(progress.resourceBytesRead), total: size(progress.resourceBytesTotal) })}
        </p>
      </>}
      <div className={s.processingActions}>
        <span>{t('background-remover.private')}</span>
        <Button variant="secondary" size="sm" onClick={onCancel}>{t('background-remover.cancel')}</Button>
      </div>
    </motion.section>
  </div>;
}

export function RemovalControls({ t, locale, state, device, busy, canRun, modified, onModel, onBackend, onRun, children }: {
  t: Translate; locale: string; state: InferenceState; device?: DeviceCapabilities; busy: boolean; canRun: boolean;
  modified: boolean; onModel: (model: Model) => void; onBackend: (backend: Backend) => void; onRun: () => void;
  children?: ReactNode;
}) {
  const [confirmRun, setConfirmRun] = useState(false);
  const { selection, sessionReady, error } = state;
  const wasmAvailable = !!device?.wasm;
  const memory = device?.deviceMemoryGiB;
  const mb = new Intl.NumberFormat(locale, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 });
  const resourceSize = mb.format((removalAssetBytes.models[selection.model] + removalAssetBytes.runtime[selection.backend]) / 1_000_000);
  const offerWasm = selection.backend === 'webgpu' && wasmAvailable &&
    (error?.code === 'device-lost' || error?.code === 'unsupported' || error?.code === 'initialization' || error?.code === 'inference');
  const retry = state.phase === 'failed' || state.phase === 'cancelled';
  const runLabel = t(retry ? 'background-remover.retry' : 'background-remover.remove');
  const run = <Button variant="primary" className={s.run} disabled={!canRun || busy} onClick={modified ? undefined : onRun}>
    <SparkleIcon size={18} aria-hidden /> {runLabel}
  </Button>;

  return <aside className={s.inspector} aria-label={t('background-remover.removal')}>
    <section className={s.controlSection}>
      <h2>{t('background-remover.removal')}</h2>
      <SegmentedControl<Model> label={t('background-remover.model')} value={selection.model}
        density="compact" className={s.removalTrack} itemClassName={s.removalSegment} disabled={busy} onValueChange={onModel}
        items={modelIds.map(value => {
          const { icon: Icon, name } = modelOptions[value];
          return { value, label: <><Icon size={16} aria-hidden />{t(name)}</> };
        })} />
      <SegmentedControl<Backend> label={t('background-remover.backend')} value={selection.backend}
        density="compact" className={s.removalTrack} itemClassName={s.removalSegment} disabled={busy} onValueChange={onBackend}
        items={[
          { value: 'wasm', label: 'WASM', disabled: !wasmAvailable },
          { value: 'webgpu', label: 'WebGPU', disabled: !wasmAvailable || !device?.adapter },
        ]} />
      <dl className={s.removalDetails}>
        <div>
          <dt>{t('background-remover.memory')}</dt>
          <dd>{memory === undefined ? t('background-remover.unknown') : t('background-remover.memoryValue', { size: memory })}</dd>
        </div>
        <div>
          <dt>{t(sessionReady ? 'background-remover.modelResources' : 'background-remover.resourceSize')}</dt>
          <dd>{sessionReady ? <span className={s.resourceReady}><CheckCircleIcon size={14} aria-hidden />
            {t('background-remover.resourceReady')}</span> : resourceSize}</dd>
        </div>
      </dl>
      <p className={s.note}>{t(modelOptions[selection.model].hint)}</p>
      {selection.model === 'birefnet' && device?.detailedMemoryWarning && <InlineAlert tone="warning">{t('background-remover.memoryWarning')}</InlineAlert>}
      {modified ? <ConfirmDialog open={confirmRun} onOpenChange={setConfirmRun} title={t('background-remover.replaceMask')}
        description={t('background-remover.replaceMaskHint')} confirmLabel={runLabel}
        cancelLabel={t('background-remover.cancel')} trigger={run} onConfirm={onRun} /> : run}
      {error && <InlineAlert tone="danger" announce="assertive">
        <div className={s.controlSection}>
          {t(failures[error.code])}
          {offerWasm && <Button variant="secondary" size="sm" onClick={() => onBackend('wasm')}>
            {t('background-remover.switchWasm')}
          </Button>}
        </div>
      </InlineAlert>}
    </section>
    {children}
  </aside>;
}
