import { translator } from '../../i18n/runtime';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Tabs } from '@base-ui/react/tabs';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Button } from '../../ui/Button';
import { ErrorText, errorText, Frame } from '../general/ui';
import type { ToolProps } from '../types';
import { formatUuid, randomUuid } from './core';
import { UuidCopy, UuidRows, versionPurpose } from './controls';
import s from './workbench.module.scss';

const Advanced = lazy(() => import('./Advanced'));
const quantities = [1, 5, 10, 50] as const;
type QuickVersion = 'v4' | 'v7';
type QuickCount = typeof quantities[number];

export default function UuidGenerator({ locale }: ToolProps) {
  const t = translator(locale);
  const [mode, setMode] = useState('quick');
  const [advancedVisited, visitAdvanced] = useState(false);
  const [quickVersion, setQuickVersion] = useState<QuickVersion>('v4');
  const [count, setCount] = useState<QuickCount>(1);
  const [values, setValues] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [working, setWorking] = useState(true);
  const revision = useRef(0);
  const initialized = useRef(false);

  async function regenerate(version: QuickVersion, amount: QuickCount) {
    const task = ++revision.current;
    setWorking(true);
    setError(undefined);
    setValues([]);
    try {
      const create = version === 'v4' ? randomUuid : (await import('./time-v7')).timeOrderedUuid;
      if (task !== revision.current) return;
      setValues(Array.from({ length: amount }, () => formatUuid(create())));
    } catch (cause) {
      if (task === revision.current) setError(errorText(cause, locale));
    } finally {
      if (task === revision.current) setWorking(false);
    }
  }

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      void regenerate('v4', 1);
    }
    // Initial random generation belongs to the browser mount, not the build.
  }, []);

  return <Frame locale={locale}>
    <Tabs.Root className={s.workspace} data-uuid-workbench value={mode} onValueChange={value => {
      setMode(value as string);
      if (value === 'advanced') visitAdvanced(true);
    }}>
      <div className={s.toolbar}>
        <Tabs.List className={s.topTabs} aria-label={t("uuid-generator.mode")}>
          <Tabs.Tab value="quick">{t("uuid-generator.quick")}</Tabs.Tab>
          <Tabs.Tab value="advanced">{t("uuid-generator.advanced")}</Tabs.Tab>
        </Tabs.List>
        {mode === 'advanced' && <span className={s.muted}>RFC 9562</span>}
      </div>
      <Tabs.Panel value="quick" keepMounted>
        <div className={s.quickBody} aria-busy={working}>
          <SegmentedControl<QuickVersion> unstyled className={s.choices} label={t("uuid-generator.uuidVersion")} value={quickVersion}
            items={[{ value: 'v4', label: t("uuid-generator.uuidV4Random") },
              { value: 'v7', label: t("uuid-generator.uuidV7TimeOrdered") }]}
            onValueChange={value => { if (value !== quickVersion) { setQuickVersion(value); void regenerate(value, count); } }} />
          <p className={s.muted}>{versionPurpose(quickVersion, t)}</p>
          <div className={count === 1 ? s.quickValue : s.quickResults} data-uuid-quick-result>
            {count === 1 && values[0] ? <code>{values[0]}</code>
              : values.length ? <UuidRows values={values} t={t} />
                : <span className={s.muted} role="status">{working ? t("uuid-generator.generating") : '—'}</span>}
          </div>
          <div className={s.actions}>
            <Button disabled={working} onClick={() => void regenerate(quickVersion, count)}>
              <ArrowClockwiseIcon size={20} aria-hidden="true" />{t("uuid-generator.regenerate")}
            </Button>
            <UuidCopy label={count === 1 ? t("uuid-generator.copyUuid") : t("uuid-generator.copyAll")}
              value={values.length ? () => values.join('\n') : undefined} t={t} />
          </div>
          <ErrorText error={error} />
        </div>
        <div className={s.quickFooter}>
          <span className={s.muted}>{t("uuid-generator.quantity")}</span>
          <SegmentedControl<QuickCount> unstyled className={s.choices} label={t("uuid-generator.quantity")} value={count}
            items={quantities.map(value => ({ value, label: value }))}
            onValueChange={value => { if (value !== count) { setCount(value); void regenerate(quickVersion, value); } }} />
          <span className={s.local}><i aria-hidden="true" />{t("uuid-generator.generatedInYourBrowser")}</span>
        </div>
      </Tabs.Panel>
      <Tabs.Panel value="advanced" keepMounted>
        {advancedVisited && <Suspense fallback={<p className={s.loading} role="status">{t("uuid-generator.loading")}</p>}>
          <Advanced locale={locale} />
        </Suspense>}
      </Tabs.Panel>
    </Tabs.Root>
  </Frame>;
}
