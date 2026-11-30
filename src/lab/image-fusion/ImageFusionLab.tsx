import { translator, type Translate } from '../../i18n/runtime';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadSimpleIcon, ImageIcon } from '@phosphor-icons/react';
import type { Locale } from '../../i18n/locale';
import { Button } from '../../ui/Button';
import { SelectField } from '../../ui/SelectField';
import { TextAreaField } from '../../ui/TextField';
import { saveBlob, useBlobUrl } from '../../tools/general/ui';
import { eccLevels } from '../../tools/qr-code-generator/matrix/creative-matrix';
import { defaultParameters, dithers, limits, outputSizes, type Issue, type Method, type Parameters } from './fusion';
import type { FusionResult, RunMessage, RunResult, Scan } from './fusion.worker';
import chromatic from './samples/source_chromatic.png?url&no-inline';
import graphic from './samples/source_graphic.png?url&no-inline';
import qrNotice from '../../tools/qr-code-generator/qrcode.NOTICE.txt?url';
import decoderNotice from '../../tools/qr-code-generator/verification/jsqr.NOTICE.txt?url&no-inline';
import s from './image-fusion.module.scss';

const samples = {
  chromatic: { url: chromatic, label: "lab.chromatic", name: 'source_chromatic.png' },
  graphic: { url: graphic, label: "lab.graphic", name: 'source_graphic.png' },
} as const;
type Source = keyof typeof samples | File;
const methodLabels = { blend: 'Blend', halftone: 'Colored Halftone', hybrid: 'Hybrid' } as const;
const conditionLabels = {
  native: "lab.native", half: "lab.scale", quarter: "lab.scale2",
  blur07: "lab.blur07Px", blur12: "lab.blur12Px", jpeg70: "lab.jpeg70",
} as const;
const statusLabels = {
  pass: "lab.pass", fail: "lab.noMatch", error: "lab.error", skipped: "lab.unavailable",
} as const;
const issueLabels = {
  fileType: "lab.chooseAPngJpegOrWebpImage",
  fileSize: "lab.theFileIsLargerThan20Mib",
  imageSize: "lab.theImageExceeds40MillionPixels",
  image: "lab.theImageCouldNotBeRead",
  content: "lab.enterValidQrContentOfUpTo",
  capacity: "lab.theContentExceedsQrCapacityAtThe",
  density: "lab.chooseALargerSizeOrShortenThe",
  browser: "lab.thisBrowserDoesNotSupportTheWorker",
  processing: "lab.processingFailedOrTimedOutTryA",
} as const satisfies Record<Issue, string>;

function ImageTile({ title, blob, pixelated = false, detail }: {
  title: string; blob?: Blob; pixelated?: boolean; detail?: RunResult['detail'] & { outputSize: number };
}) {
  const url = useBlobUrl(blob);
  return <figure className={s.figure}>
    <figcaption>{title}</figcaption>
    <div className={s.image} data-pixelated={pixelated || undefined}>
      {url ? <img src={url} alt={title} /> : <ImageIcon size={32} aria-hidden />}
      {url && detail && <span className={s.crop} aria-hidden style={{
        top: `${detail.start * 100 / detail.outputSize}%`, left: `${detail.start * 100 / detail.outputSize}%`,
        width: `${detail.size * 100 / detail.outputSize}%`, height: `${detail.size * 100 / detail.outputSize}%`,
      }} />}
    </div>
  </figure>;
}

function MethodCard({ data, current, onSelect, t }: { data: FusionResult; current: boolean; onSelect: () => void; t: Translate }) {
  const url = useBlobUrl(data.png);
  const passed = data.scans.filter(scan => scan.status === 'pass').length;
  const attempted = data.scans.filter(scan => scan.status !== 'skipped').length;
  return <button type="button" className={s.method} aria-pressed={current} onClick={onSelect}>
    {url && <img src={url} alt="" />}
    <span><strong>{methodLabels[data.method]}</strong>
      <span className={s.methodStats}>{t("lab.passed", { passed, attempted })} · {data.renderMs} ms</span>
    </span>
  </button>;
}

function Range({ name, value, min, max, onChange }: { name: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return <label className={s.range}>
    <span>{name} <span>{value}%</span></span>
    <input type="range" min={min} max={max} value={value} aria-valuetext={`${value}%`}
      onChange={event => onChange(event.currentTarget.valueAsNumber)} />
  </label>;
}

function Report({ result, t }: { result: RunResult; t: Translate }) {
  return <div className={s.report}>
    <h2>{t("lab.softwareDecoding")}</h2>
    <p>{t("lab.jsqr140ChecksTextAnd")}</p>
    <div className={s.tableClip} role="region" tabIndex={0} aria-label={t("lab.decoderResultsTable")}>
      <table>
        <thead><tr><th scope="col">{t("lab.condition")}</th>
          {result.results.map(item => <th key={item.method} scope="col">{methodLabels[item.method]}</th>)}</tr></thead>
        <tbody>
          {result.results[0].scans.map((scan, i) => <tr key={scan.condition}>
            <th scope="row">{t(conditionLabels[scan.condition])}</th>
            {result.results.map(item => {
              const { status, milliseconds }: Scan = item.scans[i];
              return <td key={item.method} data-status={status}>{t(statusLabels[status])} <small>{milliseconds} ms</small></td>;
            })}
          </tr>)}
          <tr><th scope="row">{t("lab.colorMae0255")}</th>
            {result.results.map(item => <td key={item.method}>{item.mae}</td>)}</tr>
        </tbody>
      </table>
    </div>
    <p>{t("lab.maeMeasuresRgbDifferencesInsideTheSymbol")}</p>
  </div>;
}

function downloadJson(data: unknown, name: string) {
  saveBlob(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }), name);
}

export default function ImageFusionLab({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const [options, setOptions] = useState(defaultParameters);
  const [source, setSource] = useState<Source>('chromatic');
  const [method, setMethod] = useState<Method>('hybrid');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Issue>();
  const [finished, setFinished] = useState<{ result: RunResult; options: Parameters; source: Source }>();
  const request = useRef<AbortController>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const run = useCallback(async (parameters: Parameters, image: Source) => {
    request.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setError(undefined);
    setBusy(true);
    let worker: Worker | undefined;
    let timer: number | undefined;
    try {
      const builtin = typeof image === 'string' ? samples[image] : undefined;
      const input = builtin ? await fetch(builtin.url, { signal }).then(response => {
        if (!response.ok) throw new Error('Could not load the bundled image');
        return response.blob();
      }) : image as File;
      signal.throwIfAborted();
      if (typeof Worker === 'undefined') {
        setError('browser');
        return;
      }
      await new Promise<void>((resolve, reject) => {
        const instance = new Worker(new URL('./fusion.worker.ts', import.meta.url), { type: 'module' });
        worker = instance;
        signal.addEventListener('abort', () => resolve(), { once: true });
        timer = window.setTimeout(() => reject(new Error('Fusion timed out')), 90_000);
        instance.onerror = reject;
        instance.onmessageerror = reject;
        instance.onmessage = ({ data }: MessageEvent<RunMessage>) => {
          if (signal.aborted) return;
          if ('result' in data) setFinished({ result: data.result, options: parameters, source: image });
          else setError(data.issue);
          resolve();
        };
        instance.postMessage({ source: input, sourceName: builtin?.name ?? (image as File).name, options: parameters });
      });
    } catch {
      if (!signal.aborted) setError('processing');
    } finally {
      window.clearTimeout(timer);
      worker?.terminate();
      if (request.current === controller) {
        request.current = null;
        if (!signal.aborted) setBusy(false);
      }
    }
  }, []);
  useEffect(() => {
    void run(defaultParameters, 'chromatic');
    return () => request.current?.abort();
  }, [run]);

  function cancel() {
    request.current?.abort();
    setBusy(false);
  }
  function update(next: Partial<Parameters>) {
    cancel();
    setError(undefined);
    setOptions(current => ({ ...current, ...next }));
  }
  function choose(value: Source) {
    cancel();
    setError(undefined);
    setSource(value);
  }

  const result = finished?.result;
  const selected = result?.results.find(item => item.method === method);
  const stale = !!finished && (finished.options !== options || finished.source !== source);
  const params = { formatVersion: 1, source: result?.image, parameters: result?.options };
  const report = result && { ...params, decoder: 'jsQR 1.4.0', matrix: result.matrix, detail: result.detail,
    processingMs: result.processingMs, results: result.results.map(({ method, scans, renderMs, mae }) => ({ method, scans, renderMs, mae })) };
  const ditherNames = {
    none: t("lab.none"), ordered: t("lab.orderedBayer"), floyd: 'Floyd–Steinberg',
  };

  return <div className={s.lab} data-image-fusion-lab>
    <aside className={s.parameters} aria-label={t("lab.experimentParameters")}>
      <h2>{t("lab.experimentParameters")}</h2>
      <div className={s.source}>
        <SelectField label={t("lab.imageSource")} value={typeof source === 'string' ? source : 'file'}
          options={[
            ...Object.entries(samples).map(([value, sample]) => ({ value, label: t(sample.label) })),
            ...(typeof source === 'string' ? [] : [{ value: 'file', label: source.name }]),
          ]} onValueChange={value => { if (value === 'chromatic' || value === 'graphic') choose(value); }} />
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            if (file) choose(file);
            event.currentTarget.value = '';
          }} aria-label={t("lab.localImage")} />
        <Button size="sm" variant="ghost" onClick={() => fileInput.current?.click()}>
          <ImageIcon size={17} aria-hidden />{t("lab.chooseLocalImage")}
        </Button>
      </div>
      <TextAreaField label={t("lab.qrContent")} value={options.content} maxLength={limits.contentLength}
        rows={2} onChange={content => update({ content })} />
      <div className={s.ranges}>
        {([
          ['anchor', t("lab.centerAnchor")],
          ['strength', t("lab.constraintStrength")],
          ['contrast', t("lab.targetContrast")],
        ] as const).map(([key, label]) =>
          <Range key={key} name={label} value={options[key]} min={limits[key][0]} max={limits[key][1]}
            onChange={value => update({ [key]: value })} />)}
      </div>
      <SelectField label={t("lab.dithering")} value={options.dither}
        options={dithers.map(value => ({ value, label: ditherNames[value] }))}
        onValueChange={dither => { if (dither === 'none' || dither === 'ordered' || dither === 'floyd') update({ dither }); }} />
      <div className={s.pair}>
        <SelectField label={t("lab.errorCorrection")} value={options.ecc}
          options={eccLevels.map(value => ({ value, label: value }))}
          onValueChange={value => {
            const ecc = eccLevels.find(level => level === value);
            if (ecc) update({ ecc });
          }} />
        <SelectField label={t("lab.outputSize")} value={String(options.size)}
          options={outputSizes.map(size => ({ value: String(size), label: `${size} px` }))}
          onValueChange={value => { if (value) update({ size: Number(value) }); }} />
      </div>
      <label className={s.check}><input type="checkbox" checked={options.adaptive}
        onChange={event => update({ adaptive: event.currentTarget.checked })} />
        {t("lab.adaptiveLocalLuminance")}
      </label>
      <p className={s.note}>{t("lab.pngJpegOrWebpImagesStayIn")}</p>
      {busy ? <Button variant="secondary" onClick={cancel}>{t("lab.cancelRun")}</Button>
        : <Button variant="primary" onClick={() => void run(options, source)}>{t("lab.runAllThreeMethods")}</Button>}
      {error && <p className={s.error} role="alert">{t(issueLabels[error])}</p>}
    </aside>
    <section className={s.results} aria-label={t("lab.imageComparison")}>
      <header className={s.resultsHeader}>
        <div><h2>{t("lab.imageComparison")}</h2>
          <p role="status">{busy ? t("lab.renderingAndDecodingAllThreeMethods")
            : stale ? t("lab.settingsHaveChangedShowingThePreviousRun")
            : result ? t("lab.pxQrVPxModuleMsTotal", { size: (result.options.size), version: (result.matrix.version), modulePx: (result.matrix.modulePx), processingMs: (result.processingMs) })
            : t("lab.runTheComparisonToSeeTheImages")}</p>
        </div>
      </header>
      <div className={s.triptych}>
        <ImageTile title={t("lab.sourceImage")} blob={result?.source} />
        <ImageTile title={t("lab.renderedResult")} blob={selected?.png} detail={result && { ...result.detail, outputSize: result.options.size }} />
        <ImageTile title={t("lab.center77Modules")} blob={selected?.detail} pixelated />
      </div>
      {result && <>
        <div className={s.methods} role="group" aria-label={t("lab.chooseAMethodToInspect")}>
          {result.results.map(data => <MethodCard key={data.method} data={data} current={data.method === method}
            onSelect={() => setMethod(data.method)} t={t} />)}
        </div>
        <div className={s.downloads}>
          <Button variant="primary" size="sm" disabled={!selected || stale || busy}
            onClick={() => selected && saveBlob(selected.png, `fusion-${method}.png`)}>
            <DownloadSimpleIcon size={16} aria-hidden />{t("lab.downloadSelectedPng")}
          </Button>
          <Button size="sm" disabled={stale || busy} onClick={() => downloadJson(params, 'fusion-parameters.json')}>
            {t("lab.parametersJson")}
          </Button>
          <Button size="sm" disabled={stale || busy} onClick={() => report && downloadJson(report, 'fusion-results.json')}>
            {t("lab.resultsJson")}
          </Button>
        </div>
        <Report result={result} t={t} />
      </>}
      <footer className={s.notices}><a href={qrNotice}>qrcode MIT</a><a href={decoderNotice}>jsQR Apache-2.0</a></footer>
    </section>
  </div>;
}
