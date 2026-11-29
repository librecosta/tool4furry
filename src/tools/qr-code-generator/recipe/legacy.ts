import { eccLevels } from '../matrix/creative-matrix';
import { QrRecipeError, readFields } from './fields';

/** Read the old wire structure while carrying only text and ECC into the new recipe. */
export function readLegacyPayload(input: unknown) {
  const { version, content, terrain, artwork, qr } = readFields(input, ['version', 'content', 'terrain', 'artwork', 'qr']);
  if (version !== 1) throw new QrRecipeError('version');
  const ground = readFields(terrain, ['id', 'revision', 'seed']);
  const art = readFields(artwork, ['id', 'revision']);
  const encoding = readFields(qr, ['errorCorrectionLevel']);
  const ecc = eccLevels.find(candidate => candidate === encoding.errorCorrectionLevel);
  if (ground.revision !== 1 || art.revision !== 1) throw new QrRecipeError('revision');
  if (typeof content !== 'string' || !ecc ||
      !['dunes', 'highlands', 'valley'].some(id => id === ground.id) ||
      !['aeolian', 'contour', 'strata'].some(id => id === art.id) ||
      typeof ground.seed !== 'number' || !Number.isInteger(ground.seed) || ground.seed < 0 || ground.seed > 0xffffffff) {
    throw new QrRecipeError('parameters');
  }
  return { content, ecc };
}
