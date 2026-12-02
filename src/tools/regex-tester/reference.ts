import { type PlainMessageKey, type Translate as MessageTranslator } from '../../i18n/runtime';
import type { ExpressionNode, ExtractSettings, Issue, Mode, TestCase } from './protocol';

export type Translate = MessageTranslator;
type RegexLabel = Extract<PlainMessageKey, `regex-tester.${string}`>;
type Example = {
  title: RegexLabel;
  detail: RegexLabel;
  pattern: string;
  flags: string;
  text: string;
  replacement?: string;
  mode?: Mode;
  extract?: Partial<ExtractSettings>;
  cases?: Omit<TestCase, 'id'>[];
};

export const defaultExample: Example = {
  title: "regex-tester.findNumbers", detail: "regex-tester.findConsecutiveDigitsInOrderText",
  pattern: '\\d+', flags: 'g', text: 'Order #1024\nOrder #2048\nOrder #4096', replacement: '[$&]',
};

export const examples: Example[] = [
  defaultExample,
  { title: "regex-tester.extractEmailAddresses", detail: "regex-tester.findAddressesInACommonFormat", pattern: '[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}', flags: 'g', text: 'Mail editor@example.com or help@example.org.', mode: 'extract', extract: { unique: true } },
  { title: "regex-tester.extractUrls", detail: "regex-tester.findSimpleHttpAndHttpsAddresses", pattern: 'https?://[^\\s<>()]+', flags: 'g', text: 'Docs at https://example.com/docs and http://example.org', mode: 'extract' },
  { title: "regex-tester.testDateFormats", detail: "regex-tester.checkTheYearMonthDayFormat", pattern: '\\b\\d{4}-\\d{2}-\\d{2}\\b', flags: 'g', text: 'From 2026-01-05 to 2026-03-24',
    mode: 'tests', cases: [
      { text: '2026-01-05', assertion: 'match', expected: '' },
      { text: '2026/01/05', assertion: 'no-match', expected: '' },
      { text: 'From 2026-01-05 to 2026-03-24', assertion: 'count', expected: '2' },
    ] },
  { title: "regex-tester.normalizeSpaces", detail: "regex-tester.replaceRepeatedWhitespaceWithOneSpace", pattern: '[ \\t]{2,}', flags: 'g', text: 'Alpha   Beta\t\tGamma', replacement: ' ', mode: 'replace' },
  { title: "regex-tester.findRepeatedWords", detail: "regex-tester.useABackreferenceToFindConsecutiveDuplicates", pattern: '\\b(\\w+)\\s+\\1\\b', flags: 'gi', text: 'The the fox ran ran home.', replacement: '$1' },
  {
    title: "regex-tester.analyzeHttpLogs", detail: "regex-tester.captureALogLevelAndItsThree",
    pattern: '(?<level>INFO|WARN|ERROR)\\s+(?<code>\\d{3})', flags: 'g', replacement: '[$<level>] $<code>',
    text: '10:42:01 INFO 200 Request received\n10:42:03 WARN 429 Rate limit reached\n10:42:08 ERROR 500 Database timeout\n10:42:12 INFO 200 Request completed',
  },
  { title: "regex-tester.findUuids", detail: "regex-tester.findUuidsInTheirHyphenatedForm", pattern: '\\b[\\da-f]{8}(?:-[\\da-f]{4}){3}-[\\da-f]{12}\\b', flags: 'gi', text: 'id=550e8400-e29b-41d4-a716-446655440000' },
  { title: "regex-tester.numberExtraction", detail: "regex-tester.findSignedIntegersAndDecimalsInThe", pattern: '[-+]?\\d+(?:\\.\\d+)?', flags: 'g', text: 'Temperature: -12.5 C, previous +3.2 C, count 20' },
  { title: "regex-tester.characterClass", detail: "regex-tester.findHexadecimalCharacters", pattern: '[A-F0-9]', flags: 'gi', text: 'Keys: A9, ff, xZ' },
  { title: "regex-tester.alternation", detail: "regex-tester.matchEitherFileExtension", pattern: '\\.(?:png|webp)\\b', flags: 'gi', text: 'title.png poster.webp photo.jpg' },
  { title: "regex-tester.quantifier", detail: "regex-tester.matchRunsOfThreeToFiveDigits", pattern: '\\b\\d{3,5}\\b', flags: 'g', text: '7 42 123 99999 100000' },
  { title: "regex-tester.lineBoundaries", detail: "regex-tester.matchAStatusOnItsOwnLine", pattern: '^Ready$', flags: 'gm', text: 'Ready\nNot Ready\nReady' },
  { title: "regex-tester.wordExtraction", detail: "regex-tester.extractLatinLetterWordsFromTheSample", pattern: '\\b[A-Za-z]+\\b', flags: 'g', text: 'Hello, world! Ship it at 12:00.' },
  { title: "regex-tester.ipv4Shape", detail: "regex-tester.findFourPartAddressesWithoutValidatingOctet", pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g', text: 'Servers 192.0.2.1 and 203.0.113.10' },
  { title: "regex-tester.hexColors", detail: "regex-tester.findThreeAndSixDigitColorCodes", pattern: '#(?:[\\da-f]{6}|[\\da-f]{3})\\b', flags: 'gi', text: 'Accent #72618a on #fff; invalid #abcdefg.' },
  { title: "regex-tester.simpleCsvFields", detail: "regex-tester.matchNonEmptyFieldsAndDoubledQuotes", pattern: '"(?:[^"]|"")*"|[^,\\r\\n"]+', flags: 'g', text: 'Avery,"Designer, lead","Said ""hello"""' },
];

export const flagHelp: Record<string, RegexLabel> = {
  g: "regex-tester.global", i: "regex-tester.ignoreCase",
  m: "regex-tester.multiline", s: "regex-tester.dotall",
  u: "regex-tester.unicode", v: "regex-tester.unicodeSets",
  y: "regex-tester.stickyFromLastindex", d: "regex-tester.matchIndices",
};

export const reference = [
  { id: 'characters', title: "regex-tester.characters", entries: [
    ['.', "regex-tester.anyCharacterWithNewlinesControlledByS"],
    ['\\d', "regex-tester.asciiDigit"], ['\\w', "regex-tester.wordCharacter"],
    ['\\s', "regex-tester.whitespace"], ['[abc]', "regex-tester.characterClass2"],
    ['[^abc]', "regex-tester.negatedCharacterClass2"],
    ['[a-z]', "regex-tester.characterRange"], ['\\p{Letter}', "regex-tester.unicodeLetterPropertyRequiresUOrV"],
    ['[\\p{Letter}&&\\p{ASCII}]', "regex-tester.unicodeSetIntersectionRequiresV"],
  ] },
  { id: 'repetition', title: "regex-tester.repetition2", entries: [
    ['*', "regex-tester.zeroOrMore"], ['+', "regex-tester.oneOrMore"],
    ['?', "regex-tester.zeroOrOnce"], ['{2,4}', "regex-tester.twoToFourTimes"],
    ['+?', "regex-tester.oneOrMoreLazily"],
  ] },
  { id: 'groups', title: "regex-tester.groupsAndAssertions", entries: [
    ['(abc)', "regex-tester.numberedCapture"], ['(?<name>abc)', "regex-tester.namedCapture2"],
    ['(?:abc)', "regex-tester.noncapturingGroup"], ['|', "regex-tester.alternativeBranch"],
    ['\\1', "regex-tester.numberedBackreference"], ['\\k<name>', "regex-tester.namedBackreference"],
    ['^', "regex-tester.startBoundary"], ['$', "regex-tester.endBoundary"], ['\\b', "regex-tester.wordBoundary"],
    ['(?=abc)', "regex-tester.positiveLookahead"], ['(?!abc)', "regex-tester.negativeLookahead"],
    ['(?<=abc)', "regex-tester.positiveLookbehind"], ['(?<!abc)', "regex-tester.negativeLookbehind"],
  ] },
  { id: 'replacement', title: "regex-tester.replacement2", entries: [
    ['$&', "regex-tester.entireMatch"], ['$1', "regex-tester.numberedCapture2"],
    ['$<name>', "regex-tester.namedCapture3"], ['$$', "regex-tester.dollarSign"],
    ['$' + String.fromCharCode(96), 'regex-tester.sourceBeforeMatch'],
    ["$'", 'regex-tester.sourceAfterMatch'],
  ] },
] as const;

export function describeNode(node: ExpressionNode, t: Translate): string {
  const labels = {
    pattern: t("regex-tester.expression"), sequence: t("regex-tester.matchInOrder"),
    character: t("regex-tester.literalCharacter"), escape: t("regex-tester.escapedCharacter"),
    class: node.detail === 'negated' ? t("regex-tester.negatedCharacterClass") : t("regex-tester.characterClass"),
    range: t("regex-tester.characterRange"), set: t("regex-tester.characterSet"),
    property: t("regex-tester.unicodeProperty"),
    quantifier: t("regex-tester.repetition"),
    group: t("regex-tester.noncapturingGroup"), capture: t("regex-tester.capture"),
    assertion: t("regex-tester.positionAssertion"), backreference: t("regex-tester.backreference"),
  }[node.kind];
  if (node.kind === 'capture') return labels + ' ' + node.group + (node.name ? ' · ' + node.name : '');
  if (node.kind === 'quantifier') {
    const times = node.min === node.max ? String(node.min) : node.min + '–' + (node.max === Infinity ? '∞' : node.max);
    return [labels + ' ' + times, node.greedy ? t("regex-tester.greedy") : t("regex-tester.lazy")].join(' · ');
  }
  if (node.kind === 'assertion') {
    const detail: Record<string, string> = {
      start: t("regex-tester.startBoundary"), end: t("regex-tester.endBoundary"),
      word: t("regex-tester.wordBoundary"), 'not-word': t("regex-tester.nonWordBoundary"),
      lookahead: t("regex-tester.positiveLookahead"), 'not-lookahead': t("regex-tester.negativeLookahead"),
      lookbehind: t("regex-tester.positiveLookbehind"), 'not-lookbehind': t("regex-tester.negativeLookbehind"),
    };
    return detail[node.detail ?? ''] ?? labels;
  }
  if (node.kind === 'set') {
    const detail: Record<string, string> = {
      any: t("regex-tester.dotCharacterSet"), digit: t("regex-tester.digit"),
      'not-digit': t("regex-tester.nonDigit"), word: t("regex-tester.wordCharacter"),
      'not-word': t("regex-tester.nonWordCharacter"), space: t("regex-tester.whitespace"),
      'not-space': t("regex-tester.nonWhitespace"), intersection: t("regex-tester.setIntersection"),
      subtraction: t("regex-tester.setSubtraction"), strings: t("regex-tester.stringAlternativesInASet"),
    };
    return detail[node.detail ?? ''] ?? labels;
  }
  if (node.children.length > 1 && ['pattern', 'group'].includes(node.kind))
    return labels + ' · ' + t("regex-tester.alternatives");
  return node.detail && node.detail !== 'negated' ? labels + ' · ' + node.detail : labels;
}

export function summarizeExpression(root: ExpressionNode, t: Translate): string {
  const alternatives = root.children;
  if (alternatives.length > 1) return t("regex-tester.matchesAnyOfTheAlternatives");
  const parts = alternatives[0]?.children ?? [];
  if (!parts.length) return t("regex-tester.matchesAPositionWithoutConsumingCharacters");
  if (parts.length > 1) {
    const grouped = parts.some(part => part.kind === 'capture' && part.name);
    return grouped
      ? t("regex-tester.matchesPartsInOrderIncludingNamedGroups", { length: (parts.length) })
      : t("regex-tester.matchesPartsInOrder", { length: (parts.length) });
  }
  const [node] = parts;
  if (node.kind === 'quantifier') {
    const child = node.children[0];
    if (child.kind === 'set' && child.detail === 'digit' && node.min === 1 && node.max === Infinity) {
      return t("regex-tester.matchesOneOrMoreConsecutiveDigits");
    }
    return t("regex-tester.matchesTheSamePartTheSpecifiedNumber");
  }
  if (node.kind === 'character') return t("regex-tester.matchesTheSpecifiedCharacter");
  if (node.kind === 'assertion') return t("regex-tester.checksThePositionOrSurroundingCharacters");
  return t("regex-tester.matchesTheSpecifiedStructure") + ' ' + describeNode(node, t);
}

export function issueText(issue: Issue, t: Translate) {
  const message = {
    syntax: "regex-tester.invalidExpression2" as const,
    flags: "regex-tester.aFlagIsInvalidIncompatibleOrUnsupported" as const,
    'pattern-limit': "regex-tester.theExpressionExceeds16KiUtf16" as const,
    'text-limit': "regex-tester.theTestTextExceeds2MiUtf" as const,
    'replacement-limit': "regex-tester.theReplacementExceeds64KiUtf16" as const,
    'output-limit': "regex-tester.theOutputExceedsIts16MiUtf" as const,
    'scan-limit': "regex-tester.theScanBudgetWasReachedTheTotal" as const,
    'capture-limit': "regex-tester.theMatchOrCaptureBudgetWasReached" as const,
    'test-limit': "regex-tester.theTestCountOrTextExceedsIts" as const,
    'test-time': "regex-tester.theTestSuiteReachedItsExecutionBudget" as const,
    'test-expected': "regex-tester.enterANonnegativeWholeMatchCount" as const,
    'extract-group': "regex-tester.theSelectedCaptureIsAbsentFromThis" as const,
    'separator-limit': "regex-tester.theSeparatorCanUseUpTo1" as const,
    worker: "regex-tester.backgroundExecutionFailedCheckBrowserSupportAnd" as const,
    timeout: "regex-tester.executionTimedOutAndTheWorkerWas" as const,
    cancelled: "regex-tester.cancelled2" as const,
  };
  return t(message[issue.code]) + (issue.position === undefined ? '' : ' ' + t("regex-tester.index") + issue.position + t("regex-tester.label"));
}
