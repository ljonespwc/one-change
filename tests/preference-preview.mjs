// Frontend-only review server. Never load the Worker or connect a database.
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PREFERENCE_PREVIEW_PORT || 3491);
const origin = `http://127.0.0.1:${port}`;
const server = await createServer({ root, configFile: false, cacheDir: `/private/tmp/onechange-preference-${port}`, plugins: [react(), {
  name: 'isolated-preference-review',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, origin);
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; return res.end('Read-only review'); }
      if (url.pathname.startsWith('/api/')) {
        res.setHeader('Content-Type', 'application/json');
        if (url.pathname === '/api/analytics/config') return res.end('{"enabled":false}');
        res.statusCode = 404; return res.end('{"error":"No service is connected to this review."}');
      }
      if (url.pathname === '/__test/mobile-preference') {
        const width = [320, 390, 768].includes(Number(url.searchParams.get('width'))) ? Number(url.searchParams.get('width')) : 390;
        res.setHeader('Content-Type', 'text/html');
        return res.end(`<!doctype html><html><head><title>OneChange phone review</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#f2f3f7}iframe{border:0;width:${width}px;max-width:100vw;height:min(844px,100dvh);background:white}</style></head><body><iframe title="OneChange phone review" src="/c/preference-maya"></iframe></body></html>`);
      }
      if (url.pathname === '/' || url.pathname === '/c/preference-maya') {
        const html = readFileSync(root + 'index.html', 'utf8').replace('/src/main.tsx', '/src/dev-preference/main.tsx');
        res.setHeader('Content-Type', 'text/html');
        return res.end(await server.transformIndexHtml(url.pathname, html));
      }
      next();
    });
  },
}], server: { host: '127.0.0.1', port, strictPort: true, fs: { allow: [root] } } });
await server.listen();
console.log(`Preference review: ${origin}/c/preference-maya`);
console.log(`Phone review: ${origin}/__test/mobile-preference`);
