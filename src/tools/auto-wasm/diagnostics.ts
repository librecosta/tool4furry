import { translate } from '../../i18n/runtime';
import type { Locale } from '../../i18n/locale';
import type { EngineIssue, EngineVerification } from './protocol';

const issueKeys = {
  'empty-input': 'auto-wasm.issue.emptyInput',
  'input-too-large': 'auto-wasm.issue.inputTooLarge',
  'no-matching-statement': 'auto-wasm.issue.noMatchingStatement',
  'unparsed-input': 'auto-wasm.issue.unparsedInput',
  'unparsed-return': 'auto-wasm.issue.unparsedReturn',
  'unparsed-expression': 'auto-wasm.issue.unparsedExpression',
  'control-flow-flattened': 'auto-wasm.issue.controlFlowFlattened',
  'control-flow-no-merge': 'auto-wasm.issue.controlFlowNoMerge',
  'expansion-limit': 'auto-wasm.issue.expansionLimit',
  'bad-request': 'auto-wasm.issue.badRequest',
  'internal-error': 'auto-wasm.issue.internalError',
} as const;

const reasonKeys = {
  kept: 'auto-wasm.reason.kept',
  'merged-or-removed': 'auto-wasm.reason.merged',
  'mba-simplified': 'auto-wasm.reason.simplified',
  'memory-update': 'auto-wasm.reason.memory',
  'generated-temporary': 'auto-wasm.reason.generated',
} as const;

/** Engine codes are the contract; unknown future codes stay readable. */
export function issueText(issue: EngineIssue, locale: Locale) {
  const key = issueKeys[issue.code as keyof typeof issueKeys];
  return key ? translate(locale, key) : issue.code;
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
      return { tone: 'positive' as const, text: translate(locale, "auto-wasm.verification.identical") };
    case 'sampled-checks':
      return { tone: 'positive' as const, text: translate(locale, "auto-wasm.verification.sampledChecks", { value: cases }) };
    case 'straight-line-only':
      return { tone: 'warning' as const, text: translate(locale, "auto-wasm.verification.straightLineOnly") };
    case 'no-common-references':
      return { tone: 'warning' as const, text: translate(locale, "auto-wasm.verification.noCommonReferences") };
    case 'evaluation-failed':
      return { tone: 'warning' as const, text: translate(locale, "auto-wasm.verification.evaluationFailed") };
    case 'memory-mismatch':
    case 'variable-mismatch':
      return {
        tone: 'danger' as const,
        text: translate(locale, verification.code === 'memory-mismatch'
          ? "auto-wasm.verification.memoryMismatch" : "auto-wasm.verification.variableMismatch",
        { value: verification.symbol ?? '', value2: String(verification.sample ?? 0),
          value3: verification.original ?? '', value4: verification.simplified ?? '' }),
      };
    default:
      return { tone: 'info' as const, text: verification.status };
  }
}
