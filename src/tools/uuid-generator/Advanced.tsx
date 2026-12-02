import { translator } from '../../i18n/runtime';
import { lazy, Suspense, useState } from 'react';
import { Tabs } from '@base-ui/react/tabs';
import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Button } from '../../ui/Button';
import { NumberStepper } from '../../ui/NumberStepper';
import { SelectField } from '../../ui/SelectField';
import { TextAreaField, TextField } from '../../ui/TextField';
import { ErrorText, errorText, saveBlob } from '../general/ui';
import type { ToolProps } from '../types';
import { formatOptions, PageControls, UuidCopy, UuidRows, versionLabel, versionPurpose, visibleRows, type Translate } from './controls';
import { formatUuid, versions, uuidLimits, type GenerationVersion, type Representation, type UuidBatch } from './core';
import { createUuidNamer, deliveryFormats, mime, serializeUuids, type DeliveryFormat, type Separator } from './delivery';
import { generateBatch, namespaces } from './generation';
import uuidNotice from './uuid.NOTICE.txt?url&no-inline';
import s from './workbench.module.scss';

const Inspect = lazy(() => import('./Inspect'));

export default function Advanced({ locale }: Pick<ToolProps, 'locale'>) {
  const t = translator(locale);
  const [visitedInspect, visit] = useState(false);
  const [namer] = useState(createUuidNamer);
  return <Tabs.Root defaultValue="generate" data-uuid-license-url={uuidNotice}
    onValueChange={value => { if (value === 'inspect') visit(true); }}>
    <Tabs.List className={s.subTabs} aria-label={t("uuid-generator.advancedTools")}>
      <Tabs.Tab value="generate">{t("uuid-generator.generate")}</Tabs.Tab>
      <Tabs.Tab value="inspect">{t("uuid-generator.validateInspect")}</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="generate" keepMounted><Generate locale={locale} t={t} namer={namer} /></Tabs.Panel>
    <Tabs.Panel value="inspect" keepMounted>
      {visitedInspect && <Suspense fallback={<p className={s.loading} role="status">{t("uuid-generator.loading")}</p>}>
        <Inspect locale={locale} t={t} namer={namer} />
      </Suspense>}
    </Tabs.Panel>
  </Tabs.Root>;
}

function Generate({ locale, t, namer }: { locale: ToolProps['locale']; t: Translate; namer: ReturnType<typeof createUuidNamer> }) {
  const [version, setVersion] = useState<GenerationVersion>('v4');
  const [count, setCount] = useState(1);
  const [namespace, setNamespace] = useState('DNS');
  const [custom, setCustom] = useState('');
  const [names, setNames] = useState({ single: '', batch: '' });
  const [nameMode, setNameMode] = useState<'single' | 'batch'>('single');
  const [representation, setRepresentation] = useState<Representation>('standard');
  const [delivery, setDelivery] = useState<DeliveryFormat>('txt');
  const [separator, setSeparator] = useState<Separator>('line');
  const [batch, setBatch] = useState<UuidBatch>();
  const [page, setPage] = useState(0);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string>();
  const named = version === 'v3' || version === 'v5';
  const special = version === 'nil' || version === 'max';
  const format = { txt: t("uuid-generator.txt"), json: 'JSON', csv: 'CSV', sql: 'SQL' };
  const representations = formatOptions(t);
  const resultLabel = batch && t("uuid-generator.label", { value: (batch.values.length.toLocaleString(locale)), value2: (versionLabel(batch.version)) });
  const values = batch?.values.slice(page * visibleRows, (page + 1) * visibleRows).map(value => formatUuid(value, representation));
  const serialize = () => serializeUuids(batch!.values.map(value => formatUuid(value, representation)), delivery, separator);
  async function generate() {
    setWorking(true);
    setError(undefined);
    try {
      const next = await generateBatch({ version, count, namespace: namespace === 'custom' ? custom : namespaces[namespace as keyof typeof namespaces],
        names: names[nameMode], multiline: nameMode === 'batch' });
      setBatch(next);
      setPage(0);
    } catch (cause) {
      setError(errorText(cause, locale));
    } finally {
      setWorking(false);
    }
  }
  return <div className={s.generate}>
    <form className={s.settings} onSubmit={event => { event.preventDefault(); if (!working) void generate(); }}>
      <h2>{t("uuid-generator.generationSettings")}</h2>
      <SelectField label={t("uuid-generator.uuidVersion")} value={version}
        options={versions.map(value => ({ value, label: versionLabel(value) }))} onValueChange={value => value && setVersion(value as GenerationVersion)} />
      <p className={s.muted}>{versionPurpose(version, t)}</p>
      {named ? <>
        <SelectField label={t("uuid-generator.namespace")} value={namespace}
          options={[...Object.keys(namespaces).map(value => ({ value, label: value })), { value: 'custom', label: t("uuid-generator.custom") }]}
          onValueChange={value => value && setNamespace(value)} />
        {namespace === 'custom' && <TextField label={t("uuid-generator.namespaceUuid")} value={custom} onChange={setCustom} spellCheck={false} />}
        <SegmentedControl unstyled className={s.choices} label={t("uuid-generator.nameInput")} value={nameMode} onValueChange={setNameMode}
          items={[{ value: 'single', label: t("uuid-generator.singleName") }, { value: 'batch', label: t("uuid-generator.onePerLine") }]} />
        {nameMode === 'single' ? <TextField label={t("uuid-generator.name")} value={names.single} spellCheck={false}
          onChange={single => setNames(previous => ({ ...previous, single }))} />
          : <TextAreaField label={t("uuid-generator.names")} value={names.batch} rows={4} spellCheck={false}
            onChange={batch => setNames(previous => ({ ...previous, batch }))} />}
        <p className={s.muted}>{t("uuid-generator.nameSpacingAndCaseArePreservedHashes")}</p>
      </> : !special && <NumberStepper label={t("uuid-generator.quantity")} min={1} max={uuidLimits.records} value={count}
        decreaseLabel={t("uuid-generator.decreaseQuantity")} increaseLabel={t("uuid-generator.increaseQuantity")} onValueChange={setCount} />}
      <SelectField label={t("uuid-generator.uuidRepresentation")} value={representation} options={representations}
        onValueChange={value => value && setRepresentation(value as Representation)} />
      <Button variant="primary" type="submit" loading={working}>{t("uuid-generator.generateUuids")}</Button>
      <ErrorText error={error} />
    </form>
    <section className={s.results} aria-label={t("uuid-generator.generatedResults")} aria-busy={working}>
      <header className={s.bar}><h2>{t("uuid-generator.generatedResults")}</h2>
        <span className={s.muted} role="status" data-uuid-count>{working ? t("uuid-generator.generating") : resultLabel}</span></header>
      <div className={s.formats}>
        <SegmentedControl unstyled className={s.choices} label={t("uuid-generator.deliveryFormat")} value={delivery} onValueChange={setDelivery}
          items={deliveryFormats.map(value => ({ value, label: format[value] }))} />
        {delivery === 'txt' && <SelectField label={t("uuid-generator.txtSeparator")} value={separator}
          options={[{ value: 'line', label: t("uuid-generator.onePerLine2") }, { value: 'comma', label: t("uuid-generator.comma") }, { value: 'space', label: t("uuid-generator.space") }]}
          onValueChange={value => value && setSeparator(value as Separator)} />}
      </div>
      <div className={s.resultBody}>{values ? <UuidRows values={values} offset={page * visibleRows} t={t} />
        : <p className={s.empty}>{t("uuid-generator.generatedUuidsAppearHere")}</p>}</div>
      <footer className={s.resultFooter}>
        <PageControls total={batch?.values.length ?? 0} {...{ page, setPage, t }} />
        <div className={s.actions}>
          <Button disabled={!batch || working} onClick={() => batch &&
            saveBlob(new Blob([serialize()], { type: mime[delivery] }), namer('uuid-' + batch.version, delivery))}>
            <DownloadSimpleIcon size={17} aria-hidden="true" />{t("uuid-generator.download") + delivery.toUpperCase()}
          </Button>
          <UuidCopy label={t("uuid-generator.copyAll")} value={batch ? serialize : undefined} disabled={working} t={t} />
        </div>
      </footer>
    </section>
  </div>;
}
