import { compositionEngine } from './composition';
import { halftoneEngine } from './halftone/index';
import { lineEngine } from './lines';
import { moduleEngine } from './module';
import { QrRecipeError, readTag } from '../recipe/fields';

export const engineRegistry = {
  module: moduleEngine,
  line: lineEngine,
  composition: compositionEngine,
  halftone: halftoneEngine,
} as const;

export type EngineId = keyof typeof engineRegistry;
export type EngineBody = ReturnType<(typeof engineRegistry)[EngineId]['validate']>;

export function readEngineBody(value: unknown): EngineBody {
  const engine = readTag(value, 'engine');
  if (typeof engine !== 'string' || !Object.hasOwn(engineRegistry, engine)) throw new QrRecipeError('revision');
  return engineRegistry[engine as EngineId].validate(value);
}
