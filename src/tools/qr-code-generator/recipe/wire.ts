import { QrRecipeError } from './fields';

export const maxEncodedRecipeLength = 8192;

const base64Url = (binary: string) => btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');

export function readShareValue(encoded: string): unknown {
  if (typeof encoded !== 'string') throw new QrRecipeError('base64url');
  if (encoded.length > maxEncodedRecipeLength) throw new QrRecipeError('shareLength');
  if (!encoded || /[^A-Za-z0-9_-]/.test(encoded) || encoded.length % 4 === 1) throw new QrRecipeError('base64url');
  const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
  if (base64Url(binary) !== encoded) throw new QrRecipeError('base64url');
  let json: string;
  try {
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    json = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new QrRecipeError('utf8');
  }
  try {
    return JSON.parse(json) as unknown;
  } catch {
    throw new QrRecipeError('json');
  }
}
