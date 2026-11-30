import { createRequire } from 'node:module';
import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const families = { tc: 'noto-sans-tc', jp: 'noto-sans-jp', kr: 'noto-sans-kr' };

async function readProfiles(profiles) {
  const assets = new Map();
  await Promise.all([...new Set(profiles)].filter(profile => Object.hasOwn(families, profile)).map(async profile => {
    const family = families[profile];
    const css = require.resolve(`@fontsource-variable/${family}/wght.css`);
    const root = dirname(css);
    const prefix = `/_fonts/${profile}/`;
    const stylesheet = await readFile(css, 'utf8');
    const paths = [...stylesheet.matchAll(/url\(\.\/(files\/[\w-]+\.woff2)\)/g)].map(([, path]) => path);
    if (!paths.length || (stylesheet.match(/url\(/g) ?? []).length !== paths.length)
      throw new Error(`Unexpected Fontsource CSS URLs for ${profile}`);
    assets.set(prefix + 'wght.css', { source: css, type: 'text/css' });
    assets.set(prefix + 'OFL.txt', { source: join(root, 'LICENSE'), type: 'text/plain' });
    for (const path of paths) assets.set(prefix + path, { source: join(root, path), type: 'font/woff2' });
  }));
  return assets;
}

/** Exposes only the configured Fontsource profiles and their unmodified OFL files. */
export function localeFontDelivery(buildProfiles, devProfiles) {
  return {
    vite: {
      name: 'localized-font-assets',
      configureServer(server) {
        const ready = readProfiles(devProfiles);
        server.middlewares.use(async (request, response, next) => {
          const path = request.url?.split('?', 1)[0];
          if (!path?.startsWith('/_fonts/')) return next();
          try {
            const asset = (await ready).get(path);
            if (!asset) return next();
            response.setHeader('Content-Type', asset.type);
            response.end(await readFile(asset.source));
          } catch (error) {
            next(error);
          }
        });
      },
    },
    integration: {
      name: 'localized-font-assets',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const assets = await readProfiles(buildProfiles);
          await Promise.all([...assets].map(async ([path, asset]) => {
            const target = new URL(path.slice(1), dir);
            await mkdir(new URL('./', target), { recursive: true });
            await copyFile(asset.source, target);
          }));
        },
      },
    },
  };
}
