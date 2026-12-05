import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packageRemovalAssets } from './background-remover-package.mjs';

const [modelDir, ...extra] = process.argv.slice(2);
if (!modelDir || extra.length) {
  throw new Error('Usage: node scripts/prepare-background-remover.mjs <local directory containing both ONNX files>');
}
const output = fileURLToPath(new URL('../.local/background-remover', import.meta.url));
await packageRemovalAssets(output, { modelDirectory: resolve(modelDir) });
