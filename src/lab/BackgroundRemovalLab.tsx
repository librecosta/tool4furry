import { useEffect, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { detectRemovalDevice } from '../tools/background-remover/device';
import { BackgroundRemoval, removalElapsed, type InferenceState } from '../tools/background-remover/inference-client';
import {
  defaultSelection, preferredBackend, type Backend, type DeviceCapabilities, type Model,
} from '../tools/background-remover/protocol';

const labels = {
  en: {
    image: 'Image', model: 'Model', backend: 'Backend', run: 'Remove background', cancel: 'Cancel',
    download: 'Download transparent PNG', result: 'Last successful result', runtime: 'Device & Runtime',
    quick: 'Quick Removal', detailed: 'Detailed Removal', unavailable: 'unavailable',
    singleThread: 'WASM (single thread)', unknown: 'Unknown', reused: 'Session reused', fresh: 'New session',
    cpuFallback: 'WebGPU with CPU fallback allowed', strict: 'WebGPU with CPU fallback disabled',
    memory: 'Detailed Removal may put pressure on devices in this memory class.',
    modelBytes: 'Model', wasmBytes: 'WebGPU WASM',
    byteHint: 'Bytes read may come from HTTP cache or the network.',
    idle: 'Idle', 'preparing-resources': 'Preparing resources', 'initializing-model': 'Initializing model',
    'removing-background': 'Removing background', 'preparing-result': 'Preparing result',
    completed: 'Completed', cancelled: 'Cancelled', failed: 'Failed',
  },
  zh: {
    image: '图片', model: '模型', backend: '后端', run: '移除背景', cancel: '取消',
    download: '下载透明 PNG', result: '最近一次成功的结果', runtime: '设备与运行时',
    quick: '快速抠图', detailed: '精细抠图', unavailable: '不可用',
    singleThread: 'WASM（单线程）', unknown: '未知', reused: '复用 Session', fresh: '新建 Session',
    cpuFallback: 'WebGPU（允许 CPU 回退）', strict: 'WebGPU（禁用 CPU 回退）',
    memory: '此设备档位运行精细抠图时可能有内存压力。',
    modelBytes: '模型', wasmBytes: 'WebGPU WASM',
    byteHint: '读取的字节可能来自 HTTP 缓存或网络。',
    idle: '空闲', 'preparing-resources': '准备资源', 'initializing-model': '初始化模型',
    'removing-background': '移除背景中', 'preparing-result': '准备结果',
    completed: '已完成', cancelled: '已取消', failed: '失败',
  },
};

function useObjectUrl(blob?: Blob) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!blob) {
      setUrl('');
      return;
    }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return url;
}

export default function BackgroundRemovalLab({ locale }: { locale: Locale }) {
  const t = locale === 'zh' || locale === 'zh-Hant' ? labels.zh : labels.en;
  const [state, setState] = useState<InferenceState>({ phase: 'idle', selection: defaultSelection });
  const [inference] = useState(() => new BackgroundRemoval(setState));
  const [manualBackend, setManualBackend] = useState(false);
  const [image, setImage] = useState<File>();
  const [device, setDevice] = useState<DeviceCapabilities>();
  const [, setTick] = useState(0);
  const last = state.lastResult;
  const url = useObjectUrl(last?.png);
  const busy = state.startedAt !== undefined && state.finishedAt === undefined;
  const progress = state.progress;

  useEffect(() => {
    let current = true;
    void detectRemovalDevice().then(device => { if (current) setDevice(device); });
    return () => {
      current = false;
      inference.dispose();
    };
  }, [inference]);

  useEffect(() => {
    if (!busy) return;
    const timer = window.setInterval(() => setTick(tick => tick + 1), 300);
    return () => window.clearInterval(timer);
  }, [busy]);

  const formatBytes = (bytes: number) => new Intl.NumberFormat(locale).format(bytes);
  const formatSeconds = (ms: number) => (ms / 1000).toFixed(1) + ' s';
  const elapsed = removalElapsed(state);
  return (
    <section style={{ padding: '1rem' }}>
      <p>
        <label>{t.image} <input id="removal-file" type="file" accept="image/*"
          onChange={event => {
            inference.cancel();
            setImage(event.target.files?.[0]);
          }} /></label>
      </p>
      <p>
        <label>{t.model}{' '}<select id="removal-model" value={state.selection.model} onChange={event => {
          const model = event.target.value as Model;
          const preferred = preferredBackend(model);
          const backend = manualBackend ? state.selection.backend
            : preferred === 'webgpu' && device && !device.adapter ? 'wasm' : preferred;
          inference.select({ model, backend });
        }}>
          <option value="u2netp">{t.quick} (U²-NetP)</option>
          <option value="birefnet">{t.detailed} (BiRefNet)</option>
        </select></label>{' '}
        <label>{t.backend}{' '}<select id="removal-backend" value={state.selection.backend}
          onChange={event => {
            setManualBackend(true);
            inference.select({ ...state.selection, backend: event.target.value as Backend });
          }}>
          <option value="wasm">{t.singleThread}</option>
          <option value="webgpu">WebGPU{device && !device.adapter ? ' · ' + t.unavailable : ''}</option>
        </select></label>{' '}
        <button id="removal-run" type="button" disabled={!image || busy} onClick={() => image && inference.run(image)}>{t.run}</button>{' '}
        <button id="removal-cancel" type="button" disabled={!busy} onClick={() => inference.cancel()}>{t.cancel}</button>
      </p>
      <p id="removal-phase" data-phase={state.phase} role="status">
        {t[state.phase]}{state.startedAt !== undefined ? ' · ' + formatSeconds(elapsed.totalMs) : ''}
      </p>
      {state.error && <p id="removal-error" role="alert" data-code={state.error.code}>{state.error.message}</p>}
      {progress && <div id="removal-progress" data-resource={progress.current}>
        <progress aria-label={t['preparing-resources']} max={progress.totalBytes} value={progress.totalBytesRead} />
        <p>{progress.current === 'model' ? t.modelBytes : t.wasmBytes}{' '}
          {formatBytes(progress.resourceBytesRead)} / {formatBytes(progress.resourceBytesTotal)} B
          {' · '}{formatBytes(progress.totalBytesRead)} / {formatBytes(progress.totalBytes)} B</p>
        <p>{t.byteHint}</p>
      </div>}
      {busy && !progress && <progress aria-label={t[state.phase]} />}
      <details>
        <summary>{t.runtime}</summary>
        {state.selection.model === 'birefnet' && device?.detailedMemoryWarning && <p>{t.memory}</p>}
        <pre id="removal-device" style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify({
          ...device, deviceMemoryGiB: device?.deviceMemoryGiB ?? t.unknown, source: state.source, runtime: state.runtime,
        }, null, 2)}</pre>
      </details>
      {last && url && <figure id="removal-result" data-reused={last.reusedSession}
        data-grid={last.probability.width} data-mask-size={last.initialMask.length}>
        <figcaption>
          {t.result} · {last.source.width} × {last.source.height} · {last.reusedSession ? t.reused : t.fresh} ·{' '}
          {last.runtime.backend === 'wasm' ? t.singleThread : last.runtime.cpuFallbackAllowed ? t.cpuFallback : t.strict}
        </figcaption>
        <img src={url} alt={t.result} style={{ maxWidth: '100%', maxHeight: '28rem' }} />
        <p><a href={url} download="background-removed.png">{t.download}</a></p>
      </figure>}
    </section>
  );
}
