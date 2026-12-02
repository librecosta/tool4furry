import { formatMessage } from '../../src/i18n/runtime';
import { LocalError } from '../../src/tools/general/bounds';

export function localizedError(expected: string | RegExp) {
  return {
    asymmetricMatch(error: unknown) {
      if (!(error instanceof LocalError) || error.message !== error.detail.key) return false;
      const text = formatMessage('en', error.detail);
      return typeof expected === 'string' ? text.includes(expected) : expected.test(text);
    },
    toAsymmetricMatcher() {
      return `LocalizedError(${expected})`;
    },
  };
}
