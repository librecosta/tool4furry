export type QrContentErrorCode = 'required' | 'format' | 'range' | 'unicode' | 'limit' | 'ambiguous' | 'nonexistent';

export class QrContentError extends Error {
  constructor(readonly code: QrContentErrorCode, readonly field: string) {
    super(code);
    this.name = 'QrContentError';
  }
}

export function validateUnicode(value: string, field: string): string {
  if (/[\uD800-\uDFFF]/u.test(value)) throw new QrContentError('unicode', field);
  return value;
}

export function validateText(value: string, field: string): string {
  validateUnicode(value, field);
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value)) throw new QrContentError('format', field);
  return value;
}

export function escapeText(value: string): string {
  return value.replace(/[\\;,]/g, '\\$&').replace(/\r\n|\r|\n/g, '\\n');
}

// Continuation lines retain their leading space within the 75-octet limit.
export function foldContentLines(lines: readonly string[]): string {
  return lines.map(line => {
    let output = '';
    let bytes = 0;
    for (const character of line) {
      const point = character.codePointAt(0)!;
      const width = point < 0x80 ? 1 : point < 0x800 ? 2 : point < 0x10000 ? 3 : 4;
      if (bytes + width > 75) {
        output += '\r\n ';
        bytes = 1;
      }
      output += character;
      bytes += width;
    }
    return output;
  }).join('\r\n') + '\r\n';
}
