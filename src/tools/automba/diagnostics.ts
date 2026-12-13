import { translate } from '../../i18n/runtime';
import type { Locale } from '../../i18n/locale';
import type { EngineIssue, EngineVerification } from './protocol';

const issueKeys = {
  'empty-input': 'automba.issue.emptyInput',
  'input-too-large': 'automba.issue.inputTooLarge',
  'no-matching-statement': 'automba.issue.noMatchingStatement',
  'unparsed-input': 'automba.issue.unparsedInput',
  'unparsed-return': 'automba.issue.unparsedReturn',
  'unparsed-expression': 'automba.issue.unparsedExpression',
  'control-flow-flattened': 'automba.issue.controlFlowFlattened',
  'control-flow-no-merge': 'automba.issue.controlFlowNoMerge',
  'roots-missing': 'automba.issue.rootsMissing',
  'expansion-limit': 'automba.issue.expansionLimit',
  'dead-code-skipped': 'automba.issue.deadCodeSkipped',
  'engine-warning': 'automba.issue.engineWarning',
  'engine-error': 'automba.issue.engineError',
  'bad-request': 'automba.issue.badRequest',
  'internal-error': 'automba.issue.internalError',
} as const;

const reasonKeys = {
  kept: 'automba.reason.kept',
  'merged-or-removed': 'automba.reason.merged',
  'mba-simplified': 'automba.reason.simplified',
  'memory-update': 'automba.reason.memory',
  'generated-temporary': 'automba.reason.generated',
} as const;

/** Engine codes are the contract; unknown future codes stay readable. */
export function issueText(issue: EngineIssue, locale: Locale) {
  const key = issueKeys[issue.code as keyof typeof issueKeys];
  return key ? translate(locale, key) : issue.code;
}

/** A diagnostic with its engine value attached, for inline display. */
export function issueLine(issue: EngineIssue, locale: Locale) {
  const text = issueText(issue, locale);
  return issue.detail ? `${text} ${issue.detail}` : text;
}

export function warningText(issue: EngineIssue, locale: Locale) {
  return { text: issueText(issue, locale), detail: issue.detail };
}

export function reasonText(reason: string, locale: Locale) {
  const key = reasonKeys[reason as keyof typeof reasonKeys];
  return key ? translate(locale, key) : reason;
}

export function verificationText(verification: EngineVerification, locale: Locale) {
  const cases = verification.cases.toLocaleString(locale);
  switch (verification.code) {
    case 'identical':
      return { tone: 'positive' as const, text: translate(locale, "automba.verification.identical") };
    case 'sampled-checks':
      return {
        tone: 'positive' as const,
        text: translate(locale, "automba.verification.sampledChecks", { value: cases }),
        detail: verification.detail,
      };
    case 'straight-line-only':
      return { tone: 'warning' as const, text: translate(locale, "automba.verification.straightLineOnly") };
    case 'impure-calls':
      return { tone: 'warning' as const, text: translate(locale, "automba.verification.impureCalls") };
    case 'no-common-references':
      return { tone: 'warning' as const, text: translate(locale, "automba.verification.noCommonReferences") };
    case 'evaluation-failed':
      return { tone: 'warning' as const, text: translate(locale, "automba.verification.evaluationFailed") };
    case 'memory-mismatch':
    case 'variable-mismatch':
      return {
        tone: 'danger' as const,
        text: translate(locale, verification.code === 'memory-mismatch'
          ? "automba.verification.memoryMismatch" : "automba.verification.variableMismatch",
        { value: verification.symbol ?? '', value2: String(verification.sample ?? 0),
          value3: verification.original ?? '', value4: verification.simplified ?? '' }),
        detail: verification.detail,
      };
    case 'engine-note':
      return { tone: 'warning' as const, text: verification.detail ?? verification.status };
    default:
      return { tone: 'info' as const, text: verification.status, detail: verification.detail };
  }
}
