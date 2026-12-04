import { useEffect, useState, type ReactNode } from 'react';
import { CheckIcon, LightningIcon, SparkleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import type { Translate } from '../../i18n/runtime';
import { Button } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Collapsible } from '../../ui/Disclosure';
import { InlineAlert } from '../../ui/InlineAlert';
import { Progress } from '../../ui/Progress';
import { SelectField } from '../../ui/SelectField';
import { removalAssetBytes } from './asset-sizes.mjs';
import { removalElapsed, type InferenceState } from './inference-client';
import type { Backend, DeviceCapabilities, Failure, Model } from './protocol';
import s from './BackgroundRemover.module.scss';

const models = [
  { id: 'u2netp', icon: LightningIcon, name: 'background-remover.quick', hint: 'background-remover.quickHint' },
  { id: 'birefnet', icon: SparkleIcon, name: 'background-remover.detailed', hint: 'background-remover.detailedHint' },
] as const;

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

function modelLabel(t: Translate, model: Model) {
  return t(model === 'u2netp' ? 'background-remover.quick' : 'background-remover.detailed');
}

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
        <div><p className={s.processingModel}>{modelLabel(t, state.selection.model)}</p><strong>{phase}</strong></div>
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

export function RemovalControls({ t, locale, state, device, busy, canRun, modified, onModel, onBackend, onRun, children, output }: {
  t: Translate; locale: string; state: InferenceState; device?: DeviceCapabilities; busy: boolean; canRun: boolean;
  modified: boolean; onModel: (model: Model) => void; onBackend: (backend: Backend) => void; onRun: () => void;
  children?: ReactNode;
  output?: ReactNode;
}) {
  const [deviceOpen, setDeviceOpen] = useState(false);
  const [confirmRun, setConfirmRun] = useState(false);
  const { selection, runtime, error } = state;
  const backendLabel = (backend: Backend) => t(backend === 'webgpu' ? 'background-remover.webgpu' : 'background-remover.wasm');
  const availability = (available?: boolean) => t(available === undefined ? 'background-remover.unknown'
    : available ? 'background-remover.available' : 'background-remover.unavailable');
  const mb = new Intl.NumberFormat(locale, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 });
  const total = (model: Model, backend: Backend) => (removalAssetBytes.models[model] + removalAssetBytes.runtime[backend]) / 1_000_000;
  const retry = state.phase === 'failed' || state.phase === 'cancelled';
  const runLabel = t(retry ? 'background-remover.retry' : 'background-remover.remove');
  const run = <Button variant="primary" className={s.run} disabled={!canRun || busy} onClick={modified ? undefined : onRun}>
    <SparkleIcon size={18} aria-hidden /> {runLabel}
  </Button>;

  return <aside className={s.inspector} aria-label={t('background-remover.removal')}>
    {children}
    <section className={s.controlSection}>
    <h2>{t('background-remover.removal')}</h2>
    <div className={s.models} role="group" aria-label={t('background-remover.removal')}>
      {models.map(({ id, icon: Icon, name, hint }) => {
        const selected = selection.model === id;
        const cost = id === 'birefnet' && (!device || device.adapter)
          ? mb.formatRange(total(id, 'wasm'), total(id, 'webgpu'))
          : mb.format(total(id, selected ? selection.backend : 'wasm'));
        return <Button key={id} variant="secondary" className={s.modelOption} aria-pressed={selected}
          disabled={busy} onClick={() => onModel(id)}>
          <Icon size={19} className={s.modelIcon} aria-hidden />
          <span className={s.modelText}>
            <strong>{t(name)}</strong>
            <span className={s.modelCost}>{cost}</span>
            <span className={s.modelHint}>{t(hint)}</span>
          </span>
          {selected && <CheckIcon size={18} aria-hidden className={s.modelCheck} />}
        </Button>;
      })}
    </div>
    <p className={s.note}>{t('background-remover.firstUse')}</p>
    {selection.model === 'birefnet' && device?.detailedMemoryWarning && <InlineAlert tone="warning">{t('background-remover.memoryWarning')}</InlineAlert>}
    {modified ? <ConfirmDialog open={confirmRun} onOpenChange={setConfirmRun} title={t('background-remover.replaceMask')}
      description={t('background-remover.replaceMaskHint')} confirmLabel={runLabel}
      cancelLabel={t('background-remover.cancel')} trigger={run} onConfirm={onRun} /> : run}
    {error && <InlineAlert tone="danger" announce="assertive">{t(failures[error.code])}</InlineAlert>}
    </section>
    {output}
    <div className={s.runtime}>
      <Collapsible label={t('background-remover.device')} open={deviceOpen} onOpenChange={setDeviceOpen}>
        <SelectField label={t('background-remover.backend')} value={selection.backend} disabled={busy}
          options={[
            { value: 'wasm', label: backendLabel('wasm'), disabled: device?.wasm === false },
            { value: 'webgpu', label: backendLabel('webgpu'), disabled: !!device && !device.adapter },
          ]} onValueChange={value => { if (value === 'wasm' || value === 'webgpu') onBackend(value); }} />
        {selection.model === 'birefnet' && device && !device.adapter && <p className={s.note}>{t('background-remover.compatible')}</p>}
        <dl className={s.deviceDetails}>
          <dt>WebAssembly</dt><dd>{availability(device?.wasm)}</dd>
          <dt>{t('background-remover.adapter')}</dt><dd>{availability(device && !!device.adapter)}</dd>
          <dt>{t('background-remover.memory')}</dt><dd>{device?.deviceMemoryGiB === undefined ? t('background-remover.unknown') : t('background-remover.memoryValue', { size: device.deviceMemoryGiB })}</dd>
          <dt>{t('background-remover.runtime')}</dt><dd>{runtime && state.phase === 'idle' ? t('background-remover.ready') : t(phaseLabels[state.phase])}</dd>
        </dl>
        {error && <p className={s.runtimeDetail}>{error.message}</p>}
      </Collapsible>
    </div>
  </aside>;
}
