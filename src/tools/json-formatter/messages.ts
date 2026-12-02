import { translate } from '../../i18n/runtime';
import type { Locale } from '../../i18n/locale';

import type { JsonIssue } from './core';
import { JsonWorkerError } from './processing';

const messages = {
  empty: "json-formatter.enterSomeJson" as const,
  comment: "json-formatter.jsonCommentsAreNotAllowed" as const,
  trailingComma: "json-formatter.removeTheTrailingComma" as const,
  expectedKey: "json-formatter.useADoubleQuotedObjectKey" as const,
  expectedColon: "json-formatter.addAColonAfterThePropertyName" as const,
  expectedComma: "json-formatter.addACommaBetweenItems" as const,
  expectedValue: "json-formatter.aJsonValueIsRequiredHere" as const,
  unclosedString: "json-formatter.closeTheStringWithADoubleQuote" as const,
  invalidEscape: "json-formatter.thisStringContainsAnInvalidEscape" as const,
  controlCharacter: "json-formatter.escapeControlCharactersInsideTheString" as const,
  invalidUnicode: "json-formatter.thisStringContainsAnIncompleteUnicodeCharacter" as const,
  invalidNumber: "json-formatter.thisNumberHasAnInvalidFormat" as const,
  unclosedObject: "json-formatter.closeTheObjectWithABrace" as const,
  unclosedArray: "json-formatter.closeTheArrayWithABracket" as const,
  extraContent: "json-formatter.removeExtraContentAfterTheRootValue" as const,
  inputLimit: "json-formatter.inputMustBeAtMost16777" as const,
  nodeLimit: "json-formatter.thisJsonExceeds500000ValuesAnd" as const,
  outputLimit: "json-formatter.formattedOutputExceedsTheMemoryBudgetTry" as const,
  resource: "json-formatter.thisDeviceCouldNotProcessTheJson" as const,
};

export function issueMessage(locale: Locale, issue: JsonIssue) {
  return translate(locale, messages[issue.code]);
}

export function workerMessage(locale: Locale, error: unknown) {
  if (error instanceof JsonWorkerError && error.code === 'unavailable')
    return translate(locale, "json-formatter.thisBrowserDoesNotSupportBackgroundJson");
  if (error instanceof JsonWorkerError && error.code === 'timeout')
    return translate(locale, "json-formatter.jsonProcessingTimedOutTryASmaller");
  return translate(locale, "json-formatter.backgroundJsonProcessingFailedTryAgain");
}
