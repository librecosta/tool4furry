import { engineRegistry } from '../engines/module';
import { finderRegistry } from '../finders/standard';
import { qrQuietZone } from '../matrix/classification';
import { QrRecipeError, readFields } from '../recipe/fields';

export type StandardStyle = Readonly<{ id: 'standard'; revision: 1 }>;

const standardStyle = {
  id: 'standard',
  revision: 1,
  title: { zh: '标准二维码', en: 'Standard QR' },
  status: 'foundation',
  validate(value: unknown): StandardStyle {
    const { id, revision } = readFields(value, ['id', 'revision']);
    if (id !== 'standard' || revision !== 1) throw new QrRecipeError('revision');
    return { id, revision };
  },
  defaults() {
    return {
      style: { id: 'standard', revision: 1 },
      body: engineRegistry.module.validate(engineRegistry.module.defaults),
      finder: finderRegistry['standard-square'].validate(finderRegistry['standard-square'].defaults),
      protection: { policy: 'strict-v1', quietZone: qrQuietZone },
      appearance: { body: { kind: 'solid', color: '#000000' }, finder: '#000000', light: '#ffffff', opacity: 1 },
    } as const;
  },
  sample: 'https://example.com',
} as const;

export const styleRegistry = { standard: standardStyle };
