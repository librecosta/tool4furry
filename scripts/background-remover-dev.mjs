import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';

// This root is outside public/ and is never copied into a regional build.
const root = new URL('../.local/background-remover/', import.meta.url);
const prefix = '/__background-remover/';
const immutable = /^immutable\/[a-f0-9]{64}\/[a-zA-Z0-9_.-]+\.(?:mjs|onnx|wasm)(?:\.part-\d+)?$/;

export const backgroundRemoverDevAssets = {
  name: 'background-remover-dev-assets',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const pathname = request.url?.split('?')[0];
      if (!pathname?.startsWith(prefix)) return next();

      const path = pathname.slice(prefix.length);
      if (!['GET', 'HEAD'].includes(request.method) || (path !== 'manifest.json' && !immutable.test(path))) {
        response.writeHead(404).end();
        return;
      }
      const file = new URL(path, root);
      void stat(file).then(info => {
        if (!info.isFile()) return response.writeHead(404).end();
        if (response.destroyed) return;
        const contentType = path.endsWith('.json') ? 'application/json'
          : path.endsWith('.mjs') ? 'text/javascript'
          : path.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream';
        response.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': info.size,
          'Cache-Control': path === 'manifest.json' ? 'no-store' : 'public, max-age=31536000, immutable',
        });
        if (request.method === 'HEAD') return response.end();
        const stream = createReadStream(file);
        response.on('close', () => stream.destroy());
        stream.on('error', error => response.destroy(error));
        stream.pipe(response);
      }, error => response.writeHead(error.code === 'ENOENT' ? 404 : 500).end());
    });
  },
};
