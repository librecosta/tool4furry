import { fileURLToPath } from 'node:url';
import { acquireBirefnet, packageRemovalAssets } from './background-remover-package.mjs';

const output = fileURLToPath(new URL('../.local/background-remover', import.meta.url));
await packageRemovalAssets(output, await acquireBirefnet(), true);
