// Local visual review only: static fictional responses, no database, no outgoing mail.
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { completed, voted, next, participation, library } from '../design-references/milestones/fixtures.ts';

const repo = fileURLToPath(new URL('../', import.meta.url));
const server = await createServer({
  configFile: false, root: join(repo, 'design-references/milestones'), publicDir: join(repo, 'public'),
  cacheDir: join(tmpdir(), 'onechange-milestone-vite-cache'),
  plugins: [react(), {name: 'local-milestone-fixtures', configureServer(server) {
    server.middlewares.use((req, res, nextMiddleware) => {
      const url = new URL(req.url, 'http://localhost:3462');
      if (!url.pathname.startsWith('/api/')) return nextMiddleware();
      res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
      if (url.pathname === '/api/milestones/claim') return res.end('null');
      if (req.method !== 'GET') {res.statusCode = 405; return res.end(JSON.stringify({error: 'This local preview does not save changes.'}));}
      const page = new URL(req.headers.referer || '/', 'http://localhost:3462');
      const hasLook = page.pathname.includes(completed.id) || page.searchParams.get('from') === 'complete' || page.pathname === '/your-comparisons';
      let data;
      if (url.pathname === '/api/session') data = {user: {id: 'local-milestone-review', email: 'milestones@example.com'}, profile: {gender: 'Prefer not to say', ageRange: 'Prefer not to say', changeIntent: 'I’m just here to vote'}, participation: participation(hasLook)};
      else if (url.pathname === '/api/my-comparisons') data = library(hasLook, page.searchParams.get('allowance') === 'used');
      else if (url.pathname.endsWith('/results')) data = {comparison: completed};
      else if (url.pathname === '/api/feed') data = [next].filter(item => !url.searchParams.get('seen')?.split(',').includes(item.id));
      else if (url.pathname.startsWith('/api/comparisons/')) data = url.pathname.endsWith(completed.id) ? completed : url.pathname.endsWith(voted.id) ? voted : next;
      else { res.statusCode = 404; data = {error: 'Not found'}; }
      res.end(JSON.stringify(data));
    });
  }}],
  server: {host: '127.0.0.1', port: 3462, strictPort: true, fs: {allow: [repo]}},
});
await server.listen();
console.log('Unlock: http://localhost:3462/c/maya-fringe?celebrate=unlock');
console.log('Completion: http://localhost:3462/your-comparisons/jules-copper-hair?celebrate=complete');
console.log('Results card: http://localhost:3462/your-comparisons/jules-copper-hair');
