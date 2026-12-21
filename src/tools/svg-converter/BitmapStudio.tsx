import { useImagePaste } from '../image/use-image-paste';
import { FirstFrame } from '../image/IntakeNotice';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CopyIcon, DownloadSimpleIcon, FileArrowUpIcon, ImageIcon } from '@phosphor-icons/react';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SliderField } from '../../ui/SliderField';
import { TextField } from '../../ui/TextField';
import { ErrorText, Picker, saveBlob, useBlobUrl } from '../general/ui';
import { MiB } from '../general/bounds';
import { useJob } from '../general/use-job';
import type { ImageLimits } from '../image/limits';
import type { ImageSource } from '../image/types';
import type { Locale } from '../../i18n/locale';
import { pixelData } from '../image/pixel-data';
import { createSvgNamer, embedSvg, imageAccept, outputSize, prepareEmbeddedBitmap, readBitmap, renderRaster, svgMime } from './core';
import { BackgroundChoice, Preview, type Backdrop, type Translate, type ViewMode } from './Preview';
import { tracePresets, tracingSize, type TraceSettings, type VectorResult } from './vector';
import { validateSvg } from './policy';
import s from './studio.module.scss';

const units = (bytes: number) => bytes < 1024 ? bytes + ' B' : bytes < MiB
  ? (bytes / 1024).toFixed(1) + ' KiB' : (bytes / MiB).toFixed(2) + ' MiB';
type Input = { source: ImageSource; data?: string };

export default function BitmapStudio({ embed, locale, t, limits, nameOutput }: {
  embed: boolean; locale: Locale; t: Translate; limits: ImageLimits; nameOutput: ReturnType<typeof createSvgNamer>;
}) {
  const [input, setInput] = useState<Input>();
  const [settings, setSettings] = useState<TraceSettings>(tracePresets.logo);
  const [lastTrace, setLastTrace] = useState<{ input: Input; settings: TraceSettings; result: VectorResult }>();
  const [mode, setMode] = useState<ViewMode>(embed ? 'side' : 'compare');
  const [sourceView, setSourceView] = useState(false);
  const [backdrop, setBackdrop] = useState<Backdrop>('grid');
  const [feedback, setFeedback] = useState('');
  const [size, setSize] = useState({ width: '', height: '' });
  const [locked, setLocked] = useState(true);
  const [contain, setContain] = useState<'contain' | 'cover'>('contain');
  const [transparent, setTransparent] = useState(true);
  const [color, setColor] = useState('#ffffff');
  const [failedBlob, setFailedBlob] = useState<Blob>();
  const picker = useRef<HTMLInputElement>(null);
  const imported = useJob<Input>(locale), trace = useJob<void>(locale), clipboard = useJob<void>(locale);
  const source = input?.source;
  const work = source ? tracingSize(source.width, source.height, settings.preset) : undefined;
  const reduced = source && work && (work.width !== source.width || work.height !== source.height);

  useEffect(() => {
    if (!imported.result) return;
    const next = imported.result;
    setInput(next);
    setSize({ width: String(next.source.width), height: String(next.source.height) });
    setLastTrace(undefined);
    setFeedback('');
  }, [imported.result]);

  const embedded = useMemo(() => {
    if (!input?.data) return;
    try {
      const dims = outputSize(Number(size.width), Number(size.height));
      const xml = embedSvg(dims, input.data, contain, transparent ? undefined : color);
      return { xml, ...dims };
    } catch { return undefined; }
  }, [input, size, contain, transparent, color]);
  const result = embed ? embedded : lastTrace?.result;
  const blob = useMemo(() => result && new Blob([result.xml], { type: svgMime }), [result]);
  const url = useBlobUrl(blob);
  const original = useBlobUrl(source?.blob);
  const stale = Boolean(lastTrace && (lastTrace.input !== input || lastTrace.settings !== settings || trace.busy));
  const eligible = Boolean(result && blob && failedBlob !== blob && !imported.busy && !imported.error &&
    (!imported.result || imported.result === input) && !stale);
  const activeMode = !result && !embed ? 'original' : mode;
  const update = <K extends keyof TraceSettings>(key: K, value: TraceSettings[K]) => {
    if (settings[key] === value) return;
    trace.invalidate();
    clipboard.invalidate();
    setFeedback('');
    setSettings(previous => ({ ...previous, [key]: value }));
  };
  const load = (file?: File) => {
    if (!file) return;
    trace.invalidate();
    clipboard.invalidate();
    setFeedback('');
    void imported.run(async signal => {
      const source = await readBitmap(file, limits);
      signal.throwIfAborted();
      const data = embed ? await prepareEmbeddedBitmap(source, signal) : undefined;
      return { source, data };
    });
  };
  const run = () => {
    if (!input || !source || !work || trace.busy) return;
    setFeedback('');
    clipboard.invalidate();
    void trace.run(async signal => {
      const pixels = await pixelData(source, work, signal, settings.preset === 'pixel');
      const { traceInWorker } = await import('./trace-client');
      const result = await traceInWorker(pixels, settings, signal);
      signal.throwIfAborted();
      await validateSvg(result.xml, signal);
      if (!signal.aborted) setLastTrace({ result, input, settings });
    });
  };
  const dimension = (key: 'width' | 'height', value: string) => {
    clipboard.invalidate();
    const next = { ...size, [key]: value };
    if (source && locked && /^\d+$/.test(value) && Number(value) > 0) {
      if (key === 'width') next.height = String(Math.max(1, Math.round(+value * source.height / source.width)));
      else next.width = String(Math.max(1, Math.round(+value * source.width / source.height)));
    }
    setSize(next);
  };
  const traceStats = lastTrace?.result;
  const details = traceStats
    ? [traceStats.count + t("svg-converter.paths"), units(blob?.size ?? 0), traceStats.width + ' × ' + traceStats.height,
        traceStats.elapsed < 1000 ? Math.round(traceStats.elapsed) + ' ms' : (traceStats.elapsed / 1000).toFixed(2) + ' s'].join(' · ')
    : result && blob ? result.width + ' × ' + result.height + ' · ' + units(blob.size) : '';
  const supportsClipboard = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
  const canCopyPng = eligible && result && result.width * result.height <= 16_000_000;
  const copyPng = () => {
    if (!canCopyPng || !result) return;
    setFeedback('');
    void clipboard.run(async signal => {
      const job = validateSvg(result.xml, signal).then(svg => renderRaster(svg, result, 'png', 100, undefined, signal));
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': job })]);
        if (!signal.aborted) setFeedback(t("svg-converter.pngCopied"));
      } catch (error) { await job.catch(() => {}); throw error; }
    });
  };

  useImagePaste(imported.busy ? undefined : ([file]) => load(file));
  return <div className={s.stack} data-svg-bitmap={embed ? 'embed' : 'vectorize'}>
    <FirstFrame locale={locale} active={!!source?.info.firstFrame} />
    {!input ? <div className={s.drop}>
      <Picker locale={locale} accept={imageAccept} multiple={false} disabled={imported.busy} onFiles={files => load(files[0])}/>
      {imported.busy && <p role="status">{t("svg-converter.validatingAndDecodingImage")}</p>}
      <ErrorText error={imported.error}/>
      {embed && <p className={s.info}>{t("svg-converter.theImageIsEmbeddedInAnSvg")}</p>}
    </div> : <>
      <div className={s.fileLine}
        onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }}
        onDrop={event => { if (event.dataTransfer.files.length) { event.preventDefault(); load(event.dataTransfer.files[0]); } }}>
        <span className={s.fileIcon}><ImageIcon size={22} /></span>
        <div><strong title={source!.file.name}>{source!.file.name}</strong>
          <span className={s.info}>{source!.width} × {source!.height} · {source!.info.format.toUpperCase()} · {units(source!.file.size)}</span></div>
        <input ref={picker} hidden type="file" accept={imageAccept} onChange={event => { load(event.currentTarget.files?.[0]); event.currentTarget.value = ''; }}/>
        <Button size="sm" variant="field" onClick={() => picker.current?.click()} loading={imported.busy}><FileArrowUpIcon size={15}/>{t("svg-converter.replaceImage")}</Button>
      </div>
      <div className={s.bitmapLayout}>
        <section className={s.bitmapPreview}>
          <header className={s.panelHead}>
            <strong>{sourceView ? t("svg-converter.svgSource") : t("svg-converter.originalAndResult")}</strong>
            <div className={s.compactActions}>
              <SegmentedControl unstyled buttonFeedback className={s.choice} label={t("svg-converter.imageView")} value={sourceView ? 'source' : activeMode} onValueChange={value => {
                if (value === 'source') setSourceView(true);
                else { setMode(value as ViewMode); setSourceView(false); }
              }} items={[
                ...(!embed ? [{ value: 'compare', label: t("svg-converter.compare"), disabled: !result }] : []),
                { value: 'side', label: t("svg-converter.sideBySide"), disabled: !result },
                { value: 'original', label: t("svg-converter.original") },
                { value: 'result', label: t("svg-converter.result"), disabled: !result },
                { value: 'source', label: t("svg-converter.svgSource"), disabled: !result },
              ]}/>
            </div>
          </header>
          {sourceView && result ? <pre className={s.resultSource} aria-label={t("svg-converter.generatedSvgSource")}>
            {result.xml.slice(0, 65536)}{result.xml.length > 65536 && '\n… ' + t("svg-converter.copyOrDownloadToGetTheComplete")}
          </pre> : <Preview t={t} background={backdrop} mode={activeMode} pixelated={!embed && settings.preset === 'pixel'}
            original={original && source ? { ...source, url: original, alt: t("svg-converter.originalImage") } : undefined}
            result={result && url ? { ...(!embed && (activeMode === 'compare' || activeMode === 'side') && source ? source : result),
              url, alt: embed ? t("svg-converter.embeddedResult") : t("svg-converter.vectorResult") } : undefined}
            status={(stale ? t("svg-converter.resultOutOfDate") : '') + details}
            onError={blob ? () => setFailedBlob(blob) : undefined}/>}
          <div className={s.previewTail}>
            <BackgroundChoice t={t} value={backdrop} onChange={setBackdrop}/>
            <Button size="sm" variant="ghost" disabled={!eligible || !result || !navigator.clipboard?.writeText} onClick={() => {
              if (result) void navigator.clipboard.writeText(result.xml).then(() => setFeedback(t("svg-converter.svgSourceCopied")), () => setFeedback(t("svg-converter.clipboardUnavailable")));
            }}><CopyIcon size={15}/>{t("svg-converter.copySvgSource")}</Button>
            {supportsClipboard && <Button size="sm" variant="ghost" disabled={!canCopyPng} loading={clipboard.busy} onClick={copyPng}>{t("svg-converter.copyPng")}</Button>}
          </div>
        </section>
        <aside className={s.settings}>
          <strong>{embed ? t("svg-converter.embedSettings") : t("svg-converter.vectorizationSettings")}</strong>
          {embed ? <>
            <p className={s.info}>{t("svg-converter.theImageIsEmbeddedInAnSvg")}</p>
            <div className={s.dimensionPair}>
              <TextField label={t("svg-converter.widthPx")} inputMode="numeric" value={size.width} onChange={value => dimension('width', value)}/>
              <TextField label={t("svg-converter.heightPx")} inputMode="numeric" value={size.height} onChange={value => dimension('height', value)}/>
            </div>
            <CheckboxField label={t("svg-converter.lockOriginalAspectRatio")} checked={locked} onCheckedChange={setLocked}/>
            <div className={s.setting}><label>{t("svg-converter.imageFit")}</label>
              <SegmentedControl unstyled buttonFeedback className={s.choice} label={t("svg-converter.imageFit")} value={contain} onValueChange={value => { clipboard.invalidate(); setContain(value); }}
                items={[{ value: 'contain', label: t("svg-converter.contain") }, { value: 'cover', label: t("svg-converter.cover") }]}/></div>
            <div className={s.backgroundOption}>
              <CheckboxField label={t("svg-converter.transparent")} checked={transparent} onCheckedChange={value => { clipboard.invalidate(); setTransparent(value); }}/>
              {!transparent && <input type="color" aria-label={t("svg-converter.customBackgroundColor")} value={color} onChange={event => { clipboard.invalidate(); setColor(event.target.value); }}/>}
            </div>
            {!result && <p className={s.info}>{t("svg-converter.enterWholePixelDimensionsWithinTheOutput")}</p>}
          </> : <>
            <div className={s.setting}><label>{t("svg-converter.imageType")}</label>
              <SegmentedControl unstyled buttonFeedback className={s.choice} label={t("svg-converter.imageType")} value={settings.preset} onValueChange={preset => {
                trace.invalidate(); clipboard.invalidate(); setSettings(tracePresets[preset]); setFeedback('');
              }} items={[
                { value: 'logo', label: t("svg-converter.logoIcon") }, { value: 'illustration', label: t("svg-converter.illustration") },
                { value: 'photo', label: t("svg-converter.photo") }, { value: 'line', label: t("svg-converter.lineArt") }, { value: 'pixel', label: t("svg-converter.pixelArt") },
              ]}/></div>
            {settings.preset !== 'pixel' ? <>
              <div className={s.setting}><label>{t("svg-converter.colorMode")}</label>
                <SegmentedControl unstyled buttonFeedback className={s.choice} label={t("svg-converter.colorMode")} value={settings.color} onValueChange={value => update('color', value)}
                  items={[{ value: 'color', label: t("svg-converter.color") }, { value: 'mono', label: t("svg-converter.blackAndWhite") }]}/></div>
              {settings.color === 'color'
                ? <SliderField label={t("svg-converter.colors")} value={settings.colors} min={2} max={24} onValueChange={value => update('colors', value)}/>
                : <SliderField label={t("svg-converter.threshold")} value={settings.threshold} min={0} max={255} onValueChange={value => update('threshold', value)}/>}
              <SliderField label={t("svg-converter.detail")} value={settings.detail} onValueChange={value => update('detail', value)}/>
              {settings.fit === 'curves' && <SliderField label={t("svg-converter.smoothing")} value={settings.smooth} onValueChange={value => update('smooth', value)}/>}
              <div className={s.setting}><label>{t("svg-converter.pathFit")}</label>
                <SegmentedControl unstyled buttonFeedback className={s.choice} label={t("svg-converter.pathFit")} value={settings.fit} onValueChange={value => update('fit', value)}
                  items={[{ value: 'curves', label: t("svg-converter.curves") }, { value: 'polygon', label: t("svg-converter.polygons") }]}/></div>
            </> : <p className={s.info}>{t("svg-converter.mergeSameColorRegionsWhilePreservingPixel")}</p>}
            <p className={s.info}>{work ? t("svg-converter.workingSize") + work.width + ' × ' + work.height +
              (reduced ? t("svg-converter.resizedProportionallyForTracing") : '')
              : t("svg-converter.pixelArtNeedsAnUnscaledImageWithin")}</p>
            {trace.busy ? <Button variant="field" onClick={trace.invalidate}>{t("svg-converter.cancelTracing")}</Button>
              : <Button variant="field" onClick={run} disabled={!work || imported.busy}>{lastTrace ? t("svg-converter.traceAgain") : t("svg-converter.vectorize")}</Button>}
          </>}
          <Button variant="primary" disabled={!eligible} onClick={() => { if (blob) saveBlob(blob, nameOutput(source!.file.name, 'svg')); }}>
            <DownloadSimpleIcon size={17}/>{t("svg-converter.downloadSvg")}</Button>
        </aside>
      </div>
      <ErrorText error={imported.error ?? trace.error ?? clipboard.error}/>
      {(feedback || trace.busy || stale) && <p role="status" className={s.status}>{feedback || (trace.busy
        ? t("svg-converter.tracing") : t("svg-converter.settingsChangedTraceAgainToDownload"))}</p>}
    </>}
  </div>;
}
