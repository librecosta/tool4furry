import { useState, type ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import { CaretDownIcon, CaretRightIcon, PlayIcon, QuestionIcon, SlidersHorizontalIcon } from '@phosphor-icons/react';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/CheckboxField';
import { SelectField } from '../../ui/SelectField';
import { Tooltip } from '../../ui/Tooltip';
import { QuickReference } from './Inspector';
import { flagHelp, type Translate } from './reference';
import s from './workbench.module.scss';

function DetailsPopover({ label, icon, iconOnly, wide, side = 'bottom', children }: {
  label: string; icon?: ReactNode; iconOnly?: boolean; wide?: boolean; side?: 'top' | 'bottom'; children: ReactNode;
}) {
  const trigger = <Popover.Trigger render={<Button size="sm" variant="ghost" className={s.compactButton}
    aria-label={iconOnly ? label : undefined} />}>
      {!iconOnly && label}{icon}
    </Popover.Trigger>
  return <Popover.Root>
    {iconOnly ? <Tooltip borderless content={label}>{trigger}</Tooltip> : trigger}
    <Popover.Portal>
      <Popover.Positioner className={s.positioner} side={side} sideOffset={8} align="end" collisionPadding={12}
        collisionAvoidance={{ side: 'none', align: 'shift', fallbackAxisSide: 'none' }}>
        <Popover.Popup className={s.popover} data-wide={wide || undefined}>
          <Popover.Title>{label}</Popover.Title>
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}

const commonFlags = [
  ['g', "regex-tester.findAllMatches", "regex-tester.continueSearchingAfterTheFirstMatch", ],
  ['i', "regex-tester.ignoreCase", "regex-tester.treatHelloAndHelloAsEquivalent", ],
  ['m', "regex-tester.multiline2", "regex-tester.letAndRecognizeEachLineSStart", ],
  ['s', "regex-tester.matchLineBreaksWithDot", "regex-tester.allowToMatchAcrossLines", ],
] as const;
const advancedFlags = [
  ['u', "regex-tester.workWithUnicodeCodePoints", ],
  ['v', "regex-tester.enableUnicodeSetsAndSetOperations", ],
  ['y', "regex-tester.matchOnlyAtTheCurrentSearchPosition", ],
  ['d', "regex-tester.includeMatchAndCaptureIndicesExplicitly", ],
] as const;

export function MatchOptions({ flags, supported, toggle, t }: {
  flags: string; supported?: string; toggle: (flag: string) => void; t: Translate;
}) {
  const [advanced, setAdvanced] = useState(false);
  function option(flag: string, label: string, hint: string) {
    const unavailable = supported !== undefined && !supported.includes(flag);
    return <div className={s.flagOption} key={flag}>
      <CheckboxField label={label} checked={flags.includes(flag)} disabled={unavailable && !flags.includes(flag)}
        hint={unavailable ? t("regex-tester.unavailableInThisBrowser") : hint} onCheckedChange={() => toggle(flag)} />
      <code aria-hidden="true">{flag}</code>
    </div>;
  }
  return <DetailsPopover label={t("regex-tester.matchOptions")} icon={<CaretDownIcon />}>
    {commonFlags.map(([flag, label, hint]) => option(flag, t(label), t(hint)))}
    <Button size="sm" variant="ghost" className={s.advancedButton} aria-expanded={advanced}
      onClick={() => setAdvanced(value => !value)}>{t("regex-tester.advancedOptions")}{advanced ? <CaretDownIcon /> : <CaretRightIcon />}</Button>
    {advanced && advancedFlags.map(([flag, hint]) => option(flag, t(flagHelp[flag]!), t(hint)))}
  </DetailsPopover>;
}

export function SyntaxHelp({ t, insert, replacement = false }: {
  t: Translate; insert: (value: string, replacement: boolean) => void; replacement?: boolean;
}) {
  const label = replacement ? t("regex-tester.replacementSyntax") : t("regex-tester.syntaxHelp");
  return <DetailsPopover label={label} icon={!replacement && <QuestionIcon size={16} />} wide>
    <QuickReference t={t} initial={replacement ? 'replacement' : 'all'} insert={insert} />
  </DetailsPopover>;
}

export function ExecutionOptions({ t, live, setLive, timeout, setTimeoutChoice, run, busy, tests, elapsed, clear }: {
  t: Translate; live: boolean; setLive: (value: boolean) => void; timeout: number; setTimeoutChoice: (value: number) => void;
  run: () => void; busy: boolean; tests: boolean; elapsed?: number; clear: () => void;
}) {
  return <DetailsPopover label={t("regex-tester.executionDetails")} icon={<SlidersHorizontalIcon size={17} aria-hidden="true" />} iconOnly side="top">
    <dl className={s.executionFacts}>
      <dt>{t("regex-tester.engine")}</dt><dd>JavaScript RegExp</dd>
      <dt>{t("regex-tester.indices")}</dt><dd>UTF-16</dd>
      {elapsed !== undefined && <><dt>{t("regex-tester.executionTime")}</dt><dd>{elapsed.toFixed(2)} ms</dd></>}
    </dl>
    {!tests && <CheckboxField label={t("regex-tester.liveMatching")} checked={live} onCheckedChange={setLive} />}
    <SelectField label={t("regex-tester.manualRunTimeout")} appearance="quiet" value={String(timeout)}
      options={[1500, 3000, 5000].map(value => ({ value: String(value), label: value / 1000 + ' s' }))}
      onValueChange={value => { if (value) setTimeoutChoice(Number(value)); }} />
    <p className={s.note}>{t("regex-tester.liveMatchingStopsAfter15Seconds")}</p>
    <div className={s.actions}>
      {!tests && live && <Button size="sm" variant="secondary" disabled={busy} onClick={run}><PlayIcon />{t("regex-tester.run")}</Button>}
      <Popover.Close render={<Button size="sm" variant="ghost" onClick={clear} />}>{t("regex-tester.clearWorkspace")}</Popover.Close>
    </div>
  </DetailsPopover>;
}
