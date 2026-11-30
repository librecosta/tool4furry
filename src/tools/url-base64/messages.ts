import { translate, type PlainMessageKey } from '../../i18n/runtime';
import type { Locale } from '../../i18n/locale';
import type { ProcessingIssue } from './core';

const messages = {
  unicode: "url-base64.theInputContainsAnIncompleteUnicodeCharacter" as const,
  urlEscape: "url-base64.invalidUrlEscapeCheckTheTwoHexadecimal" as const,
  urlUtf8: "url-base64.theEscapedUrlBytesAreNotValid" as const,
  base64Character: "url-base64.theInputContainsCharactersOutsideTheSelected" as const,
  base64Padding: "url-base64.invalidBase64PaddingCheckTheNumberAnd" as const,
  base64Length: "url-base64.invalidBase64LengthCheckForMissingCharacters" as const,
  base64Bits: "url-base64.theFinalBase64CharacterContainsNonzeroPadding" as const,
  base64Utf8: "url-base64.theBase64DataIsNotValidUtf" as const,
  resource: "url-base64.theTextExceedsThisDeviceSProcessing" as const,
  worker: "url-base64.backgroundConversionFailedRetryOrTryA" as const,
  timeout: "url-base64.conversionTimedOutTryAShorterInput" as const,
} satisfies Record<ProcessingIssue, PlainMessageKey>;

export function codecIssue(locale: Locale, issue: ProcessingIssue) {
  return translate(locale, messages[issue]);
}
