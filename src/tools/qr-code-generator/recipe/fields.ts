export class QrRecipeError extends Error {
  constructor(readonly code: 'structure' | 'version' | 'revision' | 'parameters' | 'shareLength' | 'base64url' | 'utf8' | 'json') {
    super(code);
    this.name = 'QrRecipeError';
  }
}

export function readTag(value: unknown, key: string): unknown {
  if (typeof value !== 'object' || value === null) return undefined;
  const field = Object.getOwnPropertyDescriptor(value, key);
  return field?.enumerable && Object.hasOwn(field, 'value') ? field.value : undefined;
}

export function readNumber(value: unknown, min: number, max: number) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new QrRecipeError('parameters');
  return value;
}

export function readFields<const Key extends string>(value: unknown, keys: readonly Key[]): Record<Key, unknown> {
  if (typeof value !== 'object' || value === null) throw new QrRecipeError('structure');
  const prototype = Object.getPrototypeOf(value);
  if ((prototype !== Object.prototype && prototype !== null) || Reflect.ownKeys(value).length !== keys.length) {
    throw new QrRecipeError('structure');
  }
  return Object.fromEntries(keys.map(key => {
    const property = Object.getOwnPropertyDescriptor(value, key);
    if (!property?.enumerable || !Object.hasOwn(property, 'value')) throw new QrRecipeError('structure');
    return [key, property.value];
  })) as Record<Key, unknown>;
}
